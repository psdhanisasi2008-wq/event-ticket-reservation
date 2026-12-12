import { Router } from 'express';
import {
  getAdminBookingController,
  listAdminBookingsController,
} from '../controllers/adminBookingController.js';

const router = Router();

router.get('/', listAdminBookingsController);
router.get('/:id', getAdminBookingController);

export default router;
