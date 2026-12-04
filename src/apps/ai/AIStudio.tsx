import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent } from 'react';
import {
  LuPlus,
  LuSearch,
  LuTrash2,
  LuPencil,
  LuCopy,
  LuCheck,
  LuRefreshCw,
  LuSend,
  LuSquare,
  LuSlidersHorizontal,
  LuArrowDown,
  LuPanelLeft,
  LuX,
  LuCircleAlert,
  LuInfo,
  LuEraser,
  LuSparkles,
  LuUser,
  LuBookOpen,
  LuWifiOff,
} from 'react-icons/lu';
import type { AppProps } from '../registry';
import { useOS, ACCENTS } from '../../store/os';
import { storage } from '../../lib/storage';
import { cn, copyText } from '../../lib/utils';
import { Segmented } from '../../components/ui';
import { fetchAIConfig, streamChat, ChatRequestError, type ConfigResult } from './api';
import { renderMarkdown } from './markdown';
import { EXAMPLES, titleFrom, uid, useChats, type Chat, type Message } from './chats';

type ChatTheme = 'system' | 'light' | 'dark';
interface Settings {
  provider: string;
  model: string;
  temperature: number;
  theme: ChatTheme;
}
const SETTINGS_KEY = 'neelabh-ai:settings';

const SUGGESTIONS = [
  { title: 'Explain a concept', prompt: 'Explain retrieval-augmented generation to a backend engineer, with a short Python sketch.' },
  { title: 'Write code', prompt: 'Write a TypeScript function that merges overlapping intervals, with a few test cases.' },
  { title: 'Debug', prompt: 'Why does my React useEffect run twice in development, and when should I worry about it?' },
  { title: 'About Neelabh', prompt: 'What projects has Neelabh Sharma built, and what technologies does he work with?' },
];

/* ── Markdown message body ──────────────────────────────────────────────── */
const Markdown = memo(function Markdown({ text }: { text: string }) {
  const html = useMemo(() => renderMarkdown(text), [text]);
  const onClick = async (e: RMouseEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
    if (!btn) return;
    const code = btn.closest('.md-code')?.querySelector('code')?.textContent ?? '';
    const ok = await copyText(code);
    btn.textContent = ok ? 'Copied' : 'Copy failed';
    window.setTimeout(() => (btn.textContent = 'Copy'), 1500);
  };
  return <div className="md" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
});

function CopyMsg({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="msg-action"
      aria-label="Copy message"
      title="Copy"
      onClick={async () => {
        if (await copyText(text)) {
          setOk(true);
          window.setTimeout(() => setOk(false), 1400);
        }
      }}
    >
      {ok ? <LuCheck size={14} className="text-ok" /> : <LuCopy size={14} />}
    </button>
  );
}

function AIAvatar({ size = 28 }: { size?: number }) {
  return (
    <span className="rounded-lg grid place-items-center text-white shrink-0" style={{ width: size, height: size, background: 'linear-gradient(135deg,#38bdf8,#6366f1 50%,#a855f7)' }}>
      <LuSparkles size={size * 0.52} />
    </span>
  );
}

function MessageRow({ m, isLast, canRegenerate, onRegenerate, onRetry }: { m: Message; isLast: boolean; canRegenerate: boolean; onRegenerate: () => void; onRetry: () => void }) {
  if (m.role === 'user')
    return (
      <div className="flex justify-end gap-3 group" style={{ animation: 'pop 0.2s' }}>
        <div className="flex flex-col items-end gap-1 max-w-[85%] min-w-0">
          <div className="rounded-2xl rounded-tr-md px-4 py-2.5 text-[14px] whitespace-pre-wrap break-words" style={{ background: 'color-mix(in srgb, var(--accent) 18%, var(--card-2))', border: '1px solid color-mix(in srgb, var(--accent) 25%, transparent)' }}>
            {m.content}
          </div>
          <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <CopyMsg text={m.content} />
          </div>
        </div>
        <span className="w-7 h-7 rounded-full bg-subtle-2 grid place-items-center shrink-0 text-fg-2">
          <LuUser size={14} />
        </span>
      </div>
    );

  if (m.role === 'notice')
    return (
      <div className="flex gap-3" style={{ animation: 'pop 0.2s' }}>
        <span className="w-7 h-7 rounded-lg bg-subtle-2 grid place-items-center shrink-0 text-warn">
          <LuWifiOff size={14} />
        </span>
        <div className="card px-4 py-3 text-[13px] text-fg-2 max-w-[85%]" role="note">
          {m.content}
        </div>
      </div>
    );

  return (
    <div className="flex gap-3 group min-w-0" style={{ animation: 'pop 0.2s' }}>
      <AIAvatar />
      <div className="flex-1 min-w-0">
        <div className="text-[12px] text-fg-3 mb-1 flex items-center gap-2">
          <span className="font-semibold text-fg-2">Neelabh AI</span>
          {m.model && <span className="chip h-5 text-[10.5px] px-2">{m.model}</span>}
        </div>
        {m.pending && !m.content ? (
          <div className="typing-dots flex gap-1 py-2" aria-label="Neelabh AI is typing">
            <span />
            <span />
            <span />
          </div>
        ) : (
          <div className={cn(m.pending && 'md-streaming')}>
            <Markdown text={m.content} />
          </div>
        )}
        {m.stopped && !m.pending && <div className="text-[11.5px] text-fg-3 mt-1">Response stopped.</div>}
        {m.error && (
          <div className="mt-2 card border-bad/40 bg-bad/10 px-3 py-2 text-[12.5px] flex flex-wrap items-center gap-2" role="alert">
            <LuCircleAlert size={15} className="text-bad shrink-0" />
            <span className="flex-1 min-w-0">{m.error}</span>
            {isLast && (
              <button type="button" className="btn h-7 text-[12px] px-2.5" onClick={onRetry}>
                <LuRefreshCw size={13} /> Retry
              </button>
            )}
          </div>
        )}
        {!m.pending && (m.content || m.error) && (
          <div className="flex items-center gap-0.5 mt-1.5 -ml-1.5 opacity-60 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            {m.content && <CopyMsg text={m.content} />}
            {isLast && canRegenerate && (
              <button type="button" className="msg-action" aria-label="Regenerate response" title="Regenerate" onClick={onRegenerate}>
                <LuRefreshCw size={14} />
              </button>
            )}
            {m.ms ? <span className="text-[11px] text-fg-3 ml-2 tabular-nums">{(m.ms / 1000).toFixed(1)}s</span> : null}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main app ───────────────────────────────────────────────────────────── */
export default function AIStudio({ mobile, params, nonce }: AppProps) {
  const chats = useChats((s) => s.chats);
  const activeId = useChats((s) => s.activeId);
  const { newChat, select, rename, remove, clear, update, addExamples } = useChats.getState();
  const osTheme = useOS((s) => s.theme);
  const accent = useOS((s) => s.accent);

  const [cfg, setCfg] = useState<ConfigResult | null>(null);
  const [settings, setSettings] = useState<Settings>(() => storage.get<Settings>(SETTINGS_KEY, { provider: '', model: '', temperature: 0.7, theme: 'system' }));
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [atBottom, setAtBottom] = useState(true);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const liveCfg = cfg?.ok ? cfg.config : null;
  const live = liveCfg !== null;
  const active = chats.find((c) => c.id === activeId) ?? null;

  const checkConfig = useCallback(async () => {
    setCfg(null);
    const r = await fetchAIConfig();
    setCfg(r);
    if (r.ok) {
      setSettings((s) => {
        const p = r.config.providers.find((x) => x.id === s.provider) ?? r.config.providers.find((x) => x.id === r.config.default?.provider) ?? r.config.providers[0];
        const model = p.models.includes(s.model) ? s.model : p.id === r.config.default?.provider ? r.config.default.model : p.models[0];
        return { ...s, provider: p.id, model };
      });
    } else addExamples(EXAMPLES);
  }, [addExamples]);

  useEffect(() => {
    void checkConfig();
    return () => abortRef.current?.abort();
  }, [checkConfig]);

  useEffect(() => storage.set(SETTINGS_KEY, settings), [settings]);

  // Prefill from other apps (e.g. the terminal's `ai <question>`). The person still chooses to send.
  useEffect(() => {
    if (params?.prompt) {
      setInput(params.prompt);
      inputRef.current?.focus();
    }
  }, [params?.prompt, nonce]);

  // Close the settings popover on outside click or Escape.
  useEffect(() => {
    if (!showSettings) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest('[data-ai-settings]')) setShowSettings(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShowSettings(false);
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [showSettings]);

  // Auto-scroll while the user is at the bottom.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && atBottom) el.scrollTop = el.scrollHeight;
  }, [active?.messages, atBottom]);

  useEffect(() => {
    if (!mobile) inputRef.current?.focus();
  }, [activeId, mobile]);

  // Auto-size the composer.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [input]);

  const limit = liveCfg ? liveCfg.limits.maxMessageChars : 8000;

  const run = useCallback(
    async (chatId: string, history: Message[]) => {
      if (!cfg?.ok) return;
      const assistantId = uid();
      const pending: Message = { id: assistantId, role: 'assistant', content: '', createdAt: Date.now(), pending: true, model: settings.model, provider: settings.provider };
      update(chatId, (c) => ({ ...c, messages: [...history, pending], updatedAt: Date.now() }));
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setStreamingId(assistantId);
      setAtBottom(true);

      let buffer = '';
      let frame = 0;
      const flush = () => {
        frame = 0;
        const text = buffer;
        update(chatId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === assistantId ? { ...m, content: text } : m)) }));
      };
      const patch = (p: Partial<Message>) => update(chatId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === assistantId ? { ...m, ...p } : m)) }));
      try {
        await streamChat(
          {
            provider: settings.provider,
            model: settings.model,
            temperature: settings.temperature,
            messages: history.filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content.trim()).map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
          },
          {
            onStart: (meta) => patch({ model: meta.model, provider: meta.provider }),
            onDelta: (t) => {
              buffer += t;
              if (!frame) frame = requestAnimationFrame(flush);
            },
            onDone: ({ ms }) => {
              cancelAnimationFrame(frame);
              patch({ content: buffer, pending: false, ms });
            },
          },
          ctrl.signal,
        );
      } catch (e) {
        cancelAnimationFrame(frame);
        const err = e instanceof ChatRequestError ? e : new ChatRequestError('Something went wrong.', 'unknown');
        if (err.code === 'aborted') patch({ content: buffer, pending: false, stopped: true });
        else patch({ content: buffer, pending: false, error: err.message });
        if (err.code === 'not_configured') void checkConfig();
      } finally {
        if (abortRef.current === ctrl) abortRef.current = null;
        setStreamingId(null);
      }
    },
    [cfg, settings, update, checkConfig],
  );

  const send = (raw = input) => {
    const text = raw.trim();
    if (!text || streamingId) return;
    let chatId = active && !active.example ? active.id : newChat();
    if (!chatId) chatId = newChat();
    const chat = useChats.getState().chats.find((c) => c.id === chatId)!;
    const user: Message = { id: uid(), role: 'user', content: text.slice(0, limit), createdAt: Date.now() };
    const history = [...chat.messages.filter((m) => !(m.role === 'assistant' && m.error && !m.content)), user];
    update(chatId, (c) => ({ ...c, title: c.messages.length ? c.title : titleFrom(text), messages: history, updatedAt: Date.now() }));
    setInput('');
    setAtBottom(true);
    if (!live) {
      update(chatId, (c) => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: uid(),
            role: 'notice',
            createdAt: Date.now(),
            content:
              cfg && !cfg.ok && cfg.reason === 'not-configured'
                ? 'This message wasn’t sent to a model: the AI server is running, but no provider key (Groq, Gemini or OpenAI-compatible) is configured yet.'
                : 'This message wasn’t sent to a model: live AI isn’t connected on this deployment. The backend needs to be deployed with a provider API key — see “How it works” in the sidebar.',
          },
        ],
      }));
      return;
    }
    void run(chatId, history);
  };

  const regenerate = () => {
    if (!active || streamingId) return;
    const msgs = active.messages;
    const lastUser = msgs.map((m) => m.role).lastIndexOf('user');
    if (lastUser < 0) return;
    void run(active.id, msgs.slice(0, lastUser + 1));
  };

  const stop = () => abortRef.current?.abort();

  const onComposerKey = (e: RKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chats.filter((c) => !q || c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q)));
  }, [chats, query]);
  const groups = useMemo(() => {
    const today = new Date().setHours(0, 0, 0, 0);
    const g: { label: string; items: Chat[] }[] = [
      { label: 'Today', items: [] },
      { label: 'Earlier', items: [] },
      { label: 'Examples', items: [] },
    ];
    filtered.forEach((c) => (c.example ? g[2] : c.updatedAt >= today ? g[0] : g[1]).items.push(c));
    return g.filter((x) => x.items.length);
  }, [filtered]);

  const providers = liveCfg ? liveCfg.providers : [];
  const themeAttr = settings.theme === 'system' ? osTheme : settings.theme;
  const lastAssistant = active ? [...active.messages].reverse().find((m) => m.role === 'assistant') : undefined;
  const busy = !!streamingId;

  const sidebarEl = (
    <aside className={cn('flex flex-col w-64 shrink-0 border-r border-line bg-pane/60', mobile || sidebar ? 'h-full' : '')} aria-label="Conversations">
      <div className="p-3 flex items-center gap-2">
        <AIAvatar size={30} />
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] font-semibold leading-tight">Neelabh AI</div>
          <div className="text-[11px] text-fg-3 leading-tight">AI assistant · LLM integration</div>
        </div>
        {(mobile || sidebar) && (
          <button type="button" className="tb-btn h-8 min-w-8" aria-label="Close sidebar" onClick={() => setSidebar(false)}>
            <LuX size={16} />
          </button>
        )}
      </div>
      <div className="px-3 pb-2">
        <button
          type="button"
          className="btn btn-accent w-full h-9"
          onClick={() => {
            newChat();
            setSidebar(false);
            setInput('');
          }}
        >
          <LuPlus size={16} /> New chat
        </button>
      </div>
      <div className="px-3 pb-2">
        <label className="relative block">
          <LuSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-3" />
          <input className="field h-8 pl-8 text-[12.5px]" placeholder="Search chats" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search chats" />
        </label>
      </div>
      <div className="flex-1 min-h-0 scroll-area px-2 pb-2">
        {groups.length === 0 && <p className="text-[12px] text-fg-3 px-2 py-6 text-center">{query ? 'No chats match.' : 'Your conversations will appear here.'}</p>}
        {groups.map((g) => (
          <div key={g.label} className="mb-2">
            <div className="text-[11px] uppercase tracking-wider text-fg-3 font-semibold px-2 py-1.5">{g.label}</div>
            {g.items.map((c) =>
              editing === c.id ? (
                <input
                  key={c.id}
                  autoFocus
                  defaultValue={c.title}
                  className="field h-8 text-[12.5px] mb-0.5"
                  aria-label="Rename chat"
                  onBlur={(e) => {
                    rename(c.id, e.target.value);
                    setEditing(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                    if (e.key === 'Escape') setEditing(null);
                  }}
                />
              ) : (
                <div key={c.id} className={cn('group relative rounded-md', c.id === activeId ? 'bg-subtle-2' : 'hover:bg-subtle')}>
                  <button
                    type="button"
                    className="w-full text-left px-2.5 py-2 pr-14 text-[12.5px] truncate block"
                    aria-current={c.id === activeId}
                    onClick={() => {
                      select(c.id);
                      setSidebar(false);
                    }}
                  >
                    {c.title}
                  </button>
                  {!c.example && (
                    <span className="absolute right-1 top-1/2 -translate-y-1/2 flex opacity-0 group-hover:opacity-100 focus-within:opacity-100">
                      <button type="button" className="msg-action" aria-label={`Rename ${c.title}`} onClick={() => setEditing(c.id)}>
                        <LuPencil size={13} />
                      </button>
                      <button type="button" className="msg-action hover:!text-bad" aria-label={`Delete ${c.title}`} onClick={() => remove(c.id)}>
                        <LuTrash2 size={13} />
                      </button>
                    </span>
                  )}
                </div>
              ),
            )}
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-line grid gap-2">
        <div className="flex items-center gap-2 text-[11.5px]">
          <span className={cn('w-2 h-2 rounded-full', cfg === null ? 'bg-fg-3 animate-pulse' : live ? 'bg-ok' : 'bg-warn')} />
          <span className="text-fg-2 truncate">{cfg === null ? 'Checking AI server…' : live ? `Live · ${providers.map((p) => p.label).join(', ')}` : 'Demo mode · AI not connected'}</span>
        </div>
        <button type="button" className="btn btn-ghost h-8 justify-start px-2 text-[12px]" onClick={() => useOS.getState().openApp('projects', { project: 'neelabh-ai' })}>
          <LuBookOpen size={14} /> How it works
        </button>
      </div>
    </aside>
  );

  return (
    <div ref={rootRef} data-os-theme={themeAttr} className="h-full flex bg-win text-fg relative @container" style={{ background: 'var(--win)', ['--accent' as string]: ACCENTS[accent][themeAttr] }}>
      {!mobile && <div className="hidden @[820px]:flex">{sidebarEl}</div>}
      {sidebar && (
        <div className="absolute inset-0 z-30 flex" style={{ animation: 'fade 0.15s' }}>
          <div className="bg-win shadow-2xl" style={{ animation: 'drawer-in 0.22s cubic-bezier(0.1,0.9,0.2,1)' }}>
            {sidebarEl}
          </div>
          <button type="button" aria-label="Close sidebar" className="flex-1 bg-black/40" onClick={() => setSidebar(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-line relative">
          <button type="button" className={cn('tb-btn h-8 min-w-8', !mobile && '@[820px]:hidden')} aria-label="Show conversations" onClick={() => setSidebar(true)}>
            <LuPanelLeft size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-semibold truncate">{active?.title ?? 'New chat'}</div>
            {active?.example && <div className="text-[11px] text-warn">Pre-written example — not generated by a model</div>}
          </div>
          {live && (
            <label className="hidden @[560px]:block">
              <span className="sr-only">Model</span>
              <select
                className="field h-8 w-auto max-w-[240px] text-[12.5px]"
                value={`${settings.provider}::${settings.model}`}
                onChange={(e) => {
                  const [provider, model] = e.target.value.split('::');
                  setSettings((s) => ({ ...s, provider, model }));
                }}
                disabled={busy}
              >
                {providers.map((p) => (
                  <optgroup key={p.id} label={p.label}>
                    {p.models.map((m) => (
                      <option key={m} value={`${p.id}::${m}`}>
                        {m}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
          <button type="button" data-ai-settings className="tb-btn h-8 min-w-8" aria-label="Chat settings" aria-expanded={showSettings} onClick={() => setShowSettings((v) => !v)}>
            <LuSlidersHorizontal size={16} />
          </button>
          <button type="button" className="tb-btn h-8 min-w-8" aria-label="Clear conversation" title="Clear conversation" disabled={!active || active.example || !active.messages.length || busy} style={{ opacity: !active || active.example || !active.messages.length || busy ? 0.35 : 1 }} onClick={() => active && clear(active.id)}>
            <LuEraser size={16} />
          </button>

          {showSettings && (
            <div className="absolute right-3 top-[calc(100%+6px)] z-20 w-[min(320px,calc(100%-24px))] acrylic-strong rounded-lg p-4 grid gap-4" style={{ boxShadow: 'var(--shadow-flyout)', animation: 'pop 0.16s' }} role="dialog" aria-label="Chat settings panel" data-ai-settings>
              {live && (
                <label className="grid gap-1.5 @[560px]:hidden">
                  <span className="text-[12.5px] font-medium">Model</span>
                  <select
                    className="field h-8 text-[12.5px]"
                    value={`${settings.provider}::${settings.model}`}
                    onChange={(e) => {
                      const [provider, model] = e.target.value.split('::');
                      setSettings((s) => ({ ...s, provider, model }));
                    }}
                  >
                    {providers.map((p) => (
                      <optgroup key={p.id} label={p.label}>
                        {p.models.map((m) => (
                          <option key={m} value={`${p.id}::${m}`}>
                            {m}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              )}
              <div className="grid gap-1.5">
                <div className="flex justify-between text-[12.5px]">
                  <label htmlFor="ai-temp" className="font-medium">
                    Creativity (temperature)
                  </label>
                  <span className="tabular-nums text-fg-2">{settings.temperature.toFixed(1)}</span>
                </div>
                <input
                  id="ai-temp"
                  type="range"
                  min={0}
                  max={1.2}
                  step={0.1}
                  value={settings.temperature}
                  className="slider"
                  style={{ ['--pct' as string]: `${(settings.temperature / 1.2) * 100}%` }}
                  onChange={(e) => setSettings((s) => ({ ...s, temperature: Number(e.target.value) }))}
                />
                <div className="flex justify-between text-[11px] text-fg-3">
                  <span>Precise</span>
                  <span>Balanced</span>
                  <span>Creative</span>
                </div>
              </div>
              <div className="grid gap-1.5">
                <span className="text-[12.5px] font-medium">Chat theme</span>
                <Segmented
                  value={settings.theme}
                  onChange={(theme) => setSettings((s) => ({ ...s, theme }))}
                  label="Chat theme"
                  options={[
                    { value: 'system', label: 'System' },
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                  ]}
                />
              </div>
              {!live && <p className="text-[11.5px] text-fg-3">Model choice appears once the AI server has a provider configured.</p>}
            </div>
          )}
        </div>

        {/* Status banner */}
        {cfg && !cfg.ok && (
          <div className="mx-3 mt-3 card px-3.5 py-2.5 flex flex-wrap items-center gap-2.5 text-[12.5px]" role="status">
            <LuInfo size={16} className="text-warn shrink-0" />
            <span className="flex-1 min-w-[200px]">
              <b className="font-semibold">Demo mode.</b> {cfg.reason === 'not-configured' ? 'The AI server is up, but no model provider key is set.' : 'Live AI isn’t connected on this deployment.'} Messages won’t be answered; the sidebar examples are pre-written.
            </span>
            <button type="button" className="btn h-7 text-[12px] px-2.5" onClick={() => void checkConfig()}>
              <LuRefreshCw size={13} /> Check again
            </button>
          </div>
        )}

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 scroll-area relative"
          onScroll={(e) => {
            const el = e.currentTarget;
            setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 60);
          }}
          role="log"
          aria-live="polite"
          aria-busy={busy}
        >
          {!active || !active.messages.length ? (
            <div className="max-w-[720px] mx-auto px-5 py-10 flex flex-col items-center text-center" style={{ animation: 'fade 0.25s' }}>
              <div className="relative">
                <div className="absolute inset-0 blur-2xl opacity-60" style={{ background: 'linear-gradient(135deg,#38bdf8,#a855f7)' }} />
                <div className="relative">
                  <AIAvatar size={56} />
                </div>
              </div>
              <h1 className="text-[24px] font-semibold mt-5" style={{ fontFamily: 'var(--font-display)' }}>
                How can I help?
              </h1>
              <p className="text-[13px] text-fg-2 mt-1.5 max-w-[480px]">Ask about code, AI/ML, maths or Neelabh’s work. Neelabh AI is a custom assistant running on hosted language models through a secure backend — not a newly trained model.</p>
              <div className="grid grid-cols-1 @[560px]:grid-cols-2 gap-2.5 w-full mt-7 text-left">
                {SUGGESTIONS.map((s) => (
                  <button key={s.title} type="button" className="card card-hover lift p-3.5" onClick={() => send(s.prompt)} disabled={busy}>
                    <div className="text-[12.5px] font-semibold">{s.title}</div>
                    <div className="text-[12px] text-fg-2 mt-0.5 line-clamp-2">{s.prompt}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-[780px] mx-auto px-4 @[640px]:px-6 py-6 flex flex-col gap-6">
              {active.messages.map((m, i) => (
                <MessageRow key={m.id} m={m} isLast={i === active.messages.length - 1} canRegenerate={live && !active.example && m.id === lastAssistant?.id && !busy} onRegenerate={regenerate} onRetry={regenerate} />
              ))}
            </div>
          )}
        </div>

        {!atBottom && active?.messages.length ? (
          <button
            type="button"
            className="absolute left-1/2 -translate-x-1/2 bottom-[120px] z-10 h-8 px-3 rounded-full acrylic-strong text-[12px] flex items-center gap-1.5"
            style={{ boxShadow: 'var(--shadow-flyout)' }}
            onClick={() => {
              setAtBottom(true);
              scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
            }}
          >
            <LuArrowDown size={14} /> Jump to latest
          </button>
        ) : null}

        {/* Composer */}
        <div className="px-3 @[640px]:px-6 pb-3 pt-2">
          <form
            className="max-w-[780px] mx-auto"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <div className="rounded-2xl border border-line-strong bg-card-2 focus-within:border-accent transition-colors flex items-end gap-2 p-2 pl-4" style={{ boxShadow: '0 8px 24px rgb(0 0 0 / 0.12)' }}>
              <textarea
                ref={inputRef}
                id="ai-composer"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onComposerKey}
                placeholder={live ? 'Message Neelabh AI' : 'Message Neelabh AI (demo mode — not connected)'}
                className="flex-1 min-w-0 resize-none bg-transparent outline-none text-[14px] leading-6 py-1.5 max-h-[220px] placeholder:text-fg-3"
                aria-label="Message"
                maxLength={limit}
              />
              {busy ? (
                <button type="button" className="w-9 h-9 rounded-xl grid place-items-center bg-fg text-win shrink-0" aria-label="Stop generating" onClick={stop}>
                  <LuSquare size={14} fill="currentColor" />
                </button>
              ) : (
                <button type="submit" className="w-9 h-9 rounded-xl grid place-items-center bg-accent text-on-accent shrink-0 disabled:opacity-40" aria-label="Send message" disabled={!input.trim()}>
                  <LuSend size={16} />
                </button>
              )}
            </div>
            <div className="flex justify-between gap-3 text-[11px] text-fg-3 mt-1.5 px-1">
              <span>{mobile ? 'AI can make mistakes. Check important information.' : 'Enter to send · Shift+Enter for a new line · AI can make mistakes.'}</span>
              {input.length > limit * 0.8 && <span className="tabular-nums">{input.length}/{limit}</span>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
