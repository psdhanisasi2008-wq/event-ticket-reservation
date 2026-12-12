import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import { registerUser, loginUser, toSafeUser } from '../services/authService.js';
import { validateRegistration, validateLogin } from '../utils/validation.js';

export const register = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new AppError('A valid JSON request body is required', 400);
  }
  const errors = validateRegistration(req.body);
  if (errors.length) throw new AppError(errors.join('. '), 400);

  const { name, email, password } = req.body;
  const result = await registerUser({ name, email, password });
  res.status(201).json({ success: true, ...result });
});

export const login = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new AppError('A valid JSON request body is required', 400);
  }
  const errors = validateLogin(req.body);
  if (errors.length) throw new AppError(errors.join('. '), 400);

  const { email, password } = req.body;
  const result = await loginUser({ email, password });
  res.status(200).json({ success: true, ...result });
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: toSafeUser(req.user) } });
});

export const logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully. Discard the JWT on the client.',
  });
});
