import express from 'express';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken, requireAuth, type AuthedRequest } from '../auth.js';

export const authRoutes = express.Router();

authRoutes.post('/register', async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  const { email, password, name } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing)
    return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 12);

  // Generate username from email (everything before @)
  const baseUsername = email
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  let username = baseUsername;
  let suffix = 1;

  // Ensure username is unique
  while (await User.findOne({ username })) {
    username = `${baseUsername}${suffix}`;
    suffix++;
  }

  const user = await User.create({
    email,
    passwordHash,
    name: name || '',
    username,
  });
  const token = signToken(String(user._id));
  res.json({
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      hasCompletedTutorial: user.hasCompletedTutorial,
    },
  });
});

authRoutes.post('/login', async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  const { email, password } = parsed.data;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = signToken(String(user._id));
  res.json({
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      hasCompletedTutorial: user.hasCompletedTutorial,
    },
  });
});

authRoutes.get('/me', requireAuth, async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId).select(
    '-passwordHash -resetToken -resetTokenExpiry'
  );
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Auto-generate username for existing users who don't have one
  if (!user.username) {
    const baseUsername = user.email
      .split('@')[0]
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    let username = baseUsername;
    let suffix = 1;

    // Ensure username is unique
    while (await User.findOne({ username })) {
      username = `${baseUsername}${suffix}`;
      suffix++;
    }

    user.username = username;
    await user.save();
  }

  res.json({
    id: user._id,
    email: user.email,
    name: user.name,
    username: user.username,
    role: user.role,
    avatar: user.avatar,
    hasCompletedTutorial: user.hasCompletedTutorial,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
});

authRoutes.put('/profile', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const schema = z.object({
      name: z.string().optional(),
      username: z
        .string()
        .regex(/^[a-z0-9-]+$/)
        .min(3)
        .max(30)
        .optional(),
      avatar: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: parsed.error.message });

    const { name, username, avatar } = parsed.data;

    // Check if username is already taken by another user
    if (username !== undefined) {
      const existingUser = await User.findOne({ username });
      if (existingUser && existingUser._id.toString() !== req.userId) {
        return res.status(409).json({ error: 'Username already taken' });
      }
    }

    // Build update object
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (username !== undefined) updateData.username = username;
    if (avatar !== undefined) updateData.avatar = avatar;

    // Use findByIdAndUpdate to avoid timestamp validation issues
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updateData },
      { new: true, runValidators: false }
    ).select('-passwordHash -resetToken -resetTokenExpiry');

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      avatar: user.avatar,
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Profile update failed',
    });
  }
});

authRoutes.post('/forgot-password', async (req, res) => {
  try {
    const schema = z.object({ email: z.string().email() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: parsed.error.message });

    const { email } = parsed.data;

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    // Use findOneAndUpdate to avoid timestamp validation issues
    const user = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          resetToken,
          resetTokenExpiry,
        },
      },
      { new: true }
    );

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({
        message: 'If that email exists, a reset link has been sent',
      });
    }

    // Send password reset email
    try {
      const { sendPasswordResetEmail } = await import('../email.js');
      await sendPasswordResetEmail(email, resetToken);
    } catch (error) {
      console.error('Email send error:', error);
      // Don't reveal email send errors to prevent enumeration
    }

    res.json({ message: 'If that email exists, a reset link has been sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      error: 'An error occurred processing your request',
    });
  }
});

authRoutes.post('/reset-password', async (req, res) => {
  try {
    const schema = z.object({
      token: z.string(),
      newPassword: z.string().min(8),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: parsed.error.message });

    const { token, newPassword } = parsed.data;

    // Hash the new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Use findOneAndUpdate to avoid timestamp validation issues
    const user = await User.findOneAndUpdate(
      {
        resetToken: token,
        resetTokenExpiry: { $gt: new Date() },
      },
      {
        $set: {
          passwordHash,
          resetToken: null,
          resetTokenExpiry: null,
        },
      },
      { new: true }
    );

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({
      error: 'An error occurred resetting your password',
    });
  }
});

authRoutes.post(
  '/complete-tutorial',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.userId,
        { $set: { hasCompletedTutorial: true } },
        { new: true, runValidators: false }
      ).select('-passwordHash -resetToken -resetTokenExpiry');

      if (!user) return res.status(404).json({ error: 'User not found' });

      res.json({
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        hasCompletedTutorial: user.hasCompletedTutorial,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
    } catch (error) {
      console.error('Complete tutorial error:', error);
      return res.status(500).json({
        error: 'An error occurred completing the tutorial',
      });
    }
  }
);
