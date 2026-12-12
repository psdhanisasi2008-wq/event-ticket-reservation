import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Event from '../../src/models/Event.js';
import Booking from '../../src/models/Booking.js';
import { signAccessToken } from '../../src/utils/tokens.js';

let replicaSet;
let passwordHash;
let user;
let admin;
let userToken;
let adminToken;

function futureDate(days = 5) {
  const date = new Date(Date.now() + days * 86400000);
  date.setUTCHours(20, 0, 0, 0);
  return date;
}

function eventInput(overrides = {}) {
  return {
    title: 'Future Music Festival',
    description: 'A detailed live music experience with several performers.',
    category: 'Music',
    venue: 'City Arena',
    city: 'Mumbai',
    date: futureDate(),
    time: '20:00',
    ticketPrice: 199.99,
    totalTickets: 10,
    availableTickets: 10,
    published: true,
    ...overrides,
  };
}

async function createEvent(overrides = {}) {
  return Event.create(eventInput(overrides));
}

beforeAll(async () => {
  replicaSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
    binary: { version: '7.0.14' },
  });
  await mongoose.connect(replicaSet.getUri(), { dbName: 'event_ticket_test' });
  await Promise.all([User.init(), Event.init(), Booking.init()]);
  passwordHash = await bcrypt.hash('StrongPass123', 4);
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Booking.deleteMany({}),
  ]);
  [user, admin] = await User.create([
    { name: 'Test User', email: 'user@example.com', password: passwordHash, role: 'user' },
    { name: 'Test Admin', email: 'admin@example.com', password: passwordHash, role: 'admin' },
  ]);
  userToken = signAccessToken(user);
  adminToken = signAccessToken(admin);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replicaSet) await replicaSet.stop();
});

describe('health API', () => {
  test('reports database connectivity', async () => {
    const response = await request(app).get('/api/health').expect(200);

    expect(response.body).toMatchObject({
      success: true,
      data: {
        apiStatus: 'ok',
        databaseStatus: 'connected',
      },
    });
  });
});

describe('authentication API', () => {
  test('registers safely, normalizes email, and rejects duplicate addresses', async () => {
    const body = { name: 'New User', email: ' NewUser@Example.com ', password: 'StrongPass123', role: 'admin' };
    const registered = await request(app).post('/api/auth/register').send(body).expect(201);
    expect(registered.body.user).toMatchObject({
      name: 'New User',
      email: 'newuser@example.com',
      role: 'user',
    });
    expect(registered.body.user.password).toBeUndefined();
    expect(registered.body.token).toEqual(expect.any(String));

    const stored = await User.findOne({ email: body.email.trim().toLowerCase() }).select('+password');
    expect(stored.role).toBe('user');
    expect(stored.password).not.toBe(body.password);
    await expect(bcrypt.compare(body.password, stored.password)).resolves.toBe(true);

    await request(app).post('/api/auth/register').send(body).expect(409);
  });

  test('logs in with valid credentials and rejects an incorrect password', async () => {
    const success = await request(app).post('/api/auth/login')
      .send({ email: ' USER@example.com ', password: 'StrongPass123' }).expect(200);
    expect(success.body.user.password).toBeUndefined();
    expect(success.body.token).toEqual(expect.any(String));

    await request(app).post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'WrongPass123' }).expect(401);
  });

  test('returns the authenticated profile and rejects unauthenticated access', async () => {
    const profile = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`).expect(200);
    expect(profile.body.data.user).toMatchObject({ id: String(user._id), role: 'user' });
    expect(profile.body.data.user.password).toBeUndefined();

    await request(app).get('/api/auth/me').expect(401);
    await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalid').expect(401);
  });
});

describe('event API', () => {
  test('lists published events with search, category, pagination, and sorting', async () => {
    await createEvent({ title: 'Blue Jazz Evening', category: 'Music', date: futureDate(1) });
    await createEvent({ title: 'Blue Design Forum', category: 'Conference', date: futureDate(2) });
    await createEvent({ title: 'Purple Music Night', category: 'Music', date: futureDate(3) });
    await createEvent({ title: 'Blue Hidden Concert', category: 'Music', published: false });

    const filtered = await request(app).get('/api/events')
      .query({ search: 'blue', category: 'Music', page: 1, limit: 1, sort: 'date', order: 'asc' })
      .expect(200);
    expect(filtered.body.data.events).toHaveLength(1);
    expect(filtered.body.data.events[0].title).toBe('Blue Jazz Evening');
    expect(filtered.body.data.events[0].published).toBeUndefined();
    expect(filtered.body.data.pagination).toMatchObject({ page: 1, limit: 1, total: 1, pages: 1 });

    const sorted = await request(app).get('/api/events').query({ limit: 2, sort: 'date', order: 'desc' }).expect(200);
    expect(sorted.body.data.events).toHaveLength(2);
    expect(sorted.body.data.pagination.total).toBe(3);
    expect(new Date(sorted.body.data.events[0].date).getTime())
      .toBeGreaterThan(new Date(sorted.body.data.events[1].date).getTime());
  });

  test('returns published event details but conceals unpublished and invalid IDs', async () => {
    const published = await createEvent();
    const hidden = await createEvent({ published: false });

    const details = await request(app).get(`/api/events/${published.id}`).expect(200);
    expect(details.body.data.event.title).toBe(published.title);
    await request(app).get(`/api/events/${hidden.id}`).expect(404);
    await request(app).get('/api/events/not-an-id').expect(400);
  });

  test('allows admin event CRUD and blocks normal users', async () => {
    const created = await request(app).post('/api/admin/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...eventInput(),
        date: eventInput().date.toISOString(),
        published: false,
      }).expect(201);
    const id = created.body.data.event.id;
    expect(created.body.data.event.published).toBe(false);
    await request(app).get('/api/events').expect(200).expect((res) => expect(res.body.data.events).toHaveLength(0));

    await request(app).put(`/api/admin/events/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Updated Festival' }).expect(200);
    expect((await request(app).get(`/api/admin/events/${id}`).set('Authorization', `Bearer ${adminToken}`)).body.data.event.title)
      .toBe('Updated Festival');
    await request(app).delete(`/api/admin/events/${id}`).set('Authorization', `Bearer ${adminToken}`).expect(200);

    await request(app).post('/api/admin/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(eventInput()).expect(403);
    await request(app).post('/api/admin/events').send(eventInput()).expect(401);
    await request(app).post('/api/admin/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...eventInput(), role: 'admin' }).expect(400);
  });
});

describe('reservation API', () => {
  test('reserves tickets at server-calculated price and protects booking ownership', async () => {
    const event = await createEvent({ totalTickets: 8, availableTickets: 8 });
    const response = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(event._id), quantity: 2 }).expect(201);
    const booking = response.body.data.booking;
    expect(booking).toMatchObject({
      quantity: 2,
      totalAmount: 399.98,
      status: 'reserved',
    });
    expect(booking.bookingReference).toMatch(/^EVT-[A-F0-9]{16}$/);
    expect(booking.userId).toBeUndefined();
    expect((await Event.findById(event._id)).availableTickets).toBe(6);

    const history = await request(app).get('/api/bookings/my')
      .set('Authorization', `Bearer ${userToken}`).expect(200);
    expect(history.body.data.bookings).toHaveLength(1);
    await request(app).get(`/api/bookings/${booking.id}`)
      .set('Authorization', `Bearer ${userToken}`).expect(200);

    const otherUser = await User.create({
      name: 'Another User', email: 'other@example.com', password: passwordHash, role: 'user',
    });
    await request(app).get(`/api/bookings/${booking.id}`)
      .set('Authorization', `Bearer ${signAccessToken(otherUser)}`).expect(404);
  });

  test('rejects invalid IDs, quantities, unpublished and started events, and insufficient stock', async () => {
    const event = await createEvent({ totalTickets: 1, availableTickets: 1 });
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: 'invalid', quantity: 1 }).expect(400);
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(event._id), quantity: 1.5 }).expect(400);
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(event._id), quantity: 2 }).expect(409);

    const hidden = await createEvent({ published: false });
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(hidden._id), quantity: 1 }).expect(404);

    const past = eventInput({ date: new Date(Date.now() - 86400000), time: '20:00' });
    const inserted = await Event.collection.insertOne(past);
    await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(inserted.insertedId), quantity: 1 }).expect(409);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('concurrent reservations never exceed inventory and create no failed bookings', async () => {
    const event = await createEvent({ totalTickets: 5, availableTickets: 5 });
    const attempts = await Promise.all(Array.from({ length: 8 }, () => request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(event._id), quantity: 1 })));

    expect(attempts.filter((res) => res.status === 201)).toHaveLength(5);
    expect(attempts.filter((res) => res.status === 409)).toHaveLength(3);
    expect(await Booking.countDocuments({ eventId: event._id })).toBe(5);
    expect((await Event.findById(event._id)).availableTickets).toBe(0);
  });

  test('concurrent cancellation restores inventory exactly once', async () => {
    const event = await createEvent({ totalTickets: 5, availableTickets: 5 });
    const reserved = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(event._id), quantity: 3 }).expect(201);
    const id = reserved.body.data.booking.id;

    const outcomes = await Promise.all([
      request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', `Bearer ${userToken}`),
      request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', `Bearer ${userToken}`),
    ]);
    expect(outcomes.map((res) => res.status).sort()).toEqual([200, 409]);
    expect((await Event.findById(event._id)).availableTickets).toBe(5);
    const booking = await Booking.findById(id);
    expect(booking.status).toBe('cancelled');
    expect(booking.cancelledAt).toBeInstanceOf(Date);
  });

  test('admin can list and inspect bookings, but users cannot access admin booking APIs', async () => {
    const event = await createEvent();
    const reserved = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ eventId: String(event._id), quantity: 1 }).expect(201);
    const id = reserved.body.data.booking.id;

    const listing = await request(app).get('/api/admin/bookings')
      .set('Authorization', `Bearer ${adminToken}`)
      .query({ status: 'reserved', eventId: String(event._id) }).expect(200);
    expect(listing.body.data.bookings).toHaveLength(1);
    expect(listing.body.data.bookings[0].user.email).toBe(user.email);
    await request(app).get(`/api/admin/bookings/${id}`)
      .set('Authorization', `Bearer ${adminToken}`).expect(200);

    await request(app).get('/api/admin/bookings')
      .set('Authorization', `Bearer ${userToken}`).expect(403);
    await request(app).get('/api/admin/bookings').expect(401);
  });
});

describe('health degradation', () => {
  test('returns an unavailable status when MongoDB is disconnected', async () => {
    await mongoose.disconnect();

    const response = await request(app).get('/api/health').expect(503);

    expect(response.body).toMatchObject({
      success: false,
      data: {
        apiStatus: 'ok',
        databaseStatus: 'disconnected',
      },
    });
  });
});
