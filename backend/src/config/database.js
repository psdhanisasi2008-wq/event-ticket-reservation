import mongoose from 'mongoose';
import { env } from './env.js';
import logger from '../utils/logger.js';

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}

export async function connectDatabase() {
  if (!env.mongoUri) {
    logger.warn('MONGO_URI is not configured; running without a database connection');
    return null;
  }

  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('error', (error) => logger.error(`MongoDB connection error: ${error.name}`));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    return mongoose.connection;
  } catch (error) {
    logger.error(`Unable to connect to MongoDB: ${error.name}`);
    throw error;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB connection closed');
  }
}
