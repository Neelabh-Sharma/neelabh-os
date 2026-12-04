/**
 * Neelabh OS API server (Express).
 *   GET  /api/health
 *   GET  /api/ai/config            → enabled providers and models (no secrets)
 *   POST /api/ai/chat              → Server-Sent Events stream of the reply
 *   GET  /api/github/contributions → contribution calendar (needs GITHUB_TOKEN)
 *
 * Run: npm run server   (reads .env if present)
 * Set SERVE_STATIC=true to also serve the built frontend from ./dist (single-service deploys).
 */
import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile?.(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env'));
} catch {
  /* no .env file — rely on the real environment */
}

const { handleChat, handleConfig, handleContributions } = await import('./ai/node.mjs');
const { publicConfig } = await import('./ai/core.mjs');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, ai: publicConfig().live, github: Boolean(process.env.GITHUB_TOKEN) }));
app.all('/api/ai/config', handleConfig);
app.all('/api/ai/chat', handleChat);
app.all('/api/github/contributions', handleContributions);
app.use('/api', (_req, res) => res.status(404).json({ error: { message: 'Not found' } }));

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
if (process.env.SERVE_STATIC === 'true' && existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1h', index: 'index.html' }));
}

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => {
  const cfg = publicConfig();
  console.log(`Neelabh OS API on http://localhost:${port}`);
  console.log(cfg.live ? `AI providers: ${cfg.providers.map((p) => `${p.label} (${p.models.join(', ')})`).join('; ')}` : 'AI: no provider keys set — the app will run in demo mode.');
});
