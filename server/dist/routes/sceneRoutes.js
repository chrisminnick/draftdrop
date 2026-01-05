import express from 'express';
import { z } from 'zod';
import { Scene } from '../models/Scene.js';
import { Project } from '../models/Project.js';
import { requireAuth } from '../auth.js';
export const sceneRoutes = express.Router();
sceneRoutes.use(requireAuth);
sceneRoutes.get('/project/:projectId', async (req, res) => {
    if (!req.params.projectId || req.params.projectId === 'undefined') {
        return res.status(400).json({ error: 'Invalid project ID' });
    }
    const scenes = await Scene.find({
        userId: req.userId,
        projectId: req.params.projectId,
    }).sort({ createdAt: 1 });
    res.json(scenes);
});
sceneRoutes.get('/:id', async (req, res) => {
    const scene = await Scene.findOne({
        _id: req.params.id,
        userId: req.userId,
    });
    if (!scene)
        return res.status(404).json({ error: 'Scene not found' });
    res.json(scene);
});
sceneRoutes.post('/project/:projectId', async (req, res) => {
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
    await Project.updateOne({ _id: req.params.projectId, userId: req.userId }, { $push: { sceneOrder: scene._id } });
    res.json(scene);
});
sceneRoutes.patch('/:id', async (req, res) => {
    const schema = z.object({
        title: z.string().optional(),
        text: z.string().optional(),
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
    const updated = await Scene.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: parsed.data }, { new: true });
    if (!updated)
        return res.status(404).json({ error: 'Not found' });
    res.json(updated);
});
sceneRoutes.delete('/:id', async (req, res) => {
    const scene = await Scene.findOne({ _id: req.params.id, userId: req.userId });
    if (!scene)
        return res.status(404).json({ error: 'Not found' });
    // Remove from project's sceneOrder
    await Project.updateOne({ _id: scene.projectId, userId: req.userId }, { $pull: { sceneOrder: req.params.id } });
    await Scene.findByIdAndDelete(req.params.id);
    res.json({ message: 'Scene deleted' });
});
