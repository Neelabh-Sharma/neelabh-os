/**
 * Handlers for Fetch-API runtimes (Netlify Functions v2, Cloudflare, Deno, Bun):
 * take a Request, return a Response. Same behaviour as node.mjs.
 */
import { ChatError, createRateLimiter, parseChatRequest, publicConfig, sse, streamCompletion } from './core.mjs';
import { getContributions, GitHubError } from '../github.mjs';

const limiter = createRateLimiter(Number(process.env.AI_RATE_LIMIT) || 20);

const corsHeaders = (req) => {
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.get('origin');
  return origin && (allowed.includes('*') || allowed.includes(origin))
    ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }
    : {};
};
const json = (req, status, body, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders(req), ...extra } });

export function webConfig(req) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req) });
  return json(req, 200, publicConfig());
}

export async function webChat(req, ip = 'unknown') {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, 405, { error: { code: 'method', message: 'Use POST.' } });
  if (!limiter(ip)) return json(req, 429, { error: { code: 'rate_limited', message: 'Too many messages in a short time. Please wait a minute.' } });
  let parsed;
  try {
    parsed = parseChatRequest(await req.json());
  } catch (e) {
    const err = e instanceof ChatError ? e : new ChatError(400, 'bad_request', 'Invalid JSON body.');
    return json(req, err.status, { error: { code: err.code, message: err.message } });
  }

  const iterator = streamCompletion(parsed, req.signal);
  // Pull the first chunk before answering so provider errors become proper HTTP errors.
  let first;
  try {
    first = await iterator.next();
  } catch (e) {
    const err = e instanceof ChatError ? e : new ChatError(502, 'provider_unreachable', 'Couldn’t reach the AI provider.');
    return json(req, err.status, { error: { code: err.code, message: err.message } });
  }
  const enc = new TextEncoder();
  const started = Date.now();
  const body = new ReadableStream({
    async start(controller) {
      controller.enqueue(enc.encode(sse({ type: 'start', provider: parsed.provider.id, model: parsed.model })));
      try {
        if (!first.done) controller.enqueue(enc.encode(sse({ type: 'delta', text: first.value })));
        for await (const text of { [Symbol.asyncIterator]: () => iterator }) controller.enqueue(enc.encode(sse({ type: 'delta', text })));
        controller.enqueue(enc.encode(sse({ type: 'done', ms: Date.now() - started })));
      } catch (e) {
        const err = e instanceof ChatError ? e : new ChatError(502, 'provider_unreachable', 'The stream was interrupted.');
        controller.enqueue(enc.encode(sse({ type: 'error', code: err.code, message: err.message })));
      }
      controller.close();
    },
  });
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', ...corsHeaders(req) } });
}

export async function webContributions(req) {
  try {
    return json(req, 200, await getContributions(), { 'Cache-Control': 'public, max-age=900' });
  } catch (e) {
    return json(req, e instanceof GitHubError ? e.status : 502, { error: { message: e.message } });
  }
}
