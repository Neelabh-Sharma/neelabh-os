import { useEffect, useRef, useState, version as reactVersion, type ReactNode, type KeyboardEvent as RKeyboardEvent } from 'react';
import type { AppProps } from './registry';
import { useOS, WALLPAPERS } from '../store/os';
import { APP_META, type AppId } from './meta';
import { profile, skills, experience, education, achievements } from '../data/profile';
import { projects } from '../data/projects';
import { openExternal, formatDuration, parseUA } from '../lib/utils';
import { config } from '../config';

const PROMPT_USER = 'neelabh@portfolio';

interface Line {
  id: number;
  node: ReactNode;
}

const COMMANDS: Record<string, string> = {
  help: 'List available commands',
  about: 'Who I am, in a paragraph',
  whoami: 'Name and title',
  skills: 'Technical skills by category',
  projects: 'List projects · `projects <n>` opens one',
  experience: 'Professional experience',
  education: 'Education and achievements',
  contact: 'Ways to reach me',
  resume: 'Open the resume viewer',
  github: 'Open GitHub profile in a new tab',
  linkedin: 'Open LinkedIn profile in a new tab',
  neofetch: 'System summary',
  ai: 'Open Neelabh AI Studio · `ai <question>` asks it',
  games: 'Open the Game Center · `games snake`',
  open: 'Open an app · `open projects`',
  theme: 'Switch theme · `theme light` / `theme dark`',
  wallpaper: 'Next wallpaper · `wallpaper tide`',
  ls: 'List files',
  cat: 'Print a file · `cat about.txt`',
  echo: 'Print text',
  date: 'Current date and time',
  history: 'Command history',
  clear: 'Clear the screen (Ctrl+L)',
  exit: 'Close the terminal',
};
const HIDDEN = ['cls', 'pwd', 'uname', 'sudo', 'cd', 'hello', 'hi', 'man', 'whoareyou'];
const FILES = ['about.txt', 'skills.txt', 'experience.txt', 'education.txt', 'contact.txt'];
const APP_NAMES = Object.keys(APP_META) as AppId[];

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

const K = ({ children }: { children: ReactNode }) => <span className="c-key">{children}</span>;
const M = ({ children }: { children: ReactNode }) => <span className="c-mut">{children}</span>;
const H = ({ children }: { children: ReactNode }) => <span className="c-head">{children}</span>;
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
    {children}
  </a>
);

const LOGO = [
  '  ▄▄▄▄▄▄▄▄  ▄▄▄▄▄▄▄▄',
  '  ████████  ████████',
  '  ████████  ████████',
  '  ▀▀▀▀▀▀▀▀  ▀▀▀▀▀▀▀▀',
  '  ▄▄▄▄▄▄▄▄  ▄▄▄▄▄▄▄▄',
  '  ████████  ████████',
  '  ████████  ████████',
  '  ▀▀▀▀▀▀▀▀  ▀▀▀▀▀▀▀▀',
];

function Neofetch() {
  const s = useOS.getState();
  const ua = parseUA();
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const rows: [string, string][] = [
    ['OS', 'NeelabhOS 11 (web edition)'],
    ['Host', `${ua.browser} ${ua.version} on ${ua.os}`.trim()],
    ['Kernel', `React ${reactVersion} · TypeScript`],
    ['Uptime', formatDuration(Date.now() - s.bootedAt)],
    ['Shell', 'nsh 1.0'],
    ['Resolution', `${window.screen.width}x${window.screen.height} @${window.devicePixelRatio}x`],
    ['Theme', `Fluent ${s.theme === 'dark' ? 'Dark' : 'Light'} · ${s.accent}`],
    ['CPU', navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} logical cores` : 'Not reported'],
    ...(mem ? ([['Memory', `≥ ${mem} GB (reported by browser)`]] as [string, string][]) : []),
    ['Role', 'Full Stack · AI/ML · Systems'],
  ];
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2 my-1">
      <pre className="m-0 leading-[1.15] text-[#4cc2ff] select-none" aria-hidden="true">
        {LOGO.join('\n')}
      </pre>
      <div>
        <div>
          <span className="c-cmd font-semibold">neelabh</span>@<span className="c-cmd font-semibold">portfolio</span>
        </div>
        <div className="c-mut">{'-'.repeat(17)}</div>
        {rows.map(([k, v]) => (
          <div key={k}>
            <K>{k}</K>: {v}
          </div>
        ))}
        <div className="flex mt-1.5" aria-hidden="true">
          {['#484f58', '#ff7b72', '#7ee787', '#e3b341', '#79c0ff', '#d2a8ff', '#a5d6ff', '#f0f6fc'].map((c) => (
            <span key={c} style={{ background: c, width: 22, height: 14, display: 'inline-block' }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Help() {
  return (
    <div>
      <div className="mb-1">
        <H>Available commands</H>
      </div>
      <div className="grid gap-x-4" style={{ gridTemplateColumns: 'max-content 1fr' }}>
        {Object.entries(COMMANDS).map(([c, d]) => (
          <div key={c} className="contents">
            <span className="c-cmd">{c}</span>
            <span className="c-mut">{d}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 c-mut">Tips: ↑/↓ history · Tab completes · Ctrl+L clears · Ctrl+C cancels</div>
    </div>
  );
}

function aboutText() {
  return (
    <div className="grid gap-1.5 max-w-[80ch]">
      <div>
        <H>{profile.name}</H> — <span className="c-acc">{profile.title}</span>
      </div>
      {profile.summary.map((p) => (
        <div key={p}>{p}</div>
      ))}
    </div>
  );
}

function skillsText() {
  return (
    <div className="grid gap-0.5">
      {skills.map((g) => (
        <div key={g.id}>
          <K>{g.label.padEnd(15, ' ')}</K> <span className="c-str">{g.items.join(', ')}</span>
        </div>
      ))}
    </div>
  );
}

function experienceText() {
  return (
    <div className="grid gap-1">
      {experience.map((x) => (
        <div key={x.company}>
          <H>{x.role}</H> @ <span className="c-acc">{x.company}</span> <M>({x.period})</M>
          {x.points.map((p) => (
            <div key={p}>
              <span className="c-cmd">  ▸</span> {p}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function educationText() {
  return (
    <div className="grid gap-1">
      {education.map((e) => (
        <div key={e.degree}>
          <H>{e.degree}</H>
          <div>
            {'  '}
            {e.school} <M>· {e.period}</M>
          </div>
        </div>
      ))}
      {achievements.map((a) => (
        <div key={a.title}>
          <span className="c-warn">★</span> {a.title} <M>— {a.detail}</M>
        </div>
      ))}
    </div>
  );
}

function contactText() {
  return (
    <div className="grid gap-0.5">
      {config.contactEmail && (
        <div>
          <K>{'email'.padEnd(10)}</K> <A href={`mailto:${config.contactEmail}`}>{config.contactEmail}</A>
        </div>
      )}
      <div>
        <K>{'linkedin'.padEnd(10)}</K> <A href={profile.links.linkedin}>{profile.links.linkedin.replace('https://', '')}</A>
      </div>
      <div>
        <K>{'github'.padEnd(10)}</K> <A href={profile.links.github}>{profile.links.github.replace('https://', '')}</A>
      </div>
      <div>
        <K>{'portfolio'.padEnd(10)}</K> <A href={profile.links.portfolio}>{profile.links.portfolio.replace('https://', '')}</A>
      </div>
      <div className="mt-1 c-mut">Run `open contact` to send a message.</div>
    </div>
  );
}

const FILE_CONTENT: Record<string, () => ReactNode> = {
  'about.txt': aboutText,
  'skills.txt': skillsText,
  'experience.txt': experienceText,
  'education.txt': educationText,
  'contact.txt': contactText,
};

function Highlighted({ text }: { text: string }) {
  const m = text.match(/^(\s*)(\S*)(.*)$/s)!;
  const cmd = m[2].toLowerCase();
  const known = cmd in COMMANDS || HIDDEN.includes(cmd);
  return (
    <>
      {m[1]}
      <span className={cmd ? (known ? 'c-cmd' : 'c-bad') : ''}>{m[2]}</span>
      <span className="c-str">{m[3]}</span>
    </>
  );
}

function Prompt() {
  return (
    <span className="select-none">
      <span className="c-cmd font-semibold">{PROMPT_USER}</span>
      <span className="c-mut">:</span>
      <span className="c-key">~</span>
      <span className="c-mut">$ </span>
    </span>
  );
}

export default function Terminal({ mobile }: AppProps) {
  const seq = useRef(0);
  const mk = (node: ReactNode): Line => ({ id: ++seq.current, node });
  const [lines, setLines] = useState<Line[]>(() => [
    mk(
      <div>
        <div className="c-head">NeelabhOS Terminal [Version 1.0]</div>
        <div className="c-mut">Interactive portfolio shell. Type `help` to see available commands, or try `neofetch`.</div>
      </div>,
    ),
  ]);
  const [input, setInput] = useState('');
  const [cursor, setCursor] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobile) inputRef.current?.focus();
  }, [mobile]);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const print = (...nodes: ReactNode[]) => setLines((l) => [...l, ...nodes.map(mk)].slice(-400));

  const run = (raw: string) => {
    const echo = (
      <div>
        <Prompt />
        <Highlighted text={raw} />
      </div>
    );
    const trimmed = raw.trim();
    if (!trimmed) return print(echo);
    setHistory((h) => (h[h.length - 1] === trimmed ? h : [...h, trimmed].slice(-100)));
    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(' ');
    const s = useOS.getState();

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([]);
      return;
    }

    let out: ReactNode = null;
    switch (cmd) {
      case 'help':
      case 'man':
        out = <Help />;
        break;
      case 'about':
        out = aboutText();
        break;
      case 'whoami':
        out = (
          <div>
            <H>{profile.name}</H>
            <div className="c-acc">{profile.title}</div>
          </div>
        );
        break;
      case 'skills':
        out = skillsText();
        break;
      case 'projects': {
        if (arg) {
          const n = Number(arg);
          const p = Number.isInteger(n) && n >= 1 ? projects[n - 1] : projects.find((x) => x.id === arg.toLowerCase() || x.name.toLowerCase().startsWith(arg.toLowerCase()));
          if (!p) {
            out = <span className="c-bad">projects: no project “{arg}”. Run `projects` to list them.</span>;
            break;
          }
          s.openApp('projects', { project: p.id });
          out = (
            <span>
              Opening <span className="c-acc">{p.name}</span> in Projects…
            </span>
          );
          break;
        }
        out = (
          <div className="grid gap-1">
            {projects.map((p, i) => (
              <div key={p.id}>
                <span className="c-warn">[{i + 1}]</span> <H>{p.name}</H> <M>— {p.tagline}</M>
                <div>
                  {'    '}
                  <span className="c-str">{p.tech.join(' · ')}</span>
                  {p.metric && <span className="c-cmd"> ({p.metric.value} {p.metric.label.toLowerCase()})</span>}
                </div>
              </div>
            ))}
            <div className="c-mut">Run `projects 1` to open one.</div>
          </div>
        );
        break;
      }
      case 'experience':
        out = experienceText();
        break;
      case 'education':
        out = educationText();
        break;
      case 'contact':
        out = contactText();
        break;
      case 'resume':
        s.openApp('resume');
        out = <span>Opening the resume viewer…</span>;
        break;
      case 'github':
        openExternal(profile.links.github);
        out = (
          <span>
            Opening <A href={profile.links.github}>github.com/Neelabh-Sharma</A> in a new tab…
          </span>
        );
        break;
      case 'linkedin':
        openExternal(profile.links.linkedin);
        out = (
          <span>
            Opening <A href={profile.links.linkedin}>linkedin.com/in/-neelabh-sharma</A> in a new tab…
          </span>
        );
        break;
      case 'ai':
        s.openApp('ai', arg ? { prompt: arg } : undefined);
        out = (
          <span>
            Opening <span className="c-acc">Neelabh AI Studio</span>…{arg ? <M> Your question is ready in the message box — press Enter to send.</M> : null}
          </span>
        );
        break;
      case 'games': {
        const g = ['snake', '2048', 'tictactoe', 'memory'].find((x) => x === arg.toLowerCase().replace(/[^a-z0-9]/g, ''));
        if (arg && !g) {
          out = <span className="c-bad">games: unknown game “{arg}”. Try snake, 2048, tictactoe or memory.</span>;
          break;
        }
        s.openApp('games', g ? { game: g } : undefined);
        out = <span>Opening the Game Center{g ? ` → ${g}` : ''}…</span>;
        break;
      }
      case 'neofetch':
        out = <Neofetch />;
        break;
      case 'date':
        out = new Date().toString();
        break;
      case 'open': {
        const target = APP_NAMES.find((a) => a === arg.toLowerCase() || APP_META[a].label.toLowerCase() === arg.toLowerCase());
        if (!target) {
          out = (
            <span>
              <span className="c-bad">open: unknown app “{arg || ''}”.</span> <M>Apps: {APP_NAMES.join(', ')}</M>
            </span>
          );
          break;
        }
        s.openApp(target);
        out = <span>Opening {APP_META[target].title}…</span>;
        break;
      }
      case 'theme': {
        const t = arg === 'light' || arg === 'dark' ? arg : s.theme === 'dark' ? 'light' : 'dark';
        s.setTheme(t);
        out = <span>Theme set to {t}.</span>;
        break;
      }
      case 'wallpaper': {
        const w = WALLPAPERS.find((x) => x.id === arg.toLowerCase());
        if (arg && !w) {
          out = <span className="c-bad">wallpaper: choose one of {WALLPAPERS.map((x) => x.id).join(', ')}</span>;
          break;
        }
        if (w) s.setWallpaper(w.id);
        else s.cycleWallpaper();
        out = <span>Wallpaper changed to {WALLPAPERS.find((x) => x.id === useOS.getState().wallpaper)?.label}.</span>;
        break;
      }
      case 'ls':
        out = (
          <div className="flex flex-wrap gap-x-6">
            {FILES.map((f) => (
              <span key={f} className="c-str">
                {f}
              </span>
            ))}
            <span className="c-key">projects/</span>
          </div>
        );
        break;
      case 'cat':
        if (!arg) out = <span className="c-bad">cat: missing file operand. Try `cat about.txt`.</span>;
        else if (FILE_CONTENT[arg]) out = FILE_CONTENT[arg]();
        else if (arg.replace(/\/$/, '') === 'projects') out = <span className="c-bad">cat: projects: Is a directory</span>;
        else out = <span className="c-bad">cat: {arg}: No such file. Run `ls` to see files.</span>;
        break;
      case 'cd':
        out = arg && arg !== '~' && arg !== 'projects' ? <span className="c-bad">cd: no such directory: {arg}</span> : arg === 'projects' ? <span>Tip: `projects` lists them, or `open projects`.</span> : null;
        break;
      case 'pwd':
        out = '/home/neelabh';
        break;
      case 'uname':
        out = `NeelabhOS 1.0 web ${parseUA().browser} React-${reactVersion}`;
        break;
      case 'echo':
        out = arg;
        break;
      case 'history':
        out = (
          <div>
            {[...history, trimmed].map((h, i) => (
              <div key={i}>
                <M>{String(i + 1).padStart(4)}</M> {h}
              </div>
            ))}
          </div>
        );
        break;
      case 'sudo':
        out = <span className="c-warn">Nice try. This incident will be reported to the recruiter. 😉</span>;
        break;
      case 'hello':
      case 'hi':
        out = <span>Hi! 👋 Type `about` to learn about me, or `projects` to see my work.</span>;
        break;
      case 'whoareyou':
        out = <span>I’m Neelabh’s portfolio shell, running in your browser.</span>;
        break;
      case 'exit':
        print(echo);
        s.closeApp('terminal');
        return;
      default: {
        const all = [...Object.keys(COMMANDS), ...HIDDEN];
        const best = all.map((c) => [c, levenshtein(cmd, c)] as const).sort((a, b) => a[1] - b[1])[0];
        out = (
          <span>
            <span className="c-bad">nsh: command not found: {cmdRaw}</span>
            {best && best[1] <= 2 ? (
              <>
                {' '}
                — did you mean <span className="c-cmd">{best[0]}</span>?
              </>
            ) : null}{' '}
            <M>Type `help` for a list of commands.</M>
          </span>
        );
      }
    }
    print(echo, ...(out !== null && out !== '' ? [<div className="mb-1">{out}</div>] : []));
  };

  const complete = () => {
    const parts = input.split(/\s+/);
    if (parts.length === 1) {
      const opts = Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0].toLowerCase()));
      if (opts.length === 1) return setInput(`${opts[0]} `), setCursor(opts[0].length + 1);
      if (opts.length > 1)
        print(
          <div>
            <Prompt />
            <Highlighted text={input} />
          </div>,
          <div className="c-mut">{opts.join('   ')}</div>,
        );
      return;
    }
    const [c, a = ''] = [parts[0].toLowerCase(), parts[parts.length - 1]];
    const pool = c === 'open' ? APP_NAMES : c === 'cat' ? FILES : c === 'theme' ? ['dark', 'light'] : c === 'wallpaper' ? WALLPAPERS.map((w) => w.id) : c === 'projects' ? projects.map((p) => p.id) : [];
    const opts = (pool as string[]).filter((o) => o.startsWith(a.toLowerCase()));
    if (opts.length === 1) {
      const next = `${parts.slice(0, -1).join(' ')} ${opts[0]}`;
      setInput(next);
      setCursor(next.length);
    } else if (opts.length > 1) print(<div className="c-mut">{opts.join('   ')}</div>);
  };

  const onKeyDown = (e: RKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(input);
      setInput('');
      setCursor(0);
      setHIndex(null);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const i = hIndex === null ? history.length - 1 : Math.max(0, hIndex - 1);
      setHIndex(i);
      setInput(history[i]);
      setCursor(history[i].length);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIndex === null) return;
      const i = hIndex + 1;
      if (i >= history.length) {
        setHIndex(null);
        setInput('');
        setCursor(0);
      } else {
        setHIndex(i);
        setInput(history[i]);
        setCursor(history[i].length);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      e.preventDefault();
      print(
        <div>
          <Prompt />
          <Highlighted text={input} />
          <span className="c-mut">^C</span>
        </div>,
      );
      setInput('');
      setCursor(0);
    }
  };

  const syncCursor = () => setCursor(inputRef.current?.selectionStart ?? input.length);

  return (
    <div
      className="term h-full flex flex-col"
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
      }}
    >
      <div className="flex items-end gap-1 px-2 pt-1.5 bg-black/40 border-b border-white/5 shrink-0 select-none" aria-hidden="true">
        <div className="flex items-center gap-2 h-8 px-3 rounded-t-md bg-[var(--term-bg)] text-[12px] text-[#d4d7de] border border-b-0 border-white/10 -mb-px font-sans">
          <span className="c-cmd">❯</span> neelabh@portfolio: ~
        </div>
        <div className="ml-auto pb-1.5 pr-1 text-[11px] text-[#8b949e] font-sans">nsh · UTF-8</div>
      </div>
      <div ref={scrollRef} className="flex-1 min-h-0 scroll-area px-4 pt-3 pb-4 select-text" role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((l) => (
          <div key={l.id} className="whitespace-pre-wrap break-words">
            {l.node}
          </div>
        ))}
        <div className="relative whitespace-pre-wrap break-all">
          <Prompt />
          <Highlighted text={input.slice(0, cursor)} />
          <span className={focused ? 'caret' : 'caret opacity-40'} style={{ animationPlayState: focused ? 'running' : 'paused' }} />
          <span className="c-str">{input.slice(cursor)}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCursor(e.target.selectionStart ?? e.target.value.length);
              setHIndex(null);
            }}
            onKeyDown={onKeyDown}
            onKeyUp={syncCursor}
            onSelect={syncCursor}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
            aria-label="Terminal command input"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
          />
        </div>
      </div>
      {mobile && (
        <div className="flex gap-1.5 overflow-x-auto px-3 py-2 border-t border-white/10 bg-black/30 shrink-0">
          {['help', 'about', 'projects', 'skills', 'neofetch', 'contact', 'clear'].map((c) => (
            <button key={c} type="button" className="h-8 px-3 rounded-md bg-white/10 text-[12.5px] shrink-0 font-mono" onClick={() => run(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
