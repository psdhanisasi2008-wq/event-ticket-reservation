import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  cancelBooking,
  createBooking,
  getUserBooking,
  listUserBookings,
} from '../services/bookingService.js';
import { validateBookingInput } from '../utils/bookingValidation.js';

function getPagination(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 12 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1) throw new AppError('page must be a positive integer', 400);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError('limit must be an integer between 1 and 100', 400);
  }
  return { page, limit };
}

export const createBookingController = asyncHandler(async (req, res) => {
  const { eventId, quantity } = validateBookingInput(req.body);
  const booking = await createBooking(req.user._id, eventId, quantity);
  res.status(201).json({ success: true, data: { booking } });
});

export const listMyBookingsController = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const result = await listUserBookings(req.user._id, pagination);
  res.status(200).json({ success: true, data: result });
});

export const getMyBookingController = asyncHandler(async (req, res) => {
  const booking = await getUserBooking(req.user._id, req.params.id);
  res.status(200).json({ success: true, data: { booking } });
});

export const cancelBookingController = asyncHandler(async (req, res) => {
  const booking = await cancelBooking(req.user._id, req.params.id);
  res.status(200).json({ success: true, data: { booking } });
});
