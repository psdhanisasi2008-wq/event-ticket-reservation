import { jest } from '@jest/globals';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../src/middleware/errorHandler.js';
import { authorizeRoles } from '../../src/middleware/auth.js';
import { signAccessToken, verifyAccessToken } from '../../src/utils/tokens.js';
import { normalizeEmail, validateLogin, validateRegistration } from '../../src/utils/validation.js';

describe('authentication utilities', () => {
  test('hashes passwords and verifies only the matching password', async () => {
    const hash = await bcrypt.hash('StrongPass123', 4);
    expect(hash).not.toBe('StrongPass123');
    await expect(bcrypt.compare('StrongPass123', hash)).resolves.toBe(true);
    await expect(bcrypt.compare('WrongPass123', hash)).resolves.toBe(false);
  });

  test('normalizes email and validates registration and login fields', () => {
    expect(normalizeEmail('  Person@Example.com ')).toBe('person@example.com');
    expect(validateRegistration({ name: 'A', email: 'bad', password: 'short' })).toEqual(
      expect.arrayContaining([
        'Name must be between 2 and 100 characters',
        'A valid email address is required',
        'Password must be between 8 and 72 characters',
      ]),
    );
    expect(validateRegistration({ name: 'Alex Doe', email: 'alex@example.com', password: 'StrongPass123' })).toEqual([]);
    expect(validateLogin({ email: 'alex@example.com', password: '' })).toContain('Password is required');
  });

  test('signs and verifies access tokens, rejecting invalid and expired tokens', () => {
    const user = { _id: '507f1f77bcf86cd799439011', role: 'user' };
    const token = signAccessToken(user);
    expect(verifyAccessToken(token)).toMatchObject({ sub: user._id, role: 'user' });
    expect(() => verifyAccessToken('not-a-token')).toThrow();

    const expired = jwt.sign(
      { sub: user._id, role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: -1, issuer: 'event-ticket-reservation', audience: 'event-ticket-reservation-users' },
    );
    expect(() => verifyAccessToken(expired)).toThrow(expect.objectContaining({ name: 'TokenExpiredError' }));
  });

  test('role middleware allows admins and rejects ordinary users', () => {
    const middleware = authorizeRoles('admin');
    const next = jest.fn();
    middleware({ user: { role: 'admin' } }, {}, next);
    expect(next).toHaveBeenCalledWith();

    const deniedNext = jest.fn();
    middleware({ user: { role: 'user' } }, {}, deniedNext);
    expect(deniedNext.mock.calls[0][0]).toBeInstanceOf(AppError);
    expect(deniedNext.mock.calls[0][0].statusCode).toBe(403);
  });
});
