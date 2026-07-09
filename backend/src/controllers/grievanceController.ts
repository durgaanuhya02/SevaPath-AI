import { Response } from 'express';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';

import { AuthenticatedRequest } from '../middleware/auth';
import { query, transaction } from '../config/database';
import { setCache, getCache, deleteCache } from '../config/redis';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';
import { 
  createMockGrievance, 
  getMockGrievances, 
  findGrievanceById, 
  findGrievancesByUserId,
  findGrievanceByComplaintNumber,
  updateMockGrievance,
  getGrievanceStats as getMockGrievanceStats,
  getCategoryDepartmentMapping,
  findDepartmentById,
  INDIAN_STATES
} from '../services/mockGrievanceData';

// Generate unique complaint number
const generateComplaintNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const result = await query('SELECT nextval(\'complaint_seq\') as seq');
  const sequence = result.rows[0].seq.toString().padStart(6, '0');
  return `SEV${year}${sequence}`;
};

// Call AI service for classification and prioritization with emotion detection
const processWithAI = async (title: string, description: string) => {
  try {
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5000';
    const response = await axios.post(`${aiServiceUrl}/classify`, {
      title,
      description
    }, {
      timeout: 10000, // 10 second timeout
    });

    if (response.data.success && response.data.data) {
      const aiData = response.data.data;
      return {
        category: aiData.category,
        categoryConfidence: aiData.category_confidence,
        priority: aiData.priority,
        priorityConfidence: aiData.priority_confidence,
        emotionAnalysis: aiData.emotion_analysis,
        urgencyScore: aiData.urgency_score,
        explanation: aiData.explanation,
      };
    } else {
      throw new Error('Invalid AI service response');
    }
  } catch (error) {
    logger.error('AI service error:', error);
    // Fallback to default values if AI service fails
    return {
      category: 'municipal_services',
      categoryConfidence: 0.5,
      priority: 'medium',
      priorityConfidence: 0.5,
      emotionAnalysis: {},
      urgencyScore: 0,
      explanation: 'AI service unavailable - manual classification required',
    };
  }
};

// Get department for category and location
const getDepartmentForGrievance = async (category: string, state: string, district: string) => {
  const result = await query(`
    SELECT d.id, d.name, cdm.sla_hours
    FROM departments d
    JOIN category_department_mapping cdm ON d.id = cdm.department_id
    WHERE cdm.category = $1 AND cdm.state = $2 AND cdm.district = $3
    AND d.is_active = true
    ORDER BY cdm.priority_weight DESC
    LIMIT 1
  `, [category, state, district]);

  return result.rows[0] || null;
};

export const createGrievance = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    logger.info('=== GRIEVANCE CREATION REQUEST RECEIVED ===');
    logger.info(`Timestamp: ${new Date().toISOString()}`);
    logger.info(`Request method: ${req.method}`);
    logger.info(`Request URL: ${req.url}`);
    logger.info(`Request headers: ${JSON.stringify(req.headers, null, 2)}`);
    logger.info(`Request body: ${JSON.stringify(req.body, null, 2)}`);
    logger.info(`Request files: ${JSON.stringify(req.files, null, 2)}`);
    logger.info(`User from auth middleware: ${JSON.stringify(req.user, null, 2)}`);
    logger.info(`Content-Type: ${req.headers['content-type']}`);

    const {
      title,
      description,
      category,
      state,
      district,
      city,
      village,
      wardNumber,
      pincode,
      address,
      latitude,
      longitude,
      isAnonymous = false,
      language = 'en',
    } = req.body;

    const citizenId = req.user!.id;
    const files = req.files as Express.Multer.File[];

    console.log('Extracted data:', {
      title, description, category, state, district, city, village, wardNumber, pincode, address, citizenId
    });

    // Validate required fields
    if (!title || !description || !category || !state || !district || !city || !pincode) {
      console.log('Missing required fields:', {
        title: !!title,
        description: !!description,
        category: !!category,
        state: !!state,
        district: !!district,
        city: !!city,
        pincode: !!pincode
      });
      res.status(400).json({
        success: false,
        error: 'Missing required fields',
        details: 'Title, description, category, state, district, city, and pincode are required'
      });
      return;
    }

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      // Use mock data
      logger.info('Using mock data for grievance creation');

      // Process with AI
      const aiResult = await processWithAI(title, description);
      console.log('AI Result:', aiResult);

      // Get appropriate department
      const department = getCategoryDepartmentMapping(aiResult.category, state);
      console.log('Department:', department);

      // Create mock grievance
      const grievance = createMockGrievance({
        citizen_id: citizenId,
        title,
        description,
        category,
        ai_predicted_category: aiResult.category,
        ai_confidence_score: aiResult.categoryConfidence,
        priority: aiResult.priority,
        ai_predicted_priority: aiResult.priority,
        state,
        district,
        city,
        village,
        ward_number: wardNumber,
        pincode,
        address,
        latitude,
        longitude,
        assigned_department_id: department?.id,
        language,
        is_anonymous: isAnonymous
      });

      console.log('Created grievance:', grievance);

      logger.info(`New mock grievance created: ${grievance.complaint_number} by user ${citizenId}`);

      res.status(201).json({
        success: true,
        message: 'Grievance submitted successfully',
        data: {
          id: grievance.id,
          complaintNumber: grievance.complaint_number,
          status: grievance.status,
          aiPrediction: {
            category: aiResult.category,
            confidence: aiResult.categoryConfidence,
            priority: aiResult.priority,
            explanation: aiResult.explanation,
            emotionAnalysis: aiResult.emotionAnalysis,
            urgencyScore: aiResult.urgencyScore,
          },
          assignedDepartment: department?.name,
          slaDeadline: grievance.sla_deadline,
        },
      });
      return;
    }

    // Original database logic
    // Generate complaint number
    const complaintNumber = await generateComplaintNumber();

    // Process with AI
    const aiResult = await processWithAI(title, description);

    // Get appropriate department
    const department = await getDepartmentForGrievance(
      aiResult.category,
      state,
      district
    );

    // Calculate SLA deadline
    const slaHours = department?.sla_hours || 72;
    const slaDeadline = new Date();
    slaDeadline.setHours(slaDeadline.getHours() + slaHours);

    // Create grievance in transaction
    const result = await transaction(async (client) => {
      // Insert grievance
      const grievanceResult = await client.query(`
        INSERT INTO grievances (
          complaint_number, citizen_id, title, description, category,
          ai_predicted_category, ai_confidence_score, priority, ai_predicted_priority,
          state, district, city, ward_number, pincode, address,
          latitude, longitude, assigned_department_id, sla_deadline,
          source, language, is_anonymous
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
          $16, $17, $18, $19, $20, $21, $22
        ) RETURNING *
      `, [
        complaintNumber, citizenId, title, description, category,
        aiResult.category, aiResult.categoryConfidence, aiResult.priority, aiResult.priority,
        state, district, city, wardNumber, pincode, address,
        latitude, longitude, department?.id, slaDeadline,
        'web_portal', language, isAnonymous
      ]);

      const grievance = grievanceResult.rows[0];

      // Insert AI processing log
      await client.query(`
        INSERT INTO ai_processing_logs (
          grievance_id, model_version, predicted_category, category_confidence,
          predicted_priority, priority_confidence, explanation, input_text
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        grievance.id, 'v1.0', aiResult.category, aiResult.categoryConfidence,
        aiResult.priority, aiResult.priorityConfidence, aiResult.explanation,
        `${title} ${description}`
      ]);

      // Insert file attachments
      if (files && files.length > 0) {
        // Ensure uploads directory exists
        const uploadsDir = path.join(process.cwd(), 'uploads', 'grievances');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        for (const file of files) {
          // Move file to permanent location
          const fileName = `${uuidv4()}${path.extname(file.originalname)}`;
          const filePath = path.join(uploadsDir, fileName);
          
          try {
            fs.renameSync(file.path, filePath);
            
            await client.query(`
              INSERT INTO grievance_attachments (
                grievance_id, file_name, file_path, file_type, file_size, uploaded_by
              ) VALUES ($1, $2, $3, $4, $5, $6)
            `, [
              grievance.id, file.originalname, filePath, file.mimetype, file.size, citizenId
            ]);
          } catch (fileError) {
            logger.error('File upload error:', fileError);
            // Continue with other files if one fails
          }
        }
      }

      // Create initial status update
      await client.query(`
        INSERT INTO grievance_updates (
          grievance_id, updated_by, new_status, comment, is_public
        ) VALUES ($1, $2, $3, $4, $5)
      `, [
        grievance.id, citizenId, 'submitted', 'Grievance submitted successfully', true
      ]);

      return grievance;
    });

    // Clear relevant caches
    await deleteCache(`grievances:citizen:${citizenId}`);
    await deleteCache('grievances:stats');

    logger.info(`New grievance created: ${complaintNumber} by user ${citizenId}`);

    res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully',
      data: {
        id: result.id,
        complaintNumber: result.complaint_number,
        status: result.status,
        aiPrediction: {
          category: aiResult.category,
          confidence: aiResult.categoryConfidence,
          priority: aiResult.priority,
          explanation: aiResult.explanation,
        },
        assignedDepartment: department?.name,
        slaDeadline: result.sla_deadline,
      },
    });
  } catch (error: any) {
    console.error('=== GRIEVANCE CREATION ERROR ===');
    console.error('Error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    logger.error('Create grievance error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Failed to create grievance',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
};

export const getGrievances = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    console.log('=== GET GRIEVANCES REQUEST ===');
    console.log('Query params:', req.query);
    console.log('User:', req.user);

    const {
      page = 1,
      limit = 20,
      category,
      status,
      priority,
      state,
      district,
      search,
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const userId = req.user!.id;
    const userRole = req.user!.role;

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      console.log('Using mock data for grievances retrieval');
      
      // Get mock grievances for the user
      let grievances = [];
      
      if (userRole === 'citizen') {
        grievances = findGrievancesByUserId(userId);
      } else {
        // Officers and admins can see all grievances
        grievances = getMockGrievances();
      }

      console.log(`Found ${grievances.length} grievances for user ${userId} (role: ${userRole})`);

      // Apply filters
      if (category) {
        grievances = grievances.filter(g => g.category === category);
      }
      if (status) {
        grievances = grievances.filter(g => g.status === status);
      }
      if (priority) {
        grievances = grievances.filter(g => g.priority === priority);
      }
      if (state) {
        grievances = grievances.filter(g => g.state === state);
      }
      if (district) {
        grievances = grievances.filter(g => g.district === district);
      }
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        grievances = grievances.filter(g => 
          g.title.toLowerCase().includes(searchTerm) ||
          g.description.toLowerCase().includes(searchTerm) ||
          g.complaint_number.toLowerCase().includes(searchTerm)
        );
      }

      // Apply pagination
      const total = grievances.length;
      const paginatedGrievances = grievances.slice(offset, offset + Number(limit));

      console.log(`Returning ${paginatedGrievances.length} grievances after filters and pagination`);
      console.log('Sample grievances being returned:', paginatedGrievances.map(g => ({
        id: g.id,
        title: g.title,
        status: g.status,
        created_at: g.created_at
      })));

      const result = {
        success: true,
        data: {
          grievances: paginatedGrievances,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            totalPages: Math.ceil(total / Number(limit)),
          },
        },
      };

      console.log('Final response structure:', {
        success: result.success,
        grievanceCount: result.data.grievances.length,
        pagination: result.data.pagination
      });

      res.json(result);
      return;
    }

    // Build WHERE clause based on user role and filters
    let whereClause = '1=1';
    const params: any[] = [];
    let paramIndex = 1;

    // Role-based filtering
    if (userRole === 'citizen') {
      whereClause += ` AND g.citizen_id = $${paramIndex}`;
      params.push(userId);
      paramIndex++;
    } else if (userRole === 'officer') {
      // Officers see grievances assigned to their department
      whereClause += ` AND (g.assigned_officer_id = $${paramIndex} OR g.assigned_department_id IN (
        SELECT department_id FROM users u 
        JOIN departments d ON u.id = d.head_officer_id 
        WHERE u.id = $${paramIndex}
      ))`;
      params.push(userId);
      paramIndex++;
    }

    // Apply filters
    if (category) {
      whereClause += ` AND g.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (status) {
      whereClause += ` AND g.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (priority) {
      whereClause += ` AND g.priority = $${paramIndex}`;
      params.push(priority);
      paramIndex++;
    }

    if (state) {
      whereClause += ` AND g.state = $${paramIndex}`;
      params.push(state);
      paramIndex++;
    }

    if (district) {
      whereClause += ` AND g.district ILIKE $${paramIndex}`;
      params.push(`%${district}%`);
      paramIndex++;
    }

    if (search) {
      whereClause += ` AND (g.title ILIKE $${paramIndex} OR g.description ILIKE $${paramIndex} OR g.complaint_number ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM grievances g
      WHERE ${whereClause}
    `, params);

    const total = parseInt(countResult.rows[0].total);

    // Get grievances with pagination
    const grievancesResult = await query(`
      SELECT 
        g.*,
        u.full_name as citizen_name,
        u.email as citizen_email,
        d.name as department_name,
        d.code as department_code,
        o.full_name as officer_name
      FROM grievances g
      LEFT JOIN users u ON g.citizen_id = u.id
      LEFT JOIN departments d ON g.assigned_department_id = d.id
      LEFT JOIN users o ON g.assigned_officer_id = o.id
      WHERE ${whereClause}
      ORDER BY g.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, Number(limit), offset]);

    const result = {
      success: true,
      data: {
        grievances: grievancesResult.rows,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    };

    // Cache for 5 minutes
    const cacheKey = `grievances:${userRole}:${userId}:${JSON.stringify(req.query)}`;
    await setCache(cacheKey, result, 300);

    res.json(result);
  } catch (error) {
    logger.error('Get grievances error:', error);
    throw createError('Failed to fetch grievances', 500);
  }
};

export const getGrievanceById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await query(`
      SELECT 
        g.*,
        u.full_name as citizen_name,
        u.email as citizen_email,
        u.phone as citizen_phone,
        d.name as department_name,
        d.code as department_code,
        d.contact_email as department_email,
        d.contact_phone as department_phone,
        o.full_name as officer_name,
        o.email as officer_email
      FROM grievances g
      LEFT JOIN users u ON g.citizen_id = u.id
      LEFT JOIN departments d ON g.assigned_department_id = d.id
      LEFT JOIN users o ON g.assigned_officer_id = o.id
      WHERE g.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      throw createError('Grievance not found', 404);
    }

    const grievance = result.rows[0];

    // Get attachments
    const attachmentsResult = await query(`
      SELECT id, file_name, file_type, file_size, created_at
      FROM grievance_attachments
      WHERE grievance_id = $1
      ORDER BY created_at
    `, [id]);

    // Get AI processing log
    const aiLogResult = await query(`
      SELECT *
      FROM ai_processing_logs
      WHERE grievance_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `, [id]);

    res.json({
      success: true,
      data: {
        ...grievance,
        attachments: attachmentsResult.rows,
        aiProcessing: aiLogResult.rows[0] || null,
      },
    });
  } catch (error) {
    logger.error('Get grievance by ID error:', error);
    throw error;
  }
};

export const updateGrievanceStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    logger.info('=== STATUS UPDATE REQUEST ===');
    logger.info(`Request params: ${JSON.stringify(req.params)}`);
    logger.info(`Request body: ${JSON.stringify(req.body)}`);
    logger.info(`User: ${JSON.stringify(req.user)}`);
    
    const { id } = req.params;
    const { status, comment, isPublic = true } = req.body;
    const updatedBy = req.user!.id;

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      // Use mock data
      const { findGrievanceById, updateMockGrievance } = await import('../services/mockGrievanceData');
      
      const grievance = findGrievanceById(id);
      if (!grievance) {
        throw createError('Grievance not found', 404);
      }

      const previousStatus = grievance.status;

      // Update the grievance status
      const updates: any = {
        status,
        updated_at: new Date()
      };

      if (status === 'resolved') {
        updates.resolved_at = new Date();
      }

      if (status === 'closed') {
        updates.closed_at = new Date();
      }

      const updatedGrievance = updateMockGrievance(id, updates);

      logger.info(`Mock grievance ${id} status updated from ${previousStatus} to ${status} by user ${updatedBy}`);

      res.json({
        success: true,
        message: 'Grievance status updated successfully',
        data: {
          id,
          previousStatus,
          newStatus: status,
          updatedBy: req.user!.fullName,
          updatedAt: updates.updated_at,
        },
      });
      return;
    }

    // Database implementation
    // Get current grievance
    const currentResult = await query('SELECT status FROM grievances WHERE id = $1', [id]);
    
    if (currentResult.rows.length === 0) {
      throw createError('Grievance not found', 404);
    }

    const previousStatus = currentResult.rows[0].status;

    // Update grievance status in transaction
    await transaction(async (client) => {
      // Update grievance
      const updateFields = ['status = $2', 'updated_at = CURRENT_TIMESTAMP'];
      const updateParams = [id, status];
      let paramIndex = 3;

      if (status === 'resolved') {
        updateFields.push(`resolved_at = $${paramIndex}`);
        updateParams.push(new Date());
        paramIndex++;
      }

      if (status === 'closed') {
        updateFields.push(`closed_at = $${paramIndex}`);
        updateParams.push(new Date());
        paramIndex++;
      }

      await client.query(`
        UPDATE grievances 
        SET ${updateFields.join(', ')}
        WHERE id = $1
      `, updateParams);

      // Add status update record
      await client.query(`
        INSERT INTO grievance_updates (
          grievance_id, updated_by, previous_status, new_status, comment, is_public
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `, [id, updatedBy, previousStatus, status, comment, isPublic]);
    });

    // Clear caches
    await deleteCache(`grievance:${id}`);
    await deleteCache('grievances:stats');

    logger.info(`Grievance ${id} status updated from ${previousStatus} to ${status} by user ${updatedBy}`);

    res.json({
      success: true,
      message: 'Grievance status updated successfully',
      data: {
        id,
        previousStatus,
        newStatus: status,
        updatedBy: req.user!.fullName,
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    logger.error('Update grievance status error:', error);
    throw error;
  }
};

export const assignGrievance = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { departmentId, officerId } = req.body;

    await query(`
      UPDATE grievances 
      SET 
        assigned_department_id = $2,
        assigned_officer_id = $3,
        assigned_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `, [id, departmentId || null, officerId || null]);

    // Add update record
    await query(`
      INSERT INTO grievance_updates (
        grievance_id, updated_by, new_status, comment, is_public
      ) VALUES ($1, $2, $3, $4, $5)
    `, [
      id, 
      req.user!.id, 
      'under_review', 
      `Assigned to ${departmentId ? 'department' : ''}${officerId ? ' officer' : ''}`, 
      true
    ]);

    res.json({
      success: true,
      message: 'Grievance assigned successfully',
    });
  } catch (error) {
    logger.error('Assign grievance error:', error);
    throw createError('Failed to assign grievance', 500);
  }
};

export const getGrievanceUpdates = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await query(`
      SELECT 
        gu.*,
        u.full_name as updated_by_name,
        u.role as updated_by_role
      FROM grievance_updates gu
      LEFT JOIN users u ON gu.updated_by = u.id
      WHERE gu.grievance_id = $1
      ORDER BY gu.created_at DESC
    `, [id]);

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error('Get grievance updates error:', error);
    throw createError('Failed to fetch grievance updates', 500);
  }
};

export const submitFeedback = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rating, feedbackText, isSatisfied } = req.body;
    const citizenId = req.user!.id;

    // Check if grievance exists and belongs to citizen
    const grievanceResult = await query(
      'SELECT citizen_id, status FROM grievances WHERE id = $1',
      [id]
    );

    if (grievanceResult.rows.length === 0) {
      throw createError('Grievance not found', 404);
    }

    if (grievanceResult.rows[0].citizen_id !== citizenId) {
      throw createError('Access denied', 403);
    }

    if (!['resolved', 'closed'].includes(grievanceResult.rows[0].status)) {
      throw createError('Feedback can only be submitted for resolved or closed grievances', 400);
    }

    // Check if feedback already exists
    const existingFeedback = await query(
      'SELECT id FROM citizen_feedback WHERE grievance_id = $1 AND citizen_id = $2',
      [id, citizenId]
    );

    if (existingFeedback.rows.length > 0) {
      throw createError('Feedback already submitted for this grievance', 400);
    }

    // Insert feedback
    await query(`
      INSERT INTO citizen_feedback (
        grievance_id, citizen_id, rating, feedback_text, is_satisfied
      ) VALUES ($1, $2, $3, $4, $5)
    `, [id, citizenId, rating, feedbackText, isSatisfied]);

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
    });
  } catch (error) {
    logger.error('Submit feedback error:', error);
    throw error;
  }
};

export const getGrievanceStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      // Use mock data
      logger.info('Using mock data for grievance stats');

      const stats = getMockGrievanceStats();

      const result = {
        success: true,
        data: {
          overview: stats,
          categoryStats: [
            { category: 'roads_transport', count: 5, resolved_count: 2 },
            { category: 'water_supply', count: 3, resolved_count: 1 },
            { category: 'electricity', count: 4, resolved_count: 2 },
            { category: 'sanitation_waste', count: 2, resolved_count: 1 },
            { category: 'public_health', count: 1, resolved_count: 0 },
            { category: 'municipal_services', count: 3, resolved_count: 1 }
          ],
          dailyTrend: [
            { date: new Date().toISOString().split('T')[0], count: 2 }
          ],
          generatedAt: new Date(),
        },
      };

      res.json(result);
      return;
    }

    // Original database logic
    const cacheKey = 'grievances:stats';
    const cached = await getCache(cacheKey);
    
    if (cached) {
      res.json(cached);
      return;
    }

    // Get overall statistics
    const statsResult = await query(`
      SELECT 
        COUNT(*) as total_grievances,
        COUNT(CASE WHEN status = 'submitted' THEN 1 END) as submitted,
        COUNT(CASE WHEN status = 'under_review' THEN 1 END) as under_review,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed,
        COUNT(CASE WHEN priority = 'high' OR priority = 'critical' THEN 1 END) as high_priority,
        AVG(CASE WHEN resolved_at IS NOT NULL THEN 
          EXTRACT(EPOCH FROM (resolved_at - created_at))/3600 
        END) as avg_resolution_hours
      FROM grievances
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
    `);

    // Get category-wise statistics
    const categoryStatsResult = await query(`
      SELECT 
        category,
        COUNT(*) as count,
        COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_count
      FROM grievances
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY category
      ORDER BY count DESC
    `);

    // Get daily trend for last 7 days
    const trendResult = await query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM grievances
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    const result = {
      success: true,
      data: {
        overview: statsResult.rows[0],
        categoryStats: categoryStatsResult.rows,
        dailyTrend: trendResult.rows,
        generatedAt: new Date(),
      },
    };

    // Cache for 10 minutes
    await setCache(cacheKey, result, 600);

    res.json(result);
  } catch (error) {
    logger.error('Get grievance stats error:', error);
    throw createError('Failed to fetch statistics', 500);
  }
};

export const searchByComplaintNumber = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { complaintNumber } = req.params;
    console.log('=== SEARCH BY COMPLAINT NUMBER ===');
    console.log('Complaint number:', complaintNumber);

    // Check if we're using mock data
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    if (usingMockData) {
      console.log('Using mock data for complaint search');
      
      // Use mock data
      const grievance = findGrievanceByComplaintNumber(complaintNumber);
      
      if (!grievance) {
        console.log('Grievance not found in mock data');
        res.status(404).json({
          success: false,
          error: 'Grievance not found',
          message: 'No grievance found with the provided complaint number'
        });
        return;
      }

      console.log('Found grievance:', grievance.complaint_number);

      // Get department info
      const department = findDepartmentById(grievance.assigned_department_id || '');

      const result = {
        success: true,
        data: {
          id: grievance.id,
          complaint_number: grievance.complaint_number,
          title: grievance.title,
          description: grievance.description,
          category: grievance.category,
          status: grievance.status,
          priority: grievance.priority,
          state: grievance.state,
          district: grievance.district,
          city: grievance.city,
          created_at: grievance.created_at,
          updated_at: grievance.updated_at,
          sla_deadline: grievance.sla_deadline,
          department_name: department?.name,
          ai_predicted_category: grievance.ai_predicted_category,
          ai_confidence_score: grievance.ai_confidence_score,
          emotion_analysis: grievance.emotion_analysis || {}
        },
      };

      res.json(result);
      return;
    }

    // Original database logic
    const result = await query(`
      SELECT 
        g.id,
        g.complaint_number,
        g.title,
        g.description,
        g.category,
        g.status,
        g.priority,
        g.state,
        g.district,
        g.city,
        g.created_at,
        g.updated_at,
        g.sla_deadline,
        d.name as department_name
      FROM grievances g
      LEFT JOIN departments d ON g.assigned_department_id = d.id
      WHERE g.complaint_number = $1
    `, [complaintNumber]);

    if (result.rows.length === 0) {
      throw createError('Grievance not found', 404);
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Search by complaint number error:', error);
    logger.error('Search by complaint number error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Failed to search grievance',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};