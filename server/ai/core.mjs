/**
 * Neelabh AI — provider-agnostic core.
 *
 * Every supported provider speaks the OpenAI-compatible Chat Completions API:
 *   - Groq:   https://api.groq.com/openai/v1
 *   - Gemini: https://generativelanguage.googleapis.com/v1beta/openai
 *   - Any other OpenAI-compatible endpoint (OpenAI, Together, OpenRouter, a local Ollama…)
 *
 * API keys are read from the server environment only and never leave this process.
 */

export const SYSTEM_PROMPT = `You are Neelabh AI, an intelligent AI assistant developed as a portfolio project by Neelabh Sharma.

You are helpful, conversational, technically knowledgeable, and capable of assisting with programming, software engineering, AI/ML, mathematics, and general questions.

You should explain technical concepts clearly, generate code, debug problems, and provide structured responses.

Be transparent that you are an AI assistant powered by an external language model, not a newly trained foundation model.`;

/** Facts the assistant may use when asked about its author. Kept short and strictly factual. */
const PORTFOLIO_CONTEXT = `Formatting: reply in GitHub-flavoured Markdown. Put code in fenced blocks with a language tag.

If asked about Neelabh Sharma, you may use only these facts (say you don't know anything beyond them):
- AI agent & backend engineer / full-stack engineer with 2+ years shipping production systems.
- M.Tech in Industrial Engineering & Data Analytics at Dr. B. R. Ambedkar NIT Jalandhar (July 2025 – June 2027 expected, CGPA 8.55). MCA, Chandigarh University (2023–2025, CGPA 8.45). GATE 2025 qualified (Computer Science). 500+ DSA problems solved.
- LLM Associate – Post Trainee, Ethara AI (July–November 2026): evaluated LLM outputs for accuracy, reasoning and safety; generated RLHF preference data.
- Senior Software Developer, Eduspheria (July 2023 – January 2025): Node.js/Express REST APIs serving 30,000+ monthly requests, SQL query optimisation and connection pooling, GitHub Actions + Docker CI/CD (deployment time cut by 70%), microservices on AWS EC2, JWT.
- Software Developer, Alishu InfoTech (July 2022 – June 2023): delivered 2 products incl. a customer app with 50,000+ active users and an admin dashboard with RBAC; REST APIs on MySQL/MongoDB; OAuth2/JWT.
- Skills: Python (FastAPI, Flask), Node.js, Express, TypeScript, React, SQL, MongoDB, Redis, Docker, AWS EC2, LLM agents, tool calling, RAG, LangChain, LLM evaluation, RLHF.
- Projects: SocraticMind (multi-agent AI interview simulator: Python, Flask, 6 specialised agents with central orchestration, Groq/Llama 3 → Gemini fallback, RAG-style Socratic hints, persistent "Reasoning Fingerprint" memory, faster-whisper, Web Speech API), AI Agent Chat App (Node.js, GPT-4 with Tavily Search tool calling, Stream Chat, streaming, per-user rate limiting, JWT, AWS), TeamSync (multi-tenant project management: React, Node.js, Express, MongoDB, MySQL, Redis, Docker, AWS EC2; 2,500+ users), research on LLM-assisted explainable deep-RL for sustainable multi-echelon inventory optimisation, an ML classification study (~88% accuracy), CIFAR-10 CNN (~92% accuracy), and this assistant (Neelabh AI).
- GitHub: https://github.com/Neelabh-Sharma · LinkedIn: https://linkedin.com/in/-neelabh-sharma`;

const list = (v, fallback) => {
  const items = (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
};

/** Reads configured providers from the environment. A provider appears only when its key is set. */
export function loadProviders(env = process.env) {
  const providers = [];
  if (env.GROQ_API_KEY) {
    providers.push({
      id: 'groq',
      label: 'Groq',
      baseUrl: (env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, ''),
      key: env.GROQ_API_KEY,
      models: list(env.GROQ_MODELS, ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant']),
    });
  }
  if (env.GEMINI_API_KEY) {
    providers.push({
      id: 'gemini',
      label: 'Google Gemini',
      baseUrl: (env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai').replace(/\/$/, ''),
      key: env.GEMINI_API_KEY,
      models: list(env.GEMINI_MODELS, ['gemini-3.8-flash']),
    });
  }
  // Generic OpenAI-compatible provider. Models must be listed explicitly — no guessing.
  if (env.OPENAI_API_KEY && env.OPENAI_MODELS) {
    providers.push({
      id: 'openai',
      label: env.OPENAI_LABEL || 'OpenAI-compatible',
      baseUrl: (env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
      key: env.OPENAI_API_KEY,
      models: list(env.OPENAI_MODELS, []),
    });
  }
  const preferred = providers.find((p) => p.id === env.AI_DEFAULT_PROVIDER) ?? providers[0];
  return { providers, defaultProvider: preferred?.id ?? null };
}

export const LIMITS = {
  maxMessages: 30,
  maxMessageChars: 8000,
  maxTotalChars: 48000,
  maxTokens: 2048,
};

/** What the browser may know: provider and model names, never keys or URLs. */
export function publicConfig(env = process.env) {
  const { providers, defaultProvider } = loadProviders(env);
  const def = providers.find((p) => p.id === defaultProvider);
  return {
    live: providers.length > 0,
    providers: providers.map((p) => ({ id: p.id, label: p.label, models: p.models })),
    default: def ? { provider: def.id, model: env.AI_DEFAULT_MODEL && def.models.includes(env.AI_DEFAULT_MODEL) ? env.AI_DEFAULT_MODEL : def.models[0] } : null,
    limits: { maxMessages: LIMITS.maxMessages, maxMessageChars: LIMITS.maxMessageChars },
  };
}

export class ChatError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Validates and normalises a chat request body. Throws ChatError(400/503) on bad input. */
export function parseChatRequest(body, env = process.env) {
  const { providers, defaultProvider } = loadProviders(env);
  if (!providers.length) throw new ChatError(503, 'not_configured', 'No AI provider is configured on the server.');
  if (!body || typeof body !== 'object') throw new ChatError(400, 'bad_request', 'Request body must be JSON.');

  const provider = providers.find((p) => p.id === (body.provider || defaultProvider));
  if (!provider) throw new ChatError(400, 'bad_provider', `Unknown provider "${body.provider}".`);
  const model = body.model || provider.models[0];
  if (!provider.models.includes(model)) throw new ChatError(400, 'bad_model', `Model "${model}" isn't enabled for ${provider.label}.`);

  if (!Array.isArray(body.messages) || !body.messages.length) throw new ChatError(400, 'bad_messages', 'messages must be a non-empty array.');
  const messages = body.messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-LIMITS.maxMessages)
    .map((m) => ({ role: m.role, content: m.content.slice(0, LIMITS.maxMessageChars) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') throw new ChatError(400, 'bad_messages', 'The last message must come from the user.');
  let total = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    total += messages[i].content.length;
    if (total > LIMITS.maxTotalChars) {
      messages.splice(0, i + 1);
      break;
    }
  }
  if (!messages.length) throw new ChatError(400, 'too_long', 'The message is too long.');

  let temperature = Number(body.temperature);
  if (!Number.isFinite(temperature)) temperature = 0.7;
  temperature = Math.min(1.5, Math.max(0, temperature));

  return { provider, model, messages, temperature };
}

/**
 * Streams the assistant reply as text deltas.
 * Parses the provider's Server-Sent Events and yields only the content.
 */
export async function* streamCompletion({ provider, model, messages, temperature }, signal) {
  const timeout = AbortSignal.timeout(90_000);
  const res = await fetch(`${provider.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${provider.key}` },
    body: JSON.stringify({
      model,
      temperature,
      max_tokens: LIMITS.maxTokens,
      stream: true,
      messages: [{ role: 'system', content: `${SYSTEM_PROMPT}\n\n${PORTFOLIO_CONTEXT}` }, ...messages],
    }),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (!res.ok || !res.body) {
    let detail = '';
    try {
      const j = await res.json();
      detail = j?.error?.message || j?.message || '';
    } catch {
      /* non-JSON error */
    }
    const status = res.status === 429 ? 429 : res.status === 401 || res.status === 403 ? 502 : 502;
    const code = res.status === 429 ? 'rate_limited' : res.status === 401 || res.status === 403 ? 'provider_auth' : 'provider_error';
    const msg =
      res.status === 429
        ? `${provider.label} is rate-limiting requests right now. Try again in a moment.`
        : res.status === 401 || res.status === 403
          ? `${provider.label} rejected the server's API key.`
          : `${provider.label} returned an error (${res.status})${detail ? `: ${detail.slice(0, 200)}` : ''}.`;
    throw new ChatError(status, code, msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      try {
        const json = JSON.parse(data);
        if (json.error) throw new ChatError(502, 'provider_error', json.error.message || 'Provider stream error.');
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch (e) {
        if (e instanceof ChatError) throw e;
        /* ignore keep-alive or partial lines */
      }
    }
  }
}

/** Simple fixed-window rate limiter (per server instance). */
export function createRateLimiter(limit = 20, windowMs = 60_000) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now - entry.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
      return true;
    }
    entry.count++;
    return entry.count <= limit;
  };
}

export const sse = (obj) => `data: ${JSON.stringify(obj)}\n\n`;
