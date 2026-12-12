import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  cancelBookingController,
  createBookingController,
  getMyBookingController,
  listMyBookingsController,
} from '../controllers/bookingController.js';

const router = Router();

router.use(authenticateUser);
router.post('/', createBookingController);
router.get('/my', listMyBookingsController);
router.get('/:id', getMyBookingController);
router.post('/:id/cancel', cancelBookingController);

export default router;
