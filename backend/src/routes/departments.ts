import express from 'express';
import { body, query as queryValidator } from 'express-validator';

import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { query } from '../config/database';
import { getCache, setCache } from '../config/redis';
import { getMockDepartments, findDepartmentByState, INDIAN_STATES } from '../services/mockGrievanceData';
import { 
  getAllStates, 
  getDistrictsByState, 
  getCitiesByDistrict, 
  getVillagesByCity,
  searchLocationsByName 
} from '../services/indianLocationData';

const router = express.Router();

// Get all Indian states and union territories
router.get('/states', 
  asyncHandler(async (req, res) => {
    const states = getAllStates();
    const statesList = states.map(state => ({
      name: state.name,
      code: state.code,
      type: state.type
    }));

    res.json({
      success: true,
      data: statesList
    });
  })
);

// Get districts by state
router.get('/states/:stateCode/districts', 
  asyncHandler(async (req, res) => {
    const { stateCode } = req.params;
    const districts = getDistrictsByState(stateCode);

    res.json({
      success: true,
      data: districts
    });
  })
);

// Get cities by district
router.get('/states/:stateCode/districts/:districtCode/cities', 
  asyncHandler(async (req, res) => {
    const { stateCode, districtCode } = req.params;
    const cities = getCitiesByDistrict(stateCode, districtCode);

    res.json({
      success: true,
      data: cities
    });
  })
);

// Get villages by city
router.get('/states/:stateCode/districts/:districtCode/cities/:cityName/villages', 
  asyncHandler(async (req, res) => {
    const { stateCode, districtCode, cityName } = req.params;
    const villages = getVillagesByCity(stateCode, districtCode, cityName);

    res.json({
      success: true,
      data: villages
    });
  })
);

// Search locations by name
router.get('/search', 
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }

    const results = searchLocationsByName(q);

    res.json({
      success: true,
      data: results
    });
  })
);

// Get departments
router.get('/', 
  authenticateToken,
  [
    queryValidator('state').optional().isLength({ min: 2 }).withMessage('Invalid state'),
    queryValidator('district').optional().isLength({ min: 2 }).withMessage('Invalid district'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const { state, district } = req.query;
    
    const cacheKey = `departments:${state || 'all'}:${district || 'all'}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json(cached);
    }

    let whereClause = 'WHERE d.is_active = true';
    const params: any[] = [];
    let paramIndex = 1;

    if (state) {
      whereClause += ` AND d.state = $${paramIndex}`;
      params.push(state);
      paramIndex++;
    }

    if (district) {
      whereClause += ` AND d.district ILIKE $${paramIndex}`;
      params.push(`%${district}%`);
      paramIndex++;
    }

    const result = await query(`
      SELECT 
        d.*,
        u.full_name as head_officer_name,
        COUNT(g.id) as total_complaints,
        COUNT(CASE WHEN g.status = 'resolved' THEN 1 END) as resolved_complaints
      FROM departments d
      LEFT JOIN users u ON d.head_officer_id = u.id
      LEFT JOIN grievances g ON d.id = g.assigned_department_id
      ${whereClause}
      GROUP BY d.id, u.full_name
      ORDER BY d.name
    `, params);

    const response = {
      success: true,
      data: result.rows
    };

    // Cache for 30 minutes
    await setCache(cacheKey, response, 1800);

    res.json(response);
  })
);

// Create department (Admin only)
router.post('/',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Name must be between 2 and 255 characters'),
    body('code').trim().isLength({ min: 2, max: 50 }).withMessage('Code must be between 2 and 50 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('contactEmail').optional().isEmail().withMessage('Invalid email format'),
    body('contactPhone').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid phone number'),
    body('state').notEmpty().withMessage('State is required'),
    body('district').trim().isLength({ min: 2, max: 100 }).withMessage('District must be between 2 and 100 characters'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const {
      name,
      code,
      description,
      contactEmail,
      contactPhone,
      state,
      district,
      headOfficerId
    } = req.body;

    // Check if code already exists
    const existingDept = await query('SELECT id FROM departments WHERE code = $1', [code]);
    
    if (existingDept.rows.length > 0) {
      return res.status(409).json({
        error: 'Department code already exists'
      });
    }

    const result = await query(`
      INSERT INTO departments (
        name, code, description, contact_email, contact_phone,
        state, district, head_officer_id, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
      RETURNING *
    `, [name, code, description, contactEmail, contactPhone, state, district, headOfficerId]);

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: result.rows[0]
    });
  })
);

// Update department (Admin only)
router.put('/:id',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 255 }).withMessage('Name must be between 2 and 255 characters'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
    body('contactEmail').optional().isEmail().withMessage('Invalid email format'),
    body('contactPhone').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid phone number'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined && key !== 'id' && key !== 'code') {
        updateFields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        error: 'No valid fields to update'
      });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const result = await query(`
      UPDATE departments 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: result.rows[0]
    });
  })
);

// Get department performance
router.get('/:id/performance',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await query(`
      SELECT 
        d.name,
        d.code,
        COUNT(g.id) as total_complaints,
        COUNT(CASE WHEN g.status = 'resolved' THEN 1 END) as resolved_complaints,
        COUNT(CASE WHEN g.resolved_at <= g.sla_deadline THEN 1 END) as within_sla,
        AVG(CASE WHEN g.resolved_at IS NOT NULL THEN 
          EXTRACT(EPOCH FROM (g.resolved_at - g.created_at))/3600 
        END) as avg_resolution_hours,
        COUNT(CASE WHEN g.priority = 'high' OR g.priority = 'critical' THEN 1 END) as high_priority_count
      FROM departments d
      LEFT JOIN grievances g ON d.id = g.assigned_department_id
      WHERE d.id = $1
      GROUP BY d.id, d.name, d.code
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Department not found'
      });
    }

    const performance = result.rows[0];
    
    // Calculate performance metrics
    const totalComplaints = parseInt(performance.total_complaints) || 0;
    const resolvedComplaints = parseInt(performance.resolved_complaints) || 0;
    const withinSla = parseInt(performance.within_sla) || 0;
    
    const resolutionRate = totalComplaints > 0 ? (resolvedComplaints / totalComplaints * 100) : 0;
    const slaCompliance = resolvedComplaints > 0 ? (withinSla / resolvedComplaints * 100) : 0;

    res.json({
      success: true,
      data: {
        ...performance,
        resolution_rate: Math.round(resolutionRate * 100) / 100,
        sla_compliance: Math.round(slaCompliance * 100) / 100,
        avg_resolution_hours: Math.round((performance.avg_resolution_hours || 0) * 100) / 100
      }
    });
  })
);

export default router;