import express from 'express';
import { query as queryValidator } from 'express-validator';

import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import * as reportsController from '../controllers/reportsController';

const router = express.Router();

// Generate monthly report
router.get('/monthly',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  [
    queryValidator('month').isInt({ min: 1, max: 12 }).withMessage('Invalid month'),
    queryValidator('year').isInt({ min: 2020, max: 2030 }).withMessage('Invalid year'),
    queryValidator('format').optional().isIn(['pdf', 'excel', 'csv', 'json']).withMessage('Invalid format'),
  ],
  validateRequest,
  asyncHandler(reportsController.generateMonthlyReport)
);

// Get real-time dashboard metrics
router.get('/dashboard-metrics',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  [
    queryValidator('timeframe').optional().isIn(['24h', '7d', '30d', '1y']).withMessage('Invalid timeframe'),
  ],
  validateRequest,
  asyncHandler(reportsController.getDashboardMetrics)
);

export default router;