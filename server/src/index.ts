import express from 'express';
import cors from 'cors';
import { env } from './env.js';
import { connectDb } from './db.js';
import { authRoutes } from './routes/authRoutes.js';
import { adminRoutes } from './routes/adminRoutes.js';
import { projectRoutes } from './routes/projectRoutes.js';
import { sceneRoutes } from './routes/sceneRoutes.js';
import { cardRoutes } from './routes/cardRoutes.js';

const app = express();
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/projects', projectRoutes);
app.use('/scenes', sceneRoutes);
app.use('/cards', cardRoutes);

await connectDb();
app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${env.PORT}`);
});
