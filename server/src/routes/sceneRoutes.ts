import express from 'express';
import { z } from 'zod';
import { Scene } from '../models/Scene.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { requireAuth, type AuthedRequest } from '../auth.js';

export const sceneRoutes = express.Router();

// Public route - must come before requireAuth middleware
sceneRoutes.get(
  '/public/:username/:projectSlug/:sceneSlug',
  async (req, res) => {
    const { username, projectSlug, sceneSlug } = req.params;

    // Find user by username
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Find project by slug and userId
    const project = await Project.findOne({
      userId: user._id,
      slug: projectSlug,
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    // Find scene by slug, projectId, and isPublic=true
    const scene = await Scene.findOne({
      projectId: project._id,
      slug: sceneSlug,
      isPublic: true,
    });
    if (!scene)
      return res.status(404).json({ error: 'Scene not found or not public' });

    res.json({
      scene: {
        title: scene.title,
        text: scene.text,
        tags: scene.tags,
      },
      project: {
        title: project.title,
      },
      author: {
        name: user.name,
        username: user.username,
      },
    });
  }
);

sceneRoutes.use(requireAuth);

sceneRoutes.get('/project/:projectId', async (req: AuthedRequest, res) => {
  if (!req.params.projectId || req.params.projectId === 'undefined') {
    return res.status(400).json({ error: 'Invalid project ID' });
  }
  const scenes = await Scene.find({
    userId: req.userId,
    projectId: req.params.projectId,
  }).sort({ createdAt: 1 });
  res.json(scenes);
});

sceneRoutes.get('/:id', async (req: AuthedRequest, res) => {
  const scene = await Scene.findOne({
    _id: req.params.id,
    userId: req.userId,
  });
  if (!scene) return res.status(404).json({ error: 'Scene not found' });
  res.json(scene);
});

sceneRoutes.post('/project/:projectId', async (req: AuthedRequest, res) => {
  const schema = z.object({ title: z.string().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  const scene = await Scene.create({
    userId: req.userId,
    projectId: req.params.projectId,
    title: parsed.data.title || '',
    text: '',
    tags: { characters: [], locations: [], tones: [] },
  });

  await Project.updateOne(
    { _id: req.params.projectId, userId: req.userId },
    { $push: { sceneOrder: scene._id } }
  );

  res.json(scene);
});

sceneRoutes.patch('/:id', async (req: AuthedRequest, res) => {
  const schema = z.object({
    title: z.string().optional(),
    text: z.string().optional(),
    isPublic: z.boolean().optional(),
    tags: z
      .object({
        characters: z.array(z.string()).optional(),
        locations: z.array(z.string()).optional(),
        tones: z.array(z.string()).optional(),
      })
      .optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  // Generate slug from title if title is provided
  const updateData: any = parsed.data;
  if (parsed.data.title !== undefined) {
    let slug = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    // Default to 'untitled' if slug is empty
    if (!slug) slug = 'untitled';
    
    updateData.slug = slug;
  }

  const updated = await Scene.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: updateData },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

sceneRoutes.delete('/:id', async (req: AuthedRequest, res) => {
  const scene = await Scene.findOne({ _id: req.params.id, userId: req.userId });
  if (!scene) return res.status(404).json({ error: 'Not found' });

  // Remove from project's sceneOrder
  await Project.updateOne(
    { _id: scene.projectId, userId: req.userId },
    { $pull: { sceneOrder: req.params.id } }
  );

  await Scene.findByIdAndDelete(req.params.id);
  res.json({ message: 'Scene deleted' });
});
