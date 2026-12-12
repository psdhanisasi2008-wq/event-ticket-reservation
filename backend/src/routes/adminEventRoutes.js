import { Router } from 'express';
import {
  createEventController,
  deleteEventController,
  getAdminEventController,
  listAdminEventsController,
  updateEventController,
} from '../controllers/eventController.js';

const router = Router();

router.route('/')
  .get(listAdminEventsController)
  .post(createEventController);
router.route('/:id')
  .get(getAdminEventController)
  .put(updateEventController)
  .delete(deleteEventController);

export default router;
