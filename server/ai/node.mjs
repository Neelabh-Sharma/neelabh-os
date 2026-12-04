/**
 * Handlers for Node-style (req, res) servers: Express, Vercel Node functions, plain node:http.
 */
import { ChatError, createRateLimiter, parseChatRequest, publicConfig, sse, streamCompletion } from './core.mjs';
import { getContributions, GitHubError } from '../github.mjs';

const limiter = createRateLimiter(Number(process.env.AI_RATE_LIMIT) || 20);

const clientIp = (req) => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body; // already parsed (Express / Vercel)
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 256 * 1024) throw new ChatError(413, 'too_large', 'Request body is too large.');
    chunks.push(c);
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

/** CORS for split deployments (frontend and API on different origins). */
export function applyCors(req, res) {
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.origin;
  if (origin && (allowed.includes('*') || allowed.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function handleConfig(req, res) {
  if (applyCors(req, res)) return;
  json(res, 200, publicConfig());
}

export async function handleChat(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: { code: 'method', message: 'Use POST.' } });
  if (!limiter(clientIp(req))) return json(res, 429, { error: { code: 'rate_limited', message: 'Too many messages in a short time. Please wait a minute.' } });

  let parsed;
  try {
    parsed = parseChatRequest(await readBody(req));
  } catch (e) {
    const err = e instanceof ChatError ? e : new ChatError(400, 'bad_request', 'Invalid JSON body.');
    return json(res, err.status, { error: { code: err.code, message: err.message } });
  }

  const ctrl = new AbortController();
  res.on('close', () => ctrl.abort());
  const started = Date.now();
  let opened = false;
  try {
    for await (const text of streamCompletion(parsed, ctrl.signal)) {
      if (!opened) {
        opened = true;
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
        res.write(sse({ type: 'start', provider: parsed.provider.id, model: parsed.model }));
      }
      res.write(sse({ type: 'delta', text }));
    }
    if (!opened) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.write(sse({ type: 'start', provider: parsed.provider.id, model: parsed.model }));
    }
    res.end(sse({ type: 'done', ms: Date.now() - started }));
  } catch (e) {
    if (ctrl.signal.aborted && !(e instanceof ChatError)) return res.end();
    const err = e instanceof ChatError ? e : new ChatError(502, 'provider_unreachable', e?.name === 'TimeoutError' ? 'The model took too long to respond.' : 'Couldn’t reach the AI provider.');
    if (!opened) return json(res, err.status, { error: { code: err.code, message: err.message } });
    res.end(sse({ type: 'error', code: err.code, message: err.message }));
  }
}

export async function handleContributions(req, res) {
  if (applyCors(req, res)) return;
  try {
    const data = await getContributions();
    res.setHeader('Cache-Control', 'public, max-age=900');
    json(res, 200, data);
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 502;
    json(res, status, { error: { message: e.message } });
  }
}
