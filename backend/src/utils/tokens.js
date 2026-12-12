import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

export function signAccessToken(user) {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured', 500);
  }
  return jwt.sign(
    { sub: String(user._id), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, issuer: 'event-ticket-reservation', audience: 'event-ticket-reservation-users' },
  );
}

export function verifyAccessToken(token) {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured', 500);
  }
  return jwt.verify(token, env.jwtSecret, {
    issuer: 'event-ticket-reservation',
    audience: 'event-ticket-reservation-users',
  });
}
