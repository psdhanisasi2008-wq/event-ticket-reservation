import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
    match: [/^\S+@\S+\.\S+$/, 'A valid email address is required'],
  },
  password: { type: String, required: true, minlength: 60, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

userSchema.index({ role: 1 });

export default mongoose.model('User', userSchema);
