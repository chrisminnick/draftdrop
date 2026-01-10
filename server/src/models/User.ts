import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: '' },
    username: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatar: { type: String, default: '👤' },
    resetToken: { type: String, default: null },
    resetTokenExpiry: { type: Date, default: null },
    hasCompletedTutorial: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', UserSchema);
