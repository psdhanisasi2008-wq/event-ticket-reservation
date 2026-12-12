import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
  category: {
    type: String,
    required: true,
    enum: ['Music', 'Conference', 'Food', 'Sports', 'Comedy', 'Arts'],
  },
  image: { type: String, trim: true, maxlength: 2048, default: '' },
  venue: { type: String, required: true, trim: true, maxlength: 200 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  date: { type: Date, required: true },
  time: { type: String, required: true, trim: true, maxlength: 40 },
  ticketPrice: { type: Number, required: true, min: 0 },
  totalTickets: { type: Number, required: true, min: 0, validate: Number.isInteger },
  availableTickets: { type: Number, required: true, min: 0, validate: Number.isInteger },
  published: { type: Boolean, default: true, required: true },
}, { timestamps: true });

eventSchema.pre('validate', function validateAvailability() {
  if (this.totalTickets !== undefined && this.availableTickets > this.totalTickets) {
    this.invalidate('availableTickets', 'Available tickets cannot exceed total tickets');
  }
  if (this.isModified('date') && this.date && this.date.getTime() <= Date.now()) {
    this.invalidate('date', 'Event date must be in the future');
  }
});

eventSchema.index({ date: 1, category: 1 });
eventSchema.index({ published: 1, date: 1 });
eventSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Event', eventSchema);
