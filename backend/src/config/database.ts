import { Pool } from 'pg';
import { logger } from '../utils/logger';

let pool: Pool | null = null;

export const connectDatabase = async (): Promise<void> => {
  try {
    // Skip database connection in development if no DATABASE_URL is provided
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('localhost')) {
      logger.warn('Database connection skipped - using mock data for development');
      return;
    }

    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Test connection
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();

    logger.info('PostgreSQL database connected successfully');
  } catch (error) {
    logger.warn('Database connection failed, using mock data:', error);
    pool = null;
  }
};

export const getPool = (): Pool => {
  if (!pool) {
    throw new Error('Database not available - using mock data');
  }
  return pool;
};

export const query = async (text: string, params?: any[]): Promise<any> => {
  if (!pool) {
    // Return mock data for development
    logger.info('Using mock database query:', text);
    return { rows: [], rowCount: 0 };
  }

  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
};

export const transaction = async (callback: (client: any) => Promise<any>): Promise<any> => {
  if (!pool) {
    // Mock transaction for development
    logger.info('Using mock database transaction');
    return callback({ query: () => ({ rows: [], rowCount: 0 }) });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};