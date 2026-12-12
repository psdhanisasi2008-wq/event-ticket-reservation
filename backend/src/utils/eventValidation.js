import { AppError } from '../middleware/errorHandler.js';

const allowedFields = new Set([
  'title',
  'description',
  'category',
  'image',
  'venue',
  'city',
  'date',
  'time',
  'ticketPrice',
  'totalTickets',
  'availableTickets',
  'published',
]);

const requiredFields = [
  'title',
  'description',
  'category',
  'venue',
  'city',
  'date',
  'time',
  'ticketPrice',
  'totalTickets',
];

const stringLimits = {
  title: [3, 150],
  description: [10, 5000],
  category: [1, 40],
  venue: [1, 200],
  city: [1, 100],
  time: [1, 40],
};

function isValidEventTime(time) {
  return /^(?:(?:[01]?\d|2[0-3]):[0-5]\d|(?:0?[1-9]|1[0-2]):[0-5]\d\s?(?:AM|PM))$/i.test(time);
}

function parseDate(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseNumber(value, field) {
  if (typeof value !== 'number' && !(typeof value === 'string' && value.trim() !== '')) {
    throw new AppError(`${field} must be a valid number`, 400);
  }
  const number = Number(value);
  if (!Number.isFinite(number)) throw new AppError(`${field} must be a valid number`, 400);
  return number;
}

export function validateEventInput(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError('A JSON object is required', 400);
  }

  const unknownFields = Object.keys(input).filter((field) => !allowedFields.has(field));
  if (unknownFields.length) {
    throw new AppError(`Unsupported or protected field: ${unknownFields[0]}`, 400);
  }
  if (!partial) {
    const missingFields = requiredFields.filter((field) => input[field] === undefined || input[field] === '');
    if (missingFields.length) {
      throw new AppError(`Required fields are missing: ${missingFields.join(', ')}`, 400);
    }
  }

  const value = {};
  for (const [field, limits] of Object.entries(stringLimits)) {
    if (input[field] === undefined) continue;
    if (typeof input[field] !== 'string') throw new AppError(`${field} must be a string`, 400);
    const clean = input[field].trim();
    if (clean.length < limits[0] || clean.length > limits[1]) {
      throw new AppError(`${field} must be between ${limits[0]} and ${limits[1]} characters`, 400);
    }
    if (field === 'category' && !['Music', 'Conference', 'Food', 'Sports', 'Comedy', 'Arts'].includes(clean)) {
      throw new AppError('category is not supported', 400);
    }
    if (field === 'time' && !isValidEventTime(clean)) {
      throw new AppError('time must use HH:mm or h:mm AM/PM format', 400);
    }
    value[field] = clean;
  }

  if (input.image !== undefined) {
    if (typeof input.image !== 'string') throw new AppError('image must be a string URL', 400);
    const image = input.image.trim();
    if (image.length > 2048) throw new AppError('image URL cannot exceed 2048 characters', 400);
    if (image) {
      let parsed;
      try {
        parsed = new URL(image);
      } catch {
        throw new AppError('image must be a valid HTTP or HTTPS URL', 400);
      }
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new AppError('image must be a valid HTTP or HTTPS URL', 400);
      }
    }
    value.image = image;
  }

  if (input.date !== undefined) {
    const date = parseDate(input.date);
    if (!date) throw new AppError('date must be a valid ISO date or datetime', 400);
    if (date.getTime() <= Date.now()) throw new AppError('date must be in the future', 400);
    value.date = date;
  }

  for (const field of ['ticketPrice', 'totalTickets', 'availableTickets']) {
    if (input[field] === undefined) continue;
    value[field] = parseNumber(input[field], field);
  }
  if (value.ticketPrice !== undefined && value.ticketPrice < 0) {
    throw new AppError('ticketPrice cannot be negative', 400);
  }
  for (const field of ['totalTickets', 'availableTickets']) {
    if (value[field] !== undefined && (!Number.isInteger(value[field]) || value[field] < 0)) {
      throw new AppError(`${field} must be a non-negative integer`, 400);
    }
  }
  if (input.published !== undefined) {
    if (typeof input.published !== 'boolean') throw new AppError('published must be a boolean', 400);
    value.published = input.published;
  }

  const total = value.totalTickets;
  const available = value.availableTickets;
  if (total !== undefined && available !== undefined && available > total) {
    throw new AppError('availableTickets cannot exceed totalTickets', 400);
  }
  return value;
}

export function validatePaginationQuery(query) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 12 : Number(query.limit);
  if (!Number.isInteger(page) || page < 1) throw new AppError('page must be a positive integer', 400);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new AppError('limit must be an integer between 1 and 100', 400);
  }
  return { page, limit };
}

export function validateDateFilter(query) {
  const filter = {};
  const from = query.dateFrom ?? query.date;
  const to = query.dateTo ?? query.date;
  if (from !== undefined) {
    const date = parseDate(String(from));
    if (!date) throw new AppError('dateFrom/date must be a valid date', 400);
    date.setUTCHours(0, 0, 0, 0);
    filter.$gte = date;
  }
  if (to !== undefined) {
    const date = parseDate(String(to));
    if (!date) throw new AppError('dateTo/date must be a valid date', 400);
    date.setUTCHours(23, 59, 59, 999);
    filter.$lte = date;
  }
  if (filter.$gte && filter.$lte && filter.$gte > filter.$lte) {
    throw new AppError('dateFrom cannot be after dateTo', 400);
  }
  return Object.keys(filter).length ? filter : null;
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
