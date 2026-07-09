import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../config/database';
import { logger } from '../utils/logger';
import { findUserById } from '../services/mockData';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    fullName: string;
  };
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET || 'sevapath_jwt_secret_key_2024_secure';
    const decoded = jwt.verify(token, jwtSecret) as any;

    // Check if we're using mock data (no DATABASE_URL or localhost)
    const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

    let user;

    if (usingMockData) {
      // Use mock data
      user = findUserById(decoded.userId);
      
      if (!user) {
        res.status(401).json({ error: 'Invalid token - user not found' });
        return;
      }
    } else {
      // Fetch user details from database
      const userResult = await query(
        'SELECT id, email, role, full_name, is_active FROM users WHERE id = $1',
        [decoded.userId]
      );

      if (userResult.rows.length === 0) {
        res.status(401).json({ error: 'Invalid token - user not found' });
        return;
      }

      user = userResult.rows[0];
    }

    if (!user.is_active) {
      res.status(401).json({ error: 'Account deactivated' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.full_name || user.fullName, // Handle both naming conventions
    };

    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: 'Token expired' });
      return;
    }

    res.status(500).json({ error: 'Authentication failed' });
  }
};

export const authorizeRoles = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ 
        error: 'Insufficient permissions',
        required: roles,
        current: req.user.role
      });
      return;
    }

    next();
  };
};

// Middleware for citizens to access only their own data
export const authorizeOwnership = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const grievanceId = req.params.id || req.params.grievanceId; // Support both :id and :grievanceId
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Admin and officers can access all grievances
    if (req.user.role === 'admin' || req.user.role === 'officer') {
      next();
      return;
    }

    // Citizens can only access their own grievances
    if (req.user.role === 'citizen') {
      // Check if we're using mock data
      const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');
      
      if (usingMockData) {
        // Use mock data
        const { findGrievanceById } = await import('../services/mockGrievanceData');
        const grievance = findGrievanceById(grievanceId);
        
        if (!grievance) {
          res.status(404).json({ error: 'Grievance not found' });
          return;
        }

        if (grievance.citizen_id !== userId) {
          res.status(403).json({ error: 'Access denied - not your grievance' });
          return;
        }
      } else {
        // Use database
        const grievanceResult = await query(
          'SELECT citizen_id FROM grievances WHERE id = $1',
          [grievanceId]
        );

        if (grievanceResult.rows.length === 0) {
          res.status(404).json({ error: 'Grievance not found' });
          return;
        }

        if (grievanceResult.rows[0].citizen_id !== userId) {
          res.status(403).json({ error: 'Access denied - not your grievance' });
          return;
        }
      }
    }

    next();
  } catch (error) {
    logger.error('Authorization error:', error);
    res.status(500).json({ error: 'Authorization failed' });
  }
};