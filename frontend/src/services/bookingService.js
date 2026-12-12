import api from './api';
export const createReservation = (eventId, quantity) => api.post('/bookings', { eventId, quantity });
export const getUserBookings = () => api.get('/bookings/me');
export const cancelBooking = (bookingId) => api.patch(`/bookings/${bookingId}/cancel`);
export const getAllBookings = () => api.get('/bookings');
