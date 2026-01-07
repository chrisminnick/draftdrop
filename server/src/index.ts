import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './env.js';
import { connectDb } from './db.js';
import { authRoutes } from './routes/authRoutes.js';
import { adminRoutes } from './routes/adminRoutes.js';
import { projectRoutes } from './routes/projectRoutes.js';
import { sceneRoutes } from './routes/sceneRoutes.js';
import { cardRoutes } from './routes/cardRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));

// Log all requests for debugging
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

app.get('/health', (_req, res) => {
  console.log('Health check called');
  return res.json({ ok: true });
});

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/projects', projectRoutes);
app.use('/scenes', sceneRoutes);
app.use('/cards', cardRoutes);

// In production, serve built client files
if (process.env.NODE_ENV === 'production') {
  const clientPath = path.join(__dirname, '../../client/dist');
  const publicScenesPath = path.join(__dirname, '../../public/scenes');
  const fs = await import('fs/promises');

  app.use(express.static(clientPath));

  // Serve static HTML for published scenes
  app.get(
    '/public/:username/:projectSlug/:sceneSlug',
    async (req, res, next) => {
      try {
        const { username, projectSlug, sceneSlug } = req.params;
        const htmlPath = path.join(
          publicScenesPath,
          username,
          projectSlug,
          `${sceneSlug}.html`
        );

        // Check if static HTML exists
        try {
          await fs.access(htmlPath);
          // File exists, serve it
          return res.sendFile(htmlPath);
        } catch {
          // File doesn't exist, fall through to React app
          next();
        }
      } catch (error) {
        console.error('Error serving static scene:', error);
        next();
      }
    }
  );

  // Catch-all route for SPA
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}

await connectDb();
app.listen(env.PORT, '0.0.0.0', () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://0.0.0.0:${env.PORT}`);
});
