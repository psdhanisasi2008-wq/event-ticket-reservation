import { Router } from 'express';
import { authenticateUser, authorizeRoles } from '../middleware/auth.js';
import { toSafeUser } from '../services/authService.js';
import adminEventRoutes from './adminEventRoutes.js';
import adminBookingRoutes from './adminBookingRoutes.js';

const router = Router();
router.use(authenticateUser, authorizeRoles('admin'));

router.get('/', (req, res) => res.status(200).json({
  success: true,
  data: { user: toSafeUser(req.user) },
}));
router.use('/events', adminEventRoutes);
router.use('/bookings', adminBookingRoutes);

export default router;
