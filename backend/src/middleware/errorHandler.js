import logger from '../utils/logger.js';
import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'API route not found' },
  });
}

export function errorHandler(error, req, res, next) {
  void next;
  let statusCode = error.statusCode || 500;
  let message = error.message || 'An unexpected error occurred';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors).map((item) => item.message).join(', ');
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
  }

  if (statusCode >= 500) logger.error(error.message, { stack: error.stack });

  res.status(statusCode).json({
    success: false,
    error: {
      code: error.code === 11000 ? 'DUPLICATE_RESOURCE' : error.name || 'API_ERROR',
      message: statusCode >= 500 && env.nodeEnv === 'production'
        ? 'An unexpected error occurred'
        : message,
    },
  });
}
