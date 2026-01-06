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
  const fs = await import('fs');
  
  app.use(express.static(clientPath));
  
  // Handle public scene routes with dynamic meta tags
  app.get('/public/:username/:projectSlug/:sceneSlug', async (req, res) => {
    try {
      const { username, projectSlug, sceneSlug } = req.params;
      
      // Fetch scene data
      const sceneResponse = await fetch(
        `${env.CLIENT_ORIGIN.replace('draftdrop.app', '0.0.0.0:' + env.PORT)}/scenes/public/${username}/${projectSlug}/${sceneSlug}`
      );
      
      if (!sceneResponse.ok) {
        // Scene not found, serve regular index.html
        return res.sendFile(path.join(clientPath, 'index.html'));
      }
      
      const data = await sceneResponse.json();
      const pageTitle = `${data.scene.title || 'Untitled Scene'} - ${data.project.title}`;
      const pageDescription = data.scene.text
        ? data.scene.text.substring(0, 200) + (data.scene.text.length > 200 ? '...' : '')
        : 'A scene from DraftDrop';
      const pageUrl = `https://draftdrop.app/public/${username}/${projectSlug}/${sceneSlug}`;
      
      // Read index.html
      const indexPath = path.join(clientPath, 'index.html');
      let html = fs.readFileSync(indexPath, 'utf-8');
      
      // Replace default meta tags with scene-specific ones
      // Handle multi-line meta tags by matching across newlines
      html = html
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:title" content="${pageTitle.replace(/"/g, '&quot;')}" />`
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"[\s\S]*?\/?>/,
          `<meta property="og:description" content="${pageDescription.replace(/"/g, '&quot;')}" />`
        )
        .replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:url" content="${pageUrl}" />`
        )
        .replace(
          /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
          `<meta property="og:type" content="article" />`
        )
        .replace(
          /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
          `<meta name="twitter:title" content="${pageTitle.replace(/"/g, '&quot;')}" />`
        )
        .replace(
          /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
          `<meta name="twitter:description" content="${pageDescription.replace(/"/g, '&quot;')}" />`
        )
        .replace(
          /<title>[^<]*<\/title>/,
          `<title>${pageTitle.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>`
        );
      
      res.send(html);
    } catch (error) {
      console.error('Error serving public scene:', error);
      res.sendFile(path.join(clientPath, 'index.html'));
    }
  });
  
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
