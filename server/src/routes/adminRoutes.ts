import express from 'express';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { requireAdmin, type AuthedRequest } from '../auth.js';

export const adminRoutes = express.Router();

// All routes require admin authentication
adminRoutes.use(requireAdmin);

// Get all users
adminRoutes.get('/users', async (_req: AuthedRequest, res) => {
  try {
    const users = await User.find()
      .select('-passwordHash -resetToken -resetTokenExpiry')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
adminRoutes.get('/users/:userId', async (req: AuthedRequest, res) => {
  try {
    const user = await User.findById(req.params.userId).select(
      '-passwordHash -resetToken -resetTokenExpiry'
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's project count
    const projectCount = await Project.countDocuments({ userId: user._id });

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        hasCompletedTutorial: user.hasCompletedTutorial,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        projectCount,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user role
adminRoutes.put('/users/:userId/role', async (req: AuthedRequest, res) => {
  const schema = z.object({
    role: z.enum(['user', 'admin']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent changing own role
    if (user._id.toString() === req.userId) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    user.role = parsed.data.role;
    await user.save();

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

adminRoutes.put('/users/:userId/password', async (req: AuthedRequest, res) => {
  const parsed = z
    .object({ newPassword: z.string().min(8) })
    .safeParse(req.body);

  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 8 characters' });
  }
  if (Buffer.byteLength(parsed.data.newPassword, 'utf8') > 72) {
    return res
      .status(400)
      .json({ error: 'Password must be at most 72 UTF-8 bytes' });
  }
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  try {
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    const user = await User.findByIdAndUpdate(req.params.userId, {
      $set: { passwordHash, resetToken: null, resetTokenExpiry: null },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Failed to update user password:', error);
    return res.status(500).json({ error: 'Failed to update password' });
  }
});

// Delete user
adminRoutes.delete('/users/:userId', async (req: AuthedRequest, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    // Delete user's projects
    await Project.deleteMany({ userId: user._id });

    // Delete user
    await User.findByIdAndDelete(req.params.userId);

    res.json({ message: 'User and their data deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get system stats
adminRoutes.get('/stats', async (_req: AuthedRequest, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalProjects = await Project.countDocuments();

    // Recent users (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    res.json({
      stats: {
        totalUsers,
        totalAdmins,
        totalProjects,
        recentUsers,
        averageProjectsPerUser:
          totalUsers > 0 ? (totalProjects / totalUsers).toFixed(2) : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Update user tutorial status
adminRoutes.put('/users/:userId/tutorial', async (req: AuthedRequest, res) => {
  const schema = z.object({
    hasCompletedTutorial: z.boolean(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { $set: { hasCompletedTutorial: parsed.data.hasCompletedTutorial } },
      { new: true, runValidators: false }
    ).select('-passwordHash -resetToken -resetTokenExpiry');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        hasCompletedTutorial: user.hasCompletedTutorial,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update tutorial status' });
  }
});

// Reset tutorial for all users
adminRoutes.post('/tutorial/reset-all', async (_req: AuthedRequest, res) => {
  try {
    const result = await User.updateMany(
      {},
      { $set: { hasCompletedTutorial: false } }
    );

    res.json({
      message: 'Tutorial reset for all users',
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset tutorial for all users' });
  }
});
