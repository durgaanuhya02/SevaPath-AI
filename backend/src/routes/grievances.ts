import express from 'express';
import { body, param, query } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

import { authenticateToken, authorizeRoles, authorizeOwnership } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { validateRequest } from '../middleware/validation';
import * as grievanceController from '../controllers/grievanceController';
import { INDIAN_STATES } from '../services/mockGrievanceData';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/grievances/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5, // Maximum 5 files
  },
  fileFilter: (req, file, cb) => {
    // Allow images and PDFs only
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, JPG, PNG, GIF) and PDF files are allowed'));
    }
  },
});

// Validation rules
const createGrievanceValidation = [
  body('title')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Title must be between 10 and 500 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 20, max: 5000 })
    .withMessage('Description must be between 20 and 5000 characters'),
  
  body('category')
    .isIn(['roads_transport', 'water_supply', 'electricity', 'sanitation_waste', 'public_health', 'municipal_services'])
    .withMessage('Invalid category'),
  
  body('state')
    .custom((value) => {
      // Accept both state names and codes for flexibility
      const validStates = [
        ...INDIAN_STATES,
        'andhra_pradesh', 'arunachal_pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa', 'gujarat',
        'haryana', 'himachal_pradesh', 'jharkhand', 'karnataka', 'kerala', 'madhya_pradesh',
        'maharashtra', 'manipur', 'meghalaya', 'mizoram', 'nagaland', 'odisha', 'punjab',
        'rajasthan', 'sikkim', 'tamil_nadu', 'telangana', 'tripura', 'uttar_pradesh',
        'uttarakhand', 'west_bengal', 'delhi', 'puducherry', 'jammu_kashmir', 'ladakh',
        'chandigarh', 'dadra_nagar_haveli_daman_diu', 'lakshadweep', 'andaman_nicobar',
        // Additional common variations
        'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
        'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
        'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
        'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
        'Uttarakhand', 'West Bengal', 'Delhi', 'Puducherry', 'Jammu and Kashmir', 'Ladakh',
        'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep', 'Andaman and Nicobar Islands'
      ];
      return validStates.includes(value) || value.length >= 2; // Allow any state name with at least 2 characters
    })
    .withMessage('Invalid state - must be a valid Indian state'),
  
  body('district')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('District must be between 2 and 100 characters'),
  
  body('city')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('City is required and must be less than 100 characters'),
  
  body('village')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Village name must be less than 100 characters'),
  
  body('wardNumber')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Ward number must be less than 50 characters'),
  
  body('pincode')
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage('Invalid pincode format'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Address must be less than 500 characters'),
  
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be boolean'),
  
  body('language')
    .optional()
    .isIn(['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'or', 'pa', 'as'])
    .withMessage('Invalid language code'),
];

const updateStatusValidation = [
  param('id').isUUID().withMessage('Invalid grievance ID'),
  body('status')
    .isIn(['submitted', 'under_review', 'in_progress', 'resolved', 'closed', 'rejected'])
    .withMessage('Invalid status'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must be less than 1000 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be boolean'),
];

const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('category')
    .optional()
    .isIn(['roads_transport', 'water_supply', 'electricity', 'sanitation_waste', 'public_health', 'municipal_services'])
    .withMessage('Invalid category'),
  query('status')
    .optional()
    .isIn(['submitted', 'under_review', 'in_progress', 'resolved', 'closed', 'rejected'])
    .withMessage('Invalid status'),
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid priority'),
  query('state')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Invalid state'),
  query('district')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Invalid district'),
];

// Routes

// Create new grievance (Citizens only)
router.post(
  '/',
  authenticateToken,
  authorizeRoles('citizen'),
  upload.array('attachments', 5),
  createGrievanceValidation,
  validateRequest,
  asyncHandler(grievanceController.createGrievance)
);

// Get all grievances (with filters and pagination)
router.get(
  '/',
  authenticateToken,
  queryValidation,
  validateRequest,
  asyncHandler(grievanceController.getGrievances)
);

// Get grievance by ID
router.get(
  '/:id',
  authenticateToken,
  param('id').isUUID().withMessage('Invalid grievance ID'),
  validateRequest,
  authorizeOwnership,
  asyncHandler(grievanceController.getGrievanceById)
);

// Update grievance status (Officers and Admins only)
router.patch(
  '/:id/status',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  updateStatusValidation,
  validateRequest,
  asyncHandler(grievanceController.updateGrievanceStatus)
);

// Assign grievance to department/officer (Admins only)
router.patch(
  '/:id/assign',
  authenticateToken,
  authorizeRoles('admin'),
  [
    param('id').isUUID().withMessage('Invalid grievance ID'),
    body('departmentId').optional().isUUID().withMessage('Invalid department ID'),
    body('officerId').optional().isUUID().withMessage('Invalid officer ID'),
  ],
  validateRequest,
  asyncHandler(grievanceController.assignGrievance)
);

// Get grievance updates/timeline
router.get(
  '/:id/updates',
  authenticateToken,
  param('id').isUUID().withMessage('Invalid grievance ID'),
  validateRequest,
  authorizeOwnership,
  asyncHandler(grievanceController.getGrievanceUpdates)
);

// Submit citizen feedback (Citizens only)
router.post(
  '/:id/feedback',
  authenticateToken,
  authorizeRoles('citizen'),
  [
    param('id').isUUID().withMessage('Invalid grievance ID'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('feedbackText')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Feedback text must be less than 1000 characters'),
    body('isSatisfied')
      .isBoolean()
      .withMessage('isSatisfied must be boolean'),
  ],
  validateRequest,
  asyncHandler(grievanceController.submitFeedback)
);

// Get grievance statistics (Officers and Admins only)
router.get(
  '/stats/overview',
  authenticateToken,
  authorizeRoles('officer', 'admin'),
  asyncHandler(grievanceController.getGrievanceStats)
);

// Search grievances by complaint number
router.get(
  '/search/:complaintNumber',
  [
    param('complaintNumber')
      .matches(/^SEV\d{4}\d{6}$/)
      .withMessage('Invalid complaint number format'),
  ],
  validateRequest,
  asyncHandler(grievanceController.searchByComplaintNumber)
);

// Track grievances by complaint number (alias for search)
router.get(
  '/track/:complaintNumber',
  [
    param('complaintNumber')
      .matches(/^SEV\d{4}\d{6}$/)
      .withMessage('Invalid complaint number format'),
  ],
  validateRequest,
  asyncHandler(grievanceController.searchByComplaintNumber)
);

export default router;