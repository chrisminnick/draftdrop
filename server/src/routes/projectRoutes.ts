import express from 'express';
import { z } from 'zod';
import { Project } from '../models/Project.js';
import { Scene } from '../models/Scene.js';
import { requireAuth, type AuthedRequest } from '../auth.js';

export const projectRoutes = express.Router();
projectRoutes.use(requireAuth);

projectRoutes.get('/', async (req: AuthedRequest, res) => {
  const projects = await Project.find({ userId: req.userId }).sort({
    updatedAt: -1,
  });
  res.json(projects);
});

projectRoutes.post('/', async (req: AuthedRequest, res) => {
  const schema = z.object({
    title: z.string().optional(),
    genre: z.string().optional(),
    cast: z.array(z.object({ id: z.string(), name: z.string() })).default([]),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.message });

  const title = parsed.data.title || '';
  let slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  
  // Default to 'untitled' if slug is empty
  if (!slug) slug = 'untitled';

  const project = await Project.create({
    userId: req.userId,
    title,
    genre: parsed.data.genre || '',
    cast: parsed.data.cast,
    themesRecent: [],
    sceneOrder: [],
    slug,
  });

  const firstScene = await Scene.create({
    userId: req.userId,
    projectId: project._id,
    title: 'Scene 1',
    text: '',
    tags: { characters: [], locations: [], tones: [] },
    slug: 'scene-1',
  });

  project.sceneOrder = [firstScene._id];
  await project.save();

  res.json({ project, firstScene });
});

projectRoutes.get('/:id', async (req: AuthedRequest, res) => {
  const project = await Project.findOne({
    _id: req.params.id,
    userId: req.userId,
  });
  if (!project) return res.status(404).json({ error: 'Not found' });
  res.json(project);
});

projectRoutes.patch('/:id', async (req: AuthedRequest, res) => {
  const schema = z.object({
    title: z.string().optional(),
    genre: z.string().optional(),
    themesRecent: z.array(z.string()).optional(),
    cast: z.array(z.object({ id: z.string(), name: z.string() })).optional(),
    sceneOrder: z.array(z.string()).optional(),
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

  const updated = await Project.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: updateData },
    { new: true }
  );

  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

projectRoutes.delete('/:id', async (req: AuthedRequest, res) => {
  const project = await Project.findOne({
    _id: req.params.id,
    userId: req.userId,
  });
  if (!project) return res.status(404).json({ error: 'Not found' });

  // Delete all scenes for this project
  await Scene.deleteMany({ projectId: req.params.id });

  // Delete the project
  await Project.findByIdAndDelete(req.params.id);

  res.json({ message: 'Project deleted' });
});
