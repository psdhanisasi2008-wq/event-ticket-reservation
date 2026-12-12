import { validateEventInput } from '../../src/utils/eventValidation.js';

const validEvent = () => ({
  title: 'Future Music Festival',
  description: 'A detailed live music experience with several performers.',
  category: 'Music',
  venue: 'City Arena',
  city: 'Mumbai',
  date: new Date(Date.now() + 10 * 86400000).toISOString(),
  time: '7:30 PM',
  ticketPrice: 799,
  totalTickets: 250,
});

describe('event validation', () => {
  test('accepts valid event input and trims text fields', () => {
    const value = validateEventInput({ ...validEvent(), title: ' Future Music Festival ' });
    expect(value.title).toBe('Future Music Festival');
    expect(value.published).toBeUndefined();
  });

  test.each([
    [{ ticketPrice: -1 }, /ticketPrice cannot be negative/],
    [{ totalTickets: 2.5 }, /totalTickets must be a non-negative integer/],
    [{ availableTickets: 251 }, /availableTickets cannot exceed totalTickets/],
    [{ date: 'not-a-date' }, /date must be a valid ISO date/],
    [{ role: 'admin' }, /Unsupported or protected field/],
  ])('rejects invalid event input %#', (overrides, message) => {
    expect(() => validateEventInput({ ...validEvent(), ...overrides })).toThrow(message);
  });
});
