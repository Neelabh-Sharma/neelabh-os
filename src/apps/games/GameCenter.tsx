import { lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { LuHouse, LuPlay, LuChevronLeft, LuKeyboard, LuHand, LuTrophy, LuGamepad2, LuInfo, LuFlame } from 'react-icons/lu';
import type { AppProps } from '../registry';
import { records, formatTime, type GameId } from './scores';
import { AppLoading } from '../../components/ui';
import { cn } from '../../lib/utils';

const GAMES = {
  snake: lazy(() => import('./Snake')),
  '2048': lazy(() => import('./Game2048')),
  tictactoe: lazy(() => import('./TicTacToe')),
  memory: lazy(() => import('./Memory')),
} satisfies Record<GameId, unknown>;

interface GameInfo {
  id: GameId;
  name: string;
  genre: string;
  blurb: string;
  difficulty: 1 | 2 | 3;
  difficultyLabel: string;
  controls: ('keyboard' | 'touch')[];
  gradient: string;
  best: (r: ReturnType<typeof records.get>) => string | null;
}

const INFO: GameInfo[] = [
  {
    id: 'snake',
    name: 'Snake',
    genre: 'Arcade',
    blurb: 'Steer the snake, eat to grow and keep clear of the walls and your own tail. It speeds up as you score.',
    difficulty: 2,
    difficultyLabel: 'Medium',
    controls: ['keyboard', 'touch'],
    gradient: 'linear-gradient(135deg, #0f3d3a, #0b1f33 60%, #1b1240)',
    best: (r) => (r.best.snake != null ? `${r.best.snake} pts` : null),
  },
  {
    id: '2048',
    name: '2048',
    genre: 'Puzzle',
    blurb: 'Slide numbered tiles and merge equal pairs. Reach the 2048 tile — then keep going for a higher score.',
    difficulty: 3,
    difficultyLabel: 'Hard',
    controls: ['keyboard', 'touch'],
    gradient: 'linear-gradient(135deg, #3b1d6e, #1c1640 55%, #4a1238)',
    best: (r) => (r.best['2048'] != null ? `${r.best['2048']} pts` : null),
  },
  {
    id: 'tictactoe',
    name: 'Tic-Tac-Toe',
    genre: 'Strategy',
    blurb: 'Play a friend on one device or take on the computer at Easy, Medium or an unbeatable Hard.',
    difficulty: 1,
    difficultyLabel: 'Easy – Hard',
    controls: ['keyboard', 'touch'],
    gradient: 'linear-gradient(135deg, #0b2a4a, #121a3a 55%, #3a1236)',
    best: (r) => {
      const w = (['easy', 'medium', 'hard'] as const).map((l) => r.best[`tictactoe-wins-${l}`] ?? 0);
      const total = w[0] + w[1] + w[2];
      return total ? `${total} win${total === 1 ? '' : 's'} vs CPU` : null;
    },
  },
  {
    id: 'memory',
    name: 'Memory',
    genre: 'Cards',
    blurb: 'Flip cards two at a time and find every matching pair in as few moves and as little time as you can.',
    difficulty: 1,
    difficultyLabel: 'Easy – Hard',
    controls: ['touch'],
    gradient: 'linear-gradient(135deg, #3a1650, #1a1238 55%, #0e2a44)',
    best: (r) => {
      const t = r.best['memory-time-easy'] ?? r.best['memory-time-medium'] ?? r.best['memory-time-hard'];
      return t != null ? `${formatTime(t)} best` : null;
    },
  },
];
const byId = Object.fromEntries(INFO.map((g) => [g.id, g])) as Record<GameId, GameInfo>;
const isGame = (v?: string): v is GameId => !!v && v in byId;

function useRecords() {
  return useSyncExternalStore(
    records.subscribe,
    () => localStorageSnapshot(),
    () => '{}',
  );
}
function localStorageSnapshot() {
  try {
    return window.localStorage.getItem('neelabh-os:games') ?? '{}';
  } catch {
    return '{}';
  }
}

/** Original cover art for each game, drawn in SVG. */
export function GameArt({ id, className }: { id: GameId; className?: string }) {
  const art: Record<GameId, ReactNode> = {
    snake: (
      <>
        {Array.from({ length: 8 }, (_, y) => Array.from({ length: 12 }, (_, x) => (x + y) % 2 === 0 && <rect key={`${x}-${y}`} x={x * 10} y={y * 10} width="10" height="10" fill="#fff" opacity="0.03" />))}
        <path d="M14 55 H44 V35 H74 V22 H92" stroke="#3fd6c6" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="92" cy="22" r="5.5" fill="#fff" />
        <circle cx="94" cy="20.5" r="1.3" fill="#0d1020" />
        <circle cx="104" cy="56" r="4.5" fill="#f472b6" />
        <circle cx="104" cy="56" r="10" fill="#f472b6" opacity="0.18" />
      </>
    ),
    '2048': (
      <>
        {[
          [18, 12, '#5b4bd6', '8'],
          [62, 12, '#a855f7', '64'],
          [18, 44, '#db2777', '256'],
          [62, 44, '#f59e0b', '2048'],
        ].map(([x, y, c, t]) => (
          <g key={String(t)}>
            <rect x={x as number} y={y as number} width="40" height="28" rx="6" fill={c as string} />
            <text x={(x as number) + 20} y={(y as number) + 19} textAnchor="middle" fontSize={String(t).length > 3 ? 11 : 13} fontWeight="700" fill={t === '2048' ? '#1a1200' : '#fff'} fontFamily="Segoe UI, Inter, sans-serif">
              {t}
            </text>
          </g>
        ))}
      </>
    ),
    tictactoe: (
      <>
        <path d="M47 10 V70 M73 10 V70 M30 30 H90 M30 50 H90" stroke="#fff" strokeOpacity="0.25" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M33 14 L43 26 M43 14 L33 26" stroke="#4cc2ff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="40" r="6.5" stroke="#f472b6" strokeWidth="4" fill="none" />
        <path d="M77 54 L87 66 M87 54 L77 66" stroke="#4cc2ff" strokeWidth="4" strokeLinecap="round" />
        <path d="M33 54 L43 66 M43 54 L33 66" stroke="#4cc2ff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="82" cy="20" r="6.5" stroke="#f472b6" strokeWidth="4" fill="none" />
        <path d="M30 60 L90 20" stroke="#ffd166" strokeWidth="2" strokeDasharray="3 4" opacity="0.6" />
      </>
    ),
    memory: (
      <>
        <g transform="rotate(-12 40 44)">
          <rect x="24" y="18" width="30" height="42" rx="5" fill="#2a1650" stroke="#fff" strokeOpacity="0.22" />
          <path d="M39 33 l2.4 4.8 5.3.8-3.8 3.7.9 5.2-4.8-2.5-4.8 2.5.9-5.2-3.8-3.7 5.3-.8z" fill="#fff" opacity="0.22" />
        </g>
        <g>
          <rect x="45" y="14" width="30" height="42" rx="5" fill="#f4f2ff" />
          <path d="M60 25 l8 10 -8 10 -8 -10z" fill="#a855f7" />
        </g>
        <g transform="rotate(12 84 44)">
          <rect x="68" y="18" width="30" height="42" rx="5" fill="#f4f2ff" />
          <path d="M83 29 l8 10 -8 10 -8 -10z" fill="#a855f7" />
        </g>
        <path d="M58 66 q12 8 24 0" stroke="#34d399" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="70" cy="70" r="0" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 120 80" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {art[id]}
    </svg>
  );
}

function DifficultyMeter({ level, label }: { level: 1 | 2 | 3; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-fg-2" title={`Difficulty: ${label}`}>
      <span className="flex gap-[3px]" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className="w-1.5 h-3 rounded-sm" style={{ background: i <= level ? (level === 3 ? '#f472b6' : level === 2 ? '#fbbf24' : '#34d399') : 'var(--subtle-2)' }} />
        ))}
      </span>
      {label}
    </span>
  );
}

function Controls({ c }: { c: GameInfo['controls'] }) {
  return (
    <span className="inline-flex gap-1.5 text-fg-3" aria-label={`Controls: ${c.join(', ')}`}>
      {c.includes('keyboard') && <LuKeyboard size={14} />}
      {c.includes('touch') && <LuHand size={14} />}
    </span>
  );
}

export default function GameCenter({ params, nonce, mobile }: AppProps) {
  const [current, setCurrent] = useState<GameId | null>(isGame(params.game) ? params.game : null);
  const raw = useRecords();
  const rec = (() => {
    try {
      return { best: {}, plays: {}, ...JSON.parse(raw) } as ReturnType<typeof records.get>;
    } catch {
      return records.get();
    }
  })();

  useEffect(() => {
    if (nonce > 0 && isGame(params.game)) setCurrent(params.game);
  }, [nonce, params.game]);

  const featured = byId[rec.last && isGame(rec.last) ? rec.last : 'snake'];
  const totalPlays = Object.values(rec.plays).reduce((a, b) => a + (b ?? 0), 0);
  const Game = current ? GAMES[current] : null;

  return (
    <div className="h-full flex @container">
      {/* Rail */}
      <nav className="hidden @[760px]:flex flex-col w-52 shrink-0 p-3 gap-0.5 border-r border-line" aria-label="Games">
        <div className="flex items-center gap-2.5 px-2.5 py-2 mb-2">
          <span className="w-8 h-8 rounded-lg grid place-items-center text-white" style={{ background: 'linear-gradient(135deg,#f472b6,#7c3aed)' }}>
            <LuGamepad2 size={18} />
          </span>
          <span className="text-[14px] font-semibold">Game Center</span>
        </div>
        <button type="button" className="nav-item" aria-current={!current} onClick={() => setCurrent(null)}>
          <LuHouse size={16} className="text-fg-2" /> Home
        </button>
        <div className="text-[11px] uppercase tracking-wider text-fg-3 font-semibold px-2.5 pt-3 pb-1">Library</div>
        {INFO.map((g) => (
          <button key={g.id} type="button" className="nav-item" aria-current={current === g.id} onClick={() => setCurrent(g.id)}>
            <span className="w-6 h-5 rounded overflow-hidden shrink-0" style={{ background: g.gradient }}>
              <GameArt id={g.id} className="w-full h-full" />
            </span>
            {g.name}
          </button>
        ))}
        <div className="mt-auto card p-3 text-[11.5px] text-fg-3 flex gap-2">
          <LuInfo size={14} className="shrink-0 mt-0.5" /> Scores and records are saved in this browser only.
        </div>
      </nav>

      <div className="flex-1 min-w-0 flex flex-col">
        {current && Game ? (
          <div key={current} className="flex-1 min-h-0 flex flex-col" style={{ animation: 'flyout-right 0.22s cubic-bezier(0.1,0.9,0.2,1)' }}>
            <div className="flex items-center gap-2 px-3 py-2 border-b border-line">
              <button type="button" className="btn btn-ghost h-8 px-2" aria-label="Back to games" onClick={() => setCurrent(null)}>
                <LuChevronLeft size={16} /> {mobile ? '' : 'Games'}
              </button>
              <span className="w-7 h-6 rounded overflow-hidden" style={{ background: byId[current].gradient }}>
                <GameArt id={current} className="w-full h-full" />
              </span>
              <h2 className="text-[14px] font-semibold">{byId[current].name}</h2>
              <span className="ml-auto">
                <DifficultyMeter level={byId[current].difficulty} label={byId[current].difficultyLabel} />
              </span>
            </div>
            <div className="flex-1 min-h-0">
              <Suspense fallback={<AppLoading id="games" />}>
                <Game />
              </Suspense>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 scroll-area p-5 flex flex-col gap-6" style={{ animation: 'fade 0.2s' }}>
            {/* Hero */}
            <section className="relative rounded-2xl overflow-hidden min-h-[220px] flex" style={{ background: featured.gradient, boxShadow: '0 20px 50px rgb(0 0 0 / 0.3)' }}>
              <GameArt id={featured.id} className="absolute right-0 top-0 h-full w-[62%] opacity-90" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgb(8 8 20 / 0.92) 0%, rgb(8 8 20 / 0.65) 45%, transparent 75%)' }} />
              <div className="relative p-6 @[640px]:p-8 flex flex-col justify-end gap-3 text-white max-w-[440px]">
                <span className="inline-flex items-center gap-1.5 w-fit text-[11px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                  <LuFlame size={12} className="text-[#f472b6]" /> {rec.last ? 'Jump back in' : 'Featured'}
                </span>
                <h1 className="text-[34px] @[640px]:text-[42px] font-extrabold leading-none tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                  {featured.name}
                </h1>
                <p className="text-[13px] text-white/75">{featured.blurb}</p>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <button type="button" className="btn btn-accent h-10 px-5 rounded-full" onClick={() => setCurrent(featured.id)}>
                    <LuPlay size={16} /> Play {featured.name}
                  </button>
                  <span className="text-[12.5px] text-white/70">{featured.best(rec) ? `Your best: ${featured.best(rec)}` : 'No record yet'}</span>
                </div>
              </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-2 @[640px]:grid-cols-4 gap-3">
              {[
                { k: 'Games played', v: String(totalPlays) },
                { k: 'Snake best', v: rec.best.snake != null ? String(rec.best.snake) : '—' },
                { k: '2048 best', v: rec.best['2048'] != null ? String(rec.best['2048']) : '—' },
                { k: 'Memory (easy) best', v: rec.best['memory-time-easy'] != null ? formatTime(rec.best['memory-time-easy']) : '—' },
              ].map((s) => (
                <div key={s.k} className="card p-3.5">
                  <div className="text-[22px] font-bold tabular-nums leading-tight">{s.v}</div>
                  <div className="text-[11.5px] text-fg-2">{s.k}</div>
                </div>
              ))}
            </section>

            {/* Library */}
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-[14px] font-semibold">Library</h2>
                <span className="text-[11.5px] text-fg-3">{INFO.length} games · records saved in this browser</span>
              </div>
              <div className="grid gap-3 grid-cols-1 @[560px]:grid-cols-2 @[980px]:grid-cols-4">
                {INFO.map((g) => {
                  const best = g.best(rec);
                  return (
                    <button key={g.id} type="button" onClick={() => setCurrent(g.id)} className="card lift text-left overflow-hidden group flex flex-col">
                      <div className="relative aspect-[16/9] overflow-hidden" style={{ background: g.gradient }}>
                        <GameArt id={g.id} className="absolute inset-0 w-full h-full transition-transform duration-300 group-hover:scale-[1.06]" />
                        <span className="absolute top-2 left-2 text-[10.5px] font-semibold uppercase tracking-wider text-white/85 px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-sm">{g.genre}</span>
                        <span className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-accent text-on-accent grid place-items-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                          <LuPlay size={16} />
                        </span>
                      </div>
                      <div className="p-3.5 flex flex-col gap-2 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold">{g.name}</span>
                          <Controls c={g.controls} />
                        </div>
                        <p className="text-[12px] text-fg-2 line-clamp-2">{g.blurb}</p>
                        <div className="flex items-center justify-between gap-2 mt-auto pt-1">
                          <DifficultyMeter level={g.difficulty} label={g.difficultyLabel} />
                          <span className={cn('text-[11.5px] inline-flex items-center gap-1', best ? 'text-fg' : 'text-fg-3')}>
                            <LuTrophy size={12} className={best ? 'text-warn' : ''} /> {best ?? 'No record'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
