import { config } from '../../config';

export interface ProviderInfo {
  id: string;
  label: string;
  models: string[];
}
export interface AIConfig {
  live: boolean;
  providers: ProviderInfo[];
  default: { provider: string; model: string } | null;
  limits: { maxMessages: number; maxMessageChars: number };
}

export type ConfigResult = { ok: true; config: AIConfig } | { ok: false; reason: 'no-backend' | 'not-configured' | 'error'; detail?: string };

/** Asks the backend which providers are enabled. Never throws. */
export async function fetchAIConfig(): Promise<ConfigResult> {
  if (!config.backendEnabled) return { ok: false, reason: 'no-backend', detail: 'Backend disabled for this build' };
  try {
    const res = await fetch(`${config.apiBase}/ai/config`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !type.includes('json')) return { ok: false, reason: 'no-backend', detail: `HTTP ${res.status}` };
    const cfg = (await res.json()) as AIConfig;
    if (!cfg.live || !cfg.providers?.length) return { ok: false, reason: 'not-configured' };
    return { ok: true, config: cfg };
  } catch (e) {
    return { ok: false, reason: 'no-backend', detail: e instanceof Error ? e.message : String(e) };
  }
}

export class ChatRequestError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
  }
}

export interface StreamHandlers {
  onStart?: (meta: { provider: string; model: string }) => void;
  onDelta: (text: string) => void;
  onDone?: (meta: { ms: number }) => void;
}

/** POSTs the conversation and consumes the Server-Sent Events stream. Rejects with ChatRequestError. */
export async function streamChat(
  body: { provider: string; model: string; temperature: number; messages: { role: 'user' | 'assistant'; content: string }[] },
  handlers: StreamHandlers,
  signal: AbortSignal,
) {
  let res: Response;
  try {
    res = await fetch(`${config.apiBase}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if (signal.aborted) throw new ChatRequestError('Stopped.', 'aborted');
    throw new ChatRequestError('Couldn’t reach the AI server. Check your connection and try again.', 'network');
  }
  if (!res.ok || !res.body) {
    let msg = `The AI server responded with ${res.status}.`;
    let code = 'http';
    try {
      const j = (await res.json()) as { error?: { message?: string; code?: string } };
      if (j.error?.message) msg = j.error.message;
      if (j.error?.code) code = j.error.code;
    } catch {
      /* not JSON */
    }
    throw new ChatRequestError(msg, code);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finished = false;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx;
      while ((idx = buffer.indexOf('\n\n')) >= 0) {
        const chunk = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        const line = chunk.split('\n').find((l) => l.startsWith('data:'));
        if (!line) continue;
        const ev = JSON.parse(line.slice(5).trim()) as { type: string; text?: string; provider?: string; model?: string; ms?: number; message?: string; code?: string };
        if (ev.type === 'start') handlers.onStart?.({ provider: ev.provider!, model: ev.model! });
        else if (ev.type === 'delta' && ev.text) handlers.onDelta(ev.text);
        else if (ev.type === 'done') {
          finished = true;
          handlers.onDone?.({ ms: ev.ms ?? 0 });
        } else if (ev.type === 'error') throw new ChatRequestError(ev.message || 'The model stream failed.', ev.code || 'stream');
      }
    }
  } catch (e) {
    if (e instanceof ChatRequestError) throw e;
    if (signal.aborted) throw new ChatRequestError('Stopped.', 'aborted');
    throw new ChatRequestError('The connection dropped before the answer finished.', 'stream');
  }
  if (!finished) throw new ChatRequestError('The answer ended unexpectedly.', 'stream');
}
