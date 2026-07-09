import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import { query } from '../config/database';
import { logger } from './logger';

let io: SocketIOServer;

export const initializeWebSocket = (server: HTTPServer): void => {
  try {
    io = new SocketIOServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    // Authentication middleware
    io.use(async (socket: any, next: any) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication error'));
        }

        const jwtSecret = process.env.JWT_SECRET || 'sevapath_jwt_secret_key_2024_secure';
        const decoded = jwt.verify(token, jwtSecret) as any;

        // Check if we're using mock data
        const usingMockData = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost');

        if (usingMockData) {
          // Use mock user data for development
          socket.userId = decoded.userId;
          socket.userRole = decoded.role || 'citizen';
          logger.info(`WebSocket: Mock user connected - ${decoded.userId} (${socket.userRole})`);
          next();
          return;
        }

        // Fetch user details from database
        const userResult = await query(
          'SELECT id, role FROM users WHERE id = $1 AND is_active = true',
          [decoded.userId]
        );

        if (userResult.rows.length === 0) {
          return next(new Error('User not found'));
        }

        const user = userResult.rows[0];
        socket.userId = user.id;
        socket.userRole = user.role;

        next();
      } catch (error) {
        logger.error('WebSocket authentication error:', error);
        next(new Error('Authentication error'));
      }
    });

    io.on('connection', (socket: any) => {
      logger.info(`User ${socket.userId} connected via WebSocket`);

      // Join user-specific room
      socket.join(`user:${socket.userId}`);

      // Join role-based rooms
      if (socket.userRole === 'officer') {
        socket.join('officers');
      }

      if (socket.userRole === 'admin') {
        socket.join('admins');
      }

      socket.on('disconnect', () => {
        logger.info(`User ${socket.userId} disconnected from WebSocket`);
      });
    });

    logger.info('WebSocket server initialized successfully');
  } catch (error) {
    logger.error('WebSocket initialization failed:', error);
  }
};

export const getSocketIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('WebSocket not initialized');
  }
  return io;
};

// Utility functions for sending notifications
export const sendToUser = (userId: string, event: string, data: any): void => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

export const sendToRole = (role: string, event: string, data: any): void => {
  if (io) {
    io.to(`${role}s`).emit(event, data);
  }
};

export const sendToGrievance = (grievanceId: string, event: string, data: any): void => {
  if (io) {
    io.to(`grievance:${grievanceId}`).emit(event, data);
  }
};