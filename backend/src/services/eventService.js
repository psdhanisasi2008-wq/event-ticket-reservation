import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import { AppError } from '../middleware/errorHandler.js';
import { escapeRegex, validateDateFilter } from '../utils/eventValidation.js';

const publicFields = 'title description category image venue city date time ticketPrice totalTickets availableTickets published createdAt updatedAt';

function assertObjectId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new AppError('Invalid event ID', 400);
}

function toEventResponse(event) {
  return {
    id: String(event._id),
    title: event.title,
    description: event.description,
    category: event.category,
    image: event.image,
    venue: event.venue,
    city: event.city,
    date: event.date,
    time: event.time,
    ticketPrice: event.ticketPrice,
    totalTickets: event.totalTickets,
    availableTickets: event.availableTickets,
    published: event.published,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

function toPublicEventResponse(event) {
  const publicEvent = toEventResponse(event);
  delete publicEvent.published;
  return publicEvent;
}

export async function listPublicEvents(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 12);
  const dateFilter = validateDateFilter(query);
  const filter = { published: true };

  if (query.category !== undefined) {
    const category = String(query.category).trim();
    if (!['Music', 'Conference', 'Food', 'Sports', 'Comedy', 'Arts'].includes(category)) {
      throw new AppError('category is not supported', 400);
    }
    filter.category = category;
  }
  const search = query.search ?? query.q;
  if (search !== undefined) {
    if (typeof search !== 'string' || search.trim().length > 100) {
      throw new AppError('search must be a string of 100 characters or fewer', 400);
    }
    const term = search.trim();
    if (term) {
      const regex = new RegExp(escapeRegex(term), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }
  }
  if (dateFilter) filter.date = dateFilter;

  const sortField = query.sort ?? 'date';
  if (!['date', 'createdAt'].includes(sortField)) {
    throw new AppError('sort must be date or createdAt', 400);
  }
  const order = query.order ?? 'asc';
  if (!['asc', 'desc'].includes(String(order).toLowerCase())) {
    throw new AppError('order must be asc or desc', 400);
  }

  const direction = String(order).toLowerCase() === 'asc' ? 1 : -1;
  const sort = { [sortField]: direction, _id: 1 };
  const [events, total] = await Promise.all([
    Event.find(filter).select(publicFields).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Event.countDocuments(filter),
  ]);
  return {
    events: events.map(toPublicEventResponse),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getPublicEvent(id) {
  assertObjectId(id);
  const event = await Event.findOne({ _id: id, published: true }).select(publicFields).lean();
  if (!event) throw new AppError('Event not found', 404);
  return toPublicEventResponse(event);
}

export async function listAdminEvents(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 12);
  const [events, total] = await Promise.all([
    Event.find().select(publicFields).sort({ createdAt: -1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Event.countDocuments(),
  ]);
  return {
    events: events.map(toEventResponse),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function getAdminEvent(id) {
  assertObjectId(id);
  const event = await Event.findById(id).select(publicFields).lean();
  if (!event) throw new AppError('Event not found', 404);
  return toEventResponse(event);
}

export async function createEvent(input) {
  const availableTickets = input.availableTickets ?? input.totalTickets;
  if (availableTickets > input.totalTickets) {
    throw new AppError('availableTickets cannot exceed totalTickets', 400);
  }
  const event = await Event.create({ ...input, availableTickets });
  return toEventResponse(event);
}

export async function updateEvent(id, changes) {
  assertObjectId(id);
  const event = await Event.findById(id);
  if (!event) throw new AppError('Event not found', 404);

  const capacityChanged = changes.totalTickets !== undefined || changes.availableTickets !== undefined;
  if (capacityChanged) {
    const newTotal = changes.totalTickets ?? event.totalTickets;
    const soldTickets = event.totalTickets - event.availableTickets;
    if (newTotal < soldTickets) {
      throw new AppError('totalTickets cannot be less than the number of tickets already reserved', 409);
    }
    const maximumAvailable = newTotal - soldTickets;
    if (changes.availableTickets !== undefined && changes.availableTickets > maximumAvailable) {
      throw new AppError('availableTickets cannot exceed capacity after existing reservations', 400);
    }
    changes.totalTickets = newTotal;
    changes.availableTickets = changes.availableTickets ?? maximumAvailable;

    const updated = await Event.findOneAndUpdate(
      {
        _id: id,
        totalTickets: event.totalTickets,
        availableTickets: event.availableTickets,
      },
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    );
    if (!updated) {
      throw new AppError('Event inventory changed during this update; reload and try again', 409);
    }
    return toEventResponse(updated);
  }

  Object.assign(event, changes);
  await event.save();
  return toEventResponse(event);
}

export async function deleteEvent(id) {
  assertObjectId(id);
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const event = await Event.findById(id).session(session);
      if (!event) throw new AppError('Event not found', 404);

      const hasBookings = await Booking.exists({ eventId: event._id }).session(session);
      if (hasBookings) {
        throw new AppError('Events with bookings cannot be deleted; unpublish the event instead', 409);
      }

      await Event.deleteOne({ _id: event._id }, { session });
    });
  } finally {
    await session.endSession();
  }
}
