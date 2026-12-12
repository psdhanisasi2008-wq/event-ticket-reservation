import { AppError } from '../../src/middleware/errorHandler.js';
import {
  assertCancellationEligible,
  assertReservationEligible,
  calculateTotalAmount,
  generateBookingReference,
  isEventStarted,
  validateBookingInput,
} from '../../src/utils/bookingValidation.js';

const futureEvent = () => ({
  published: true,
  date: new Date(Date.now() + 2 * 86400000),
  time: '7:30 PM',
});

describe('booking utilities', () => {
  test('requires a valid event ID and a positive integer quantity', () => {
    expect(validateBookingInput({ eventId: '507f1f77bcf86cd799439011', quantity: 2 }))
      .toEqual({ eventId: '507f1f77bcf86cd799439011', quantity: 2 });
    for (const quantity of [0, -1, 1.5, '2', Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => validateBookingInput({ eventId: 'event-id', quantity })).toThrow(AppError);
    }
    expect(() => validateBookingInput({ eventId: 'event-id', quantity: 1, totalAmount: 1 })).toThrow(/Unsupported booking field/);
  });

  test('calculates amount from the ticket price and creates unique references', () => {
    expect(calculateTotalAmount(199.99, 3)).toBe(599.97);
    const references = new Set(Array.from({ length: 20 }, generateBookingReference));
    expect(references.size).toBe(20);
    expect([...references][0]).toMatch(/^EVT-[A-F0-9]{16}$/);
  });

  test('checks reservation and cancellation eligibility', () => {
    const event = futureEvent();
    expect(() => assertReservationEligible(event)).not.toThrow();
    expect(() => assertReservationEligible({ ...event, published: false })).toThrow(/Event not found/);
    expect(() => assertReservationEligible({ ...event, date: new Date(Date.now() - 86400000) }))
      .toThrow(/event has started/);
    expect(isEventStarted({ date: new Date(Date.now() - 86400000), time: '7:30 PM' })).toBe(true);

    expect(() => assertCancellationEligible({ status: 'reserved', eventId: event })).not.toThrow();
    expect(() => assertCancellationEligible({ status: 'cancelled', eventId: event })).toThrow(/already been cancelled/);
    expect(() => assertCancellationEligible({ status: 'reserved', eventId: null })).toThrow(/no longer exists/);
    expect(() => assertCancellationEligible({
      status: 'reserved',
      eventId: { date: new Date(Date.now() - 86400000), time: '7:30 PM' },
    })).toThrow(/after the event has started/);
  });
});
