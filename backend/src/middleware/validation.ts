import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { logger } from '../utils/logger';

export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.type === 'field' ? (error as any).path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? (error as any).value : undefined
    }));

    logger.error('=== VALIDATION FAILED ===');
    logger.error(`Request URL: ${req.url}`);
    logger.error(`Request body: ${JSON.stringify(req.body, null, 2)}`);
    logger.error(`Validation errors: ${JSON.stringify(errorMessages, null, 2)}`);

    res.status(400).json({
      error: 'Validation failed',
      details: errorMessages
    });
    return;
  }

  logger.info('✅ Validation passed for request to ' + req.url);
  next();
};