import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  assertCancellationEligible,
  assertReservationEligible,
  calculateTotalAmount,
  generateBookingReference,
  isEventStarted,
} from '../utils/bookingValidation.js';

const bookingPopulation = {
  path: 'eventId',
  select: 'title category image venue city date time ticketPrice',
};

function assertObjectId(id, label = 'booking') {
  if (!mongoose.isObjectIdOrHexString(id)) throw new AppError(`Invalid ${label} ID`, 400);
}

function safeBooking(booking) {
  const result = {
    id: String(booking._id),
    bookingReference: booking.bookingReference,
    quantity: booking.quantity,
    totalAmount: booking.totalAmount,
    status: booking.status,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    cancelledAt: booking.cancelledAt,
    event: booking.eventId && booking.eventId.title !== undefined
      ? {
        id: String(booking.eventId._id),
        title: booking.eventId.title,
        category: booking.eventId.category,
        image: booking.eventId.image,
        venue: booking.eventId.venue,
        city: booking.eventId.city,
        date: booking.eventId.date,
        time: booking.eventId.time,
        ticketPrice: booking.eventId.ticketPrice,
      }
      : { id: String(booking.eventId) },
  };
  if (booking.userId && booking.userId.name !== undefined) {
    result.user = {
      id: String(booking.userId._id),
      name: booking.userId.name,
      email: booking.userId.email,
    };
  }
  return result;
}

export async function createBooking(userId, eventId, quantity) {
  assertObjectId(eventId, 'event');
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new AppError('quantity must be a positive integer', 400);
  }

  const session = await mongoose.startSession();
  let createdBookingId;
  try {
    await session.withTransaction(async () => {
      const now = new Date();
      const event = await Event.findOneAndUpdate(
        {
          _id: eventId,
          published: true,
          availableTickets: { $gte: quantity },
        },
        { $inc: { availableTickets: -quantity } },
        { returnDocument: 'after', session },
      );

      if (!event) {
        const existingEvent = await Event.findById(eventId).session(session);
        if (!existingEvent || !existingEvent.published) {
          throw new AppError('Event not found', 404);
        }
        assertReservationEligible(existingEvent, now);
        throw new AppError('Not enough tickets are available', 409);
      }
      assertReservationEligible(event, now);

      const booking = new Booking({
        userId,
        eventId: event._id,
        bookingReference: generateBookingReference(),
        quantity,
        totalAmount: calculateTotalAmount(event.ticketPrice, quantity),
        status: 'reserved',
      });
      await booking.save({ session });
      createdBookingId = booking._id;
    });
  } finally {
    await session.endSession();
  }

  const booking = await Booking.findById(createdBookingId).populate(bookingPopulation).lean();
  return safeBooking(booking);
}

export async function listUserBookings(userId, { page, limit }) {
  const filter = { userId };
  const [bookings, total] = await Promise.all([
    Booking.find(filter).populate(bookingPopulation).sort({ createdAt: -1, _id: 1 })
      .skip((page - 1) * limit).limit(limit).lean(),
    Booking.countDocuments(filter),
  ]);
  return {
    bookings: bookings.map(safeBooking),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getUserBooking(userId, bookingId) {
  assertObjectId(bookingId);
  const booking = await Booking.findOne({ _id: bookingId, userId })
    .populate(bookingPopulation).lean();
  if (!booking) throw new AppError('Booking not found', 404);
  return safeBooking(booking);
}

export async function cancelBooking(userId, bookingId) {
  assertObjectId(bookingId);
  const session = await mongoose.startSession();
  let cancelledBookingId;
  try {
    await session.withTransaction(async () => {
      const current = await Booking.findOne({ _id: bookingId, userId })
        .populate({ path: 'eventId', select: 'date time' })
        .session(session);
      if (!current) throw new AppError('Booking not found', 404);
      assertCancellationEligible(current);

      const now = new Date();
      const updatedBooking = await Booking.findOneAndUpdate(
        { _id: bookingId, userId, status: 'reserved' },
        { $set: { status: 'cancelled', cancelledAt: now } },
        { returnDocument: 'after', session },
      );
      if (!updatedBooking) throw new AppError('Booking has already been cancelled', 409);

      const restored = await Event.updateOne(
        {
          _id: current.eventId._id,
          $expr: { $lte: [{ $add: ['$availableTickets', current.quantity] }, '$totalTickets'] },
        },
        { $inc: { availableTickets: current.quantity } },
        { session },
      );
      if (restored.modifiedCount !== 1) {
        throw new AppError('Could not restore event ticket availability', 409);
      }
      cancelledBookingId = updatedBooking._id;
    });
  } finally {
    await session.endSession();
  }

  const booking = await Booking.findById(cancelledBookingId).populate(bookingPopulation).lean();
  return safeBooking(booking);
}

export async function listAdminBookings(query, { page, limit }) {
  const filter = {};
  if (query.status !== undefined) {
    if (!['reserved', 'cancelled'].includes(query.status)) {
      throw new AppError('status must be reserved or cancelled', 400);
    }
    filter.status = query.status;
  }
  if (query.eventId !== undefined) {
    assertObjectId(query.eventId, 'event');
    filter.eventId = query.eventId;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter).populate(bookingPopulation)
      .populate({ path: 'userId', select: 'name email' }).sort({ createdAt: -1, _id: 1 })
      .skip((page - 1) * limit).limit(limit).lean(),
    Booking.countDocuments(filter),
  ]);
  return {
    bookings: bookings.map(safeBooking),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getAdminBooking(bookingId) {
  assertObjectId(bookingId);
  const booking = await Booking.findById(bookingId).populate(bookingPopulation)
    .populate({ path: 'userId', select: 'name email' }).lean();
  if (!booking) throw new AppError('Booking not found', 404);
  return safeBooking(booking);
}
