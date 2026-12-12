import User from '../models/User.js';
import { AppError } from './errorHandler.js';
import { verifyAccessToken } from '../utils/tokens.js';

export async function authenticateUser(req, res, next) {
  try {
    const header = req.get('Authorization');
    if (!header) throw new AppError('Authentication required', 401);
    if (!/^Bearer\s+\S+$/i.test(header)) throw new AppError('Malformed authorization header', 401);

    const token = header.slice(7).trim();
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error.name === 'TokenExpiredError') throw new AppError('Authentication token has expired', 401);
      if (error.name === 'JsonWebTokenError') throw new AppError('Invalid authentication token', 401);
      throw error;
    }

    const user = await User.findById(payload.sub);
    if (!user) throw new AppError('The authenticated user no longer exists', 401);

    req.user = user;
    req.auth = { token, userId: String(user._id), role: user.role };
    return next();
  } catch (error) {
    return next(error);
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    return next();
  };
}
