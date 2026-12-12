import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import { getAdminBooking, listAdminBookings } from '../services/bookingService.js';

function getPagination(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 12 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1) throw new AppError('page must be a positive integer', 400);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError('limit must be an integer between 1 and 100', 400);
  }
  return { page, limit };
}

export const listAdminBookingsController = asyncHandler(async (req, res) => {
  const result = await listAdminBookings(req.query, getPagination(req.query));
  res.status(200).json({ success: true, data: result });
});

export const getAdminBookingController = asyncHandler(async (req, res) => {
  const booking = await getAdminBooking(req.params.id);
  res.status(200).json({ success: true, data: { booking } });
});
