import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, immutable: true },
  bookingReference: { type: String, required: true, unique: true, uppercase: true, trim: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  totalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['reserved', 'cancelled'], default: 'reserved' },
  cancelledAt: { type: Date, default: null },
}, { timestamps: true });

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ eventId: 1, status: 1 });
bookingSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Booking', bookingSchema);
