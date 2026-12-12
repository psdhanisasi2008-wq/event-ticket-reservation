import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  validateEventInput,
  validatePaginationQuery,
} from '../utils/eventValidation.js';
import {
  listPublicEvents,
  getPublicEvent,
  listAdminEvents,
  getAdminEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../services/eventService.js';

export const listEvents = asyncHandler(async (req, res) => {
  const pagination = validatePaginationQuery(req.query);
  const result = await listPublicEvents({ ...req.query, ...pagination });
  res.status(200).json({ success: true, data: result });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await getPublicEvent(req.params.id);
  res.status(200).json({ success: true, data: { event } });
});

export const listAdminEventsController = asyncHandler(async (req, res) => {
  const pagination = validatePaginationQuery(req.query);
  const result = await listAdminEvents(pagination);
  res.status(200).json({ success: true, data: result });
});

export const getAdminEventController = asyncHandler(async (req, res) => {
  const event = await getAdminEvent(req.params.id);
  res.status(200).json({ success: true, data: { event } });
});

export const createEventController = asyncHandler(async (req, res) => {
  const event = await createEvent(validateEventInput(req.body));
  res.status(201).json({ success: true, data: { event } });
});

export const updateEventController = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)
    || Object.keys(req.body).length === 0) {
    throw new AppError('A non-empty JSON object is required', 400);
  }
  const changes = validateEventInput(req.body, { partial: true });
  const event = await updateEvent(req.params.id, changes);
  res.status(200).json({ success: true, data: { event } });
});

export const deleteEventController = asyncHandler(async (req, res) => {
  await deleteEvent(req.params.id);
  res.status(200).json({ success: true, data: { message: 'Event deleted successfully' } });
});
