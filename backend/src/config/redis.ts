import { createClient, RedisClientType } from 'redis';
import { logger } from '../utils/logger';

let redisClient: RedisClientType | null = null;

export const connectRedis = async (): Promise<void> => {
  try {
    // Skip Redis connection in development if not available
    if (!process.env.REDIS_URL || process.env.REDIS_URL.includes('localhost')) {
      logger.warn('Redis connection skipped - using in-memory cache for development');
      return;
    }

    redisClient = createClient({
      url: process.env.REDIS_URL,
    });

    redisClient.on('error', (err) => {
      logger.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      logger.info('Redis client connected');
    });

    redisClient.on('ready', () => {
      logger.info('Redis client ready');
    });

    await redisClient.connect();
  } catch (error) {
    logger.warn('Redis connection failed, using in-memory cache:', error);
    redisClient = null;
  }
};

export const getRedisClient = (): RedisClientType => {
  if (!redisClient) {
    throw new Error('Redis not available - using in-memory cache');
  }
  return redisClient;
};

// In-memory cache for development
const memoryCache = new Map<string, { value: any; expiry: number }>();

// Cache utilities
export const setCache = async (key: string, value: any, expireInSeconds: number = 3600): Promise<void> => {
  try {
    if (redisClient) {
      await redisClient.setEx(key, expireInSeconds, JSON.stringify(value));
    } else {
      // Use in-memory cache
      const expiry = Date.now() + (expireInSeconds * 1000);
      memoryCache.set(key, { value, expiry });
    }
  } catch (error) {
    logger.error('Cache set error:', error);
  }
};

export const getCache = async (key: string): Promise<any> => {
  try {
    if (redisClient) {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } else {
      // Use in-memory cache
      const cached = memoryCache.get(key);
      if (cached && cached.expiry > Date.now()) {
        return cached.value;
      } else if (cached) {
        memoryCache.delete(key);
      }
      return null;
    }
  } catch (error) {
    logger.error('Cache get error:', error);
    return null;
  }
};

export const deleteCache = async (key: string): Promise<void> => {
  try {
    if (redisClient) {
      await redisClient.del(key);
    } else {
      memoryCache.delete(key);
    }
  } catch (error) {
    logger.error('Cache delete error:', error);
  }
};

export const deleteCachePattern = async (pattern: string): Promise<void> => {
  try {
    if (redisClient) {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
    } else {
      // Simple pattern matching for in-memory cache
      const keysToDelete = Array.from(memoryCache.keys()).filter(key => 
        key.includes(pattern.replace('*', ''))
      );
      keysToDelete.forEach(key => memoryCache.delete(key));
    }
  } catch (error) {
    logger.error('Cache pattern delete error:', error);
  }
};