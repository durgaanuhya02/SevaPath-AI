import express from 'express';
import { body, query as queryValidator } from 'express-validator';

import { authenticateToken, authorizeRoles, AuthenticatedRequest } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { query } from '../config/database';

const router = express.Router();

// Get user profile
router.get('/profile',
  authenticateToken,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.user!.id;

    const result = await query(`
      SELECT id, email, full_name, phone, role, is_verified, is_active, created_at, last_login
      FROM users 
      WHERE id = $1
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  })
);

// Update user profile
router.put('/profile',
  authenticateToken,
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
    body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian mobile number'),
  ],
  validateRequest,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.user!.id;
    const { fullName, phone } = req.body;

    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    if (fullName) {
      updateFields.push(`full_name = $${paramIndex}`);
      values.push(fullName);
      paramIndex++;
    }

    if (phone) {
      updateFields.push(`phone = $${paramIndex}`);
      values.push(phone);
      paramIndex++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        error: 'No valid fields to update'
      });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    const result = await query(`
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, email, full_name, phone, role, is_verified, updated_at
    `, values);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: result.rows[0]
    });
  })
);

// Get all users (Admin only)
router.get('/',
  authenticateToken,
  authorizeRoles('admin'),
  [
    queryValidator('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    queryValidator('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    queryValidator('role').optional().isIn(['citizen', 'officer', 'admin']).withMessage('Invalid role'),
    queryValidator('search').optional().trim().isLength({ min: 2 }).withMessage('Search term must be at least 2 characters'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 20,
      role,
      search,
      isActive
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = '1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (role) {
      whereClause += ` AND role = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }

    if (isActive !== undefined) {
      whereClause += ` AND is_active = $${paramIndex}`;
      params.push(isActive === 'true');
      paramIndex++;
    }

    if (search) {
      whereClause += ` AND (full_name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM users
      WHERE ${whereClause}
    `, params);

    const total = parseInt(countResult.rows[0].total);

    // Get users
    const usersResult = await query(`
      SELECT 
        id, email, full_name, phone, role, is_verified, is_active, 
        created_at, last_login
      FROM users
      WHERE ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, Number(limit), offset]);

    res.json({
      success: true,
      data: {
        users: usersResult.rows,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  })
);

// Create user (Admin only)
router.post('/',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
    body('role').isIn(['citizen', 'officer', 'admin']).withMessage('Invalid role'),
    body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian mobile number'),
    body('departmentId').optional().isUUID().withMessage('Invalid department ID'),
  ],
  validateRequest,
  asyncHandler(async (req, res) => {
    const { email, fullName, role, phone, departmentId } = req.body;

    // Check if user already exists
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'User already exists with this email'
      });
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(tempPassword, 12);

    const result = await query(`
      INSERT INTO users (
        email, password_hash, full_name, phone, role, is_verified, is_active
      ) VALUES ($1, $2, $3, $4, $5, true, true)
      RETURNING id, email, full_name, role, is_verified, created_at
    `, [email, passwordHash, fullName, phone, role]);

    // If officer, associate with department
    if (role === 'officer' && departmentId) {
      await query(`
        UPDATE departments 
        SET head_officer_id = $1 
        WHERE id = $2
      `, [result.rows[0].id, departmentId]);
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: result.rows[0],
        temporaryPassword: tempPassword // In production, send via email
      }
    });
  })
);

// Update user (Admin only)
router.put('/:id',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('fullName').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
    body('role').optional().isIn(['citizen', 'officer', 'admin']).withMessage('Invalid role'),
    body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian mobile number'),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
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
      if (value !== undefined && key !== 'id' && key !== 'email') {
        const dbField = key === 'fullName' ? 'full_name' : 
                       key === 'isActive' ? 'is_active' : key;
        updateFields.push(`${dbField} = $${paramIndex}`);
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
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING id, email, full_name, phone, role, is_verified, is_active, updated_at
    `, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: result.rows[0]
    });
  })
);

// Get user statistics (Admin only)
router.get('/stats/overview',
  authenticateToken,
  authorizeRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN role = 'citizen' THEN 1 END) as citizens,
        COUNT(CASE WHEN role = 'officer' THEN 1 END) as officers,
        COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_users,
        COUNT(CASE WHEN is_verified = true THEN 1 END) as verified_users,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_30d
      FROM users
    `);

    res.json({
      success: true,
      data: result.rows[0]
    });
  })
);

export default router;