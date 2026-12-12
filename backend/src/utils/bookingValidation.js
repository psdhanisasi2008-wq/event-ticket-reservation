import crypto from 'node:crypto';
import { AppError } from '../middleware/errorHandler.js';

export function validateBookingInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('A JSON object is required', 400);
  }
  const allowedFields = new Set(['eventId', 'quantity']);
  const unsupportedField = Object.keys(body).find((field) => !allowedFields.has(field));
  if (unsupportedField) throw new AppError(`Unsupported booking field: ${unsupportedField}`, 400);
  if (typeof body.eventId !== 'string' || typeof body.quantity !== 'number'
    || !Number.isSafeInteger(body.quantity) || body.quantity < 1) {
    throw new AppError('eventId and a positive integer quantity are required', 400);
  }
  return { eventId: body.eventId, quantity: body.quantity };
}

export function generateBookingReference() {
  return `EVT-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

export function calculateTotalAmount(ticketPrice, quantity) {
  const amount = Math.round(ticketPrice * quantity * 100) / 100;
  if (!Number.isFinite(amount)) throw new AppError('Reservation total is outside the supported range', 400);
  return amount;
}

export function isEventStarted(event, now = new Date()) {
  const start = new Date(event.date);
  const time = String(event.time || '').trim();
  const match = time.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) throw new AppError('Event has an invalid start time', 500);
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (minutes > 59 || hours > 23) throw new AppError('Event has an invalid start time', 500);
  if (match[3]) {
    if (hours < 1 || hours > 12) throw new AppError('Event has an invalid start time', 500);
    hours = (hours % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  }
  start.setUTCHours(hours, minutes, 0, 0);
  return start.getTime() <= now.getTime();
}

export function assertReservationEligible(event, now = new Date()) {
  if (!event?.published) throw new AppError('Event not found', 404);
  if (isEventStarted(event, now)) {
    throw new AppError('Tickets cannot be reserved after the event has started', 409);
  }
}

export function assertCancellationEligible(booking, now = new Date()) {
  if (booking.status !== 'reserved') throw new AppError('Booking has already been cancelled', 409);
  if (!booking.eventId) throw new AppError('The event for this booking no longer exists', 409);
  if (isEventStarted(booking.eventId, now)) {
    throw new AppError('Bookings cannot be cancelled after the event has started', 409);
  }
}
