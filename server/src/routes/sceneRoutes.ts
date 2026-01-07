import express from 'express';
import { z } from 'zod';
import path from 'path';
import { fileURLToPath } from 'url';
import { Scene } from '../models/Scene.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { requireAuth, type AuthedRequest } from '../auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

sceneRoutes.post(
  '/:id/publish',
  requireAuth,
  async (req: AuthedRequest, res) => {
    try {
      const scene = await Scene.findOne({
        _id: req.params.id,
        userId: req.userId,
      });
      if (!scene) return res.status(404).json({ error: 'Scene not found' });

      const project = await Project.findOne({
        _id: scene.projectId,
        userId: req.userId,
      });
      if (!project) return res.status(404).json({ error: 'Project not found' });

      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ error: 'User not found' });

      // Generate HTML
      const sceneTitle = scene.title || 'Untitled Scene';
      const pageTitle = `${sceneTitle} - ${project.title}`;
      const sceneTextPreview = scene.text
        ? scene.text.replace(/<[^>]*>/g, '').substring(0, 200)
        : '';
      const pageDescription =
        sceneTextPreview + (sceneTextPreview.length >= 200 ? '...' : '');
      const pageUrl = `https://draftdrop.app/public/${user.username}/${project.slug}/${scene.slug}`;

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>
  <meta name="description" content="${pageDescription.replace(
    /"/g,
    '&quot;'
  )}" />
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:title" content="${pageTitle.replace(/"/g, '&quot;')}" />
  <meta property="og:description" content="${pageDescription.replace(
    /"/g,
    '&quot;'
  )}" />
  <meta property="og:image" content="https://draftdrop.app/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="article:author" content="${user.name.replace(
    /"/g,
    '&quot;'
  )}" />
  <meta property="fb:app_id" content="1393000918963239" />
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${pageUrl}" />
  <meta name="twitter:title" content="${pageTitle.replace(/"/g, '&quot;')}" />
  <meta name="twitter:description" content="${pageDescription.replace(
    /"/g,
    '&quot;'
  )}" />
  <meta name="twitter:image" content="https://draftdrop.app/og-image.png" />
  
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
      line-height: 1.6;
      color: #1f2937;
      background: #f9fafb;
      padding: 20px;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 48px;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      font-size: 14px;
      color: #6b7280;
    }
    h1 {
      font-size: 48px;
      font-weight: 700;
      margin-bottom: 24px;
      color: #111827;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 32px;
    }
    .tag {
      padding: 4px 12px;
      background: #f3f4f6;
      border-radius: 16px;
      font-size: 14px;
      color: #6b7280;
    }
    .content {
      font-size: 18px;
      line-height: 1.8;
      color: #1f2937;
      margin-bottom: 48px;
    }
    .content p { margin-bottom: 1em; }
    .content strong { font-weight: 700; }
    .content em { font-style: italic; }
    .footer {
      border-top: 1px solid #e5e7eb;
      padding-top: 24px;
      text-align: center;
      font-size: 14px;
      color: #6b7280;
    }
    .footer a {
      color: #1766A3;
      text-decoration: none;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="meta">
      <span>${user.name.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>
      <span>•</span>
      <span>${project.title.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>
    </div>
    <h1>${sceneTitle.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</h1>
    ${
      scene.tags &&
      (scene.tags.characters?.length ||
        scene.tags.locations?.length ||
        scene.tags.tones?.length)
        ? `<div class="tags">
      ${
        scene.tags.characters
          ?.map((c) => `<span class="tag">👤 ${c}</span>`)
          .join('') || ''
      }
      ${
        scene.tags.locations
          ?.map((l) => `<span class="tag">📍 ${l}</span>`)
          .join('') || ''
      }
      ${
        scene.tags.tones
          ?.map((t) => `<span class="tag">✨ ${t}</span>`)
          .join('') || ''
      }
    </div>`
        : ''
    }
    <div class="content">
      ${scene.text || '<p>This scene has no content yet.</p>'}
    </div>
    <div class="footer">
      <p>Written with <a href="https://draftdrop.app">DraftDrop</a></p>
    </div>
  </div>
</body>
</html>`;

      // Save to disk
      const fs = await import('fs/promises');
      const publicDir = path.join(
        __dirname,
        '../../../public/scenes',
        user.username,
        project.slug
      );
      await fs.mkdir(publicDir, { recursive: true });
      await fs.writeFile(path.join(publicDir, `${scene.slug}.html`), html);

      res.json({ message: 'Scene published successfully', url: pageUrl });
    } catch (error) {
      console.error('Publish error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to publish',
      });
    }
  }
);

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
