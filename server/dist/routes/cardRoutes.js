import express from 'express';
import { z } from 'zod';
import { Card } from '../models/Card.js';
import { requireAuth } from '../auth.js';
export const cardRoutes = express.Router();
cardRoutes.use(requireAuth);
cardRoutes.get('/', async (req, res) => {
    const filter = String(req.query.filter || 'all');
    const q = { userId: req.userId };
    if (filter === 'pinned')
        q.status = 'pinned';
    if (filter === 'unused')
        q.status = 'inbox';
    if (filter === 'used')
        q.status = 'used';
    const cards = await Card.find(q).sort({ createdAt: -1 });
    res.json(cards);
});
cardRoutes.get('/project/:projectId', async (req, res) => {
    const filter = String(req.query.filter || 'all');
    const q = { userId: req.userId, projectId: req.params.projectId };
    if (filter === 'pinned')
        q.status = 'pinned';
    if (filter === 'unused')
        q.status = 'inbox';
    if (filter === 'used')
        q.status = 'used';
    const cards = await Card.find(q).sort({ createdAt: -1 });
    res.json(cards);
});
cardRoutes.post('/project/:projectId', async (req, res) => {
    const schema = z.object({
        type: z.string(),
        content: z.string(),
        contentMeta: z.any().optional(),
        source: z.object({ gameType: z.string(), sessionId: z.string() }),
        tags: z.any().optional(),
        status: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.message });
    const created = await Card.create({
        userId: req.userId,
        projectId: req.params.projectId,
        ...parsed.data,
        status: parsed.data.status || 'inbox',
    });
    res.json(created);
});
cardRoutes.patch('/:id', async (req, res) => {
    const schema = z.object({
        content: z.string().optional(),
        contentMeta: z.any().optional(),
        tags: z.any().optional(),
        status: z.string().optional(),
        usedIn: z.any().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.message });
    const updated = await Card.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $set: parsed.data }, { new: true });
    if (!updated)
        return res.status(404).json({ error: 'Not found' });
    res.json(updated);
});
cardRoutes.delete('/:id', async (req, res) => {
    const card = await Card.findOne({ _id: req.params.id, userId: req.userId });
    if (!card)
        return res.status(404).json({ error: 'Not found' });
    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: 'Card deleted' });
});
