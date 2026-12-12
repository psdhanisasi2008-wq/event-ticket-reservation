import { Router } from 'express';
import { register, login, me, logout } from '../controllers/authController.js';
import { authenticateUser } from '../middleware/auth.js';
import { authRateLimit } from '../middleware/authRateLimit.js';

const router = Router();

router.post('/register', authRateLimit, register);
router.post('/login', authRateLimit, login);
router.get('/me', authenticateUser, me);
router.post('/logout', authenticateUser, logout);

export default router;
