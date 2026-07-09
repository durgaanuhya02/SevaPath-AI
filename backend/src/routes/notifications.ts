import express from 'express';
import { query as queryValidator } from 'express-validator';

import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { query } from '../config/database';

const router = express.Router();

// Get user notifications
router.get('/',
  authenticateToken,
  [
    queryValidator('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    queryValidator('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    queryValidator('unread').optional().isBoolean().withMessage('Unread must be boolean'),
    queryValidator('type').optional().isIn(['info', 'warning', 'success', 'error']).withMessage('Invalid notification type'),
  ],
  validateRequest,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const {
      page = 1,
      limit = 20,
      unread,
      type
    } = req.query;

    const userId = req.user!.id;
    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = 'WHERE user_id = $1';
    const params: any[] = [userId];
    let paramIndex = 2;

    if (unread !== undefined) {
      whereClause += ` AND is_read = $${paramIndex}`;
      params.push(unread === 'false'); // unread means is_read = false
      paramIndex++;
    }

    if (type) {
      whereClause += ` AND type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM notifications
      ${whereClause}
    `, params);

    const total = parseInt(countResult.rows[0].total);

    // Get notifications
    const notificationsResult = await query(`
      SELECT 
        id, grievance_id, title, message, type, is_read, sent_via, created_at
      FROM notifications
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...params, Number(limit), offset]);

    res.json({
      success: true,
      data: {
        notifications: notificationsResult.rows,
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

// Mark notification as read
router.patch('/:id/read',
  authenticateToken,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const result = await query(`
      UPDATE notifications 
      SET is_read = true 
      WHERE id = $1 AND user_id = $2
      RETURNING id, is_read
    `, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: result.rows[0]
    });
  })
);

// Mark all notifications as read
router.patch('/mark-all-read',
  authenticateToken,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.user!.id;

    const result = await query(`
      UPDATE notifications 
      SET is_read = true 
      WHERE user_id = $1 AND is_read = false
      RETURNING COUNT(*) as updated_count
    `, [userId]);

    res.json({
      success: true,
      message: 'All notifications marked as read',
      data: {
        updatedCount: result.rowCount || 0
      }
    });
  })
);

// Get notification counts
router.get('/counts',
  authenticateToken,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = req.user!.id;

    const result = await query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN is_read = false THEN 1 END) as unread,
        COUNT(CASE WHEN type = 'error' AND is_read = false THEN 1 END) as unread_errors,
        COUNT(CASE WHEN created_at >= CURRENT_DATE THEN 1 END) as today
      FROM notifications
      WHERE user_id = $1
    `, [userId]);

    res.json({
      success: true,
      data: result.rows[0]
    });
  })
);

// Delete notification
router.delete('/:id',
  authenticateToken,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const userId = req.user!.id;

    const result = await query(`
      DELETE FROM notifications 
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `, [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  })
);

// Create notification (internal use)
router.post('/',
  authenticateToken,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const {
      userId,
      grievanceId,
      title,
      message,
      type = 'info',
      sentVia = 'in_app'
    } = req.body;

    const result = await query(`
      INSERT INTO notifications (
        user_id, grievance_id, title, message, type, sent_via, is_read
      ) VALUES ($1, $2, $3, $4, $5, $6, false)
      RETURNING *
    `, [userId, grievanceId, title, message, type, sentVia]);

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: result.rows[0]
    });
  })
);

export default router;