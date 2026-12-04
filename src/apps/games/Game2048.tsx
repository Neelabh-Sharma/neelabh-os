import { useCallback, useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent } from 'react';
import { LuRotateCcw, LuUndo2, LuTrophy, LuPlus } from 'react-icons/lu';
import { records, useBest } from './scores';
import { KEY_DIRS, useSwipe, type Dir } from './useSwipe';
import { Button } from '../../components/ui';

const SIZE = 4;
const STATE_KEY = 'neelabh-os:2048';
const MAX_UNDO = 3;

interface Tile {
  id: number;
  value: number;
  r: number;
  c: number;
  isNew?: boolean;
  merged?: boolean;
}
interface Snapshot {
  tiles: Tile[];
  score: number;
}
interface GameState extends Snapshot {
  history: Snapshot[];
  undosLeft: number;
  won: boolean;
  keepPlaying: boolean;
  over: boolean;
}

let seq = 1;

function spawn(tiles: Tile[]): Tile[] {
  const used = new Set(tiles.map((t) => t.r * SIZE + t.c));
  const free = Array.from({ length: SIZE * SIZE }, (_, i) => i).filter((i) => !used.has(i));
  if (!free.length) return tiles;
  const i = free[Math.floor(Math.random() * free.length)];
  return [...tiles, { id: seq++, value: Math.random() < 0.9 ? 2 : 4, r: Math.floor(i / SIZE), c: i % SIZE, isNew: true }];
}

function newGame(): GameState {
  return { tiles: spawn(spawn([])), score: 0, history: [], undosLeft: MAX_UNDO, won: false, keepPlaying: false, over: false };
}

/** Slides every row/column toward `dir`, merging equal neighbours once per move. */
function slide(tiles: Tile[], dir: Dir): { tiles: Tile[]; gained: number; moved: boolean } {
  const clean = tiles.map((t) => ({ ...t, isNew: false, merged: false }));
  const out: Tile[] = [];
  let gained = 0;
  let moved = false;
  const horizontal = dir === 'left' || dir === 'right';
  const reverse = dir === 'right' || dir === 'down';
  for (let line = 0; line < SIZE; line++) {
    const inLine = clean.filter((t) => (horizontal ? t.r === line : t.c === line)).sort((a, b) => (horizontal ? a.c - b.c : a.r - b.r));
    if (reverse) inLine.reverse();
    let pos = 0;
    for (let i = 0; i < inLine.length; i++) {
      const t = inLine[i];
      const next = inLine[i + 1];
      const target = reverse ? SIZE - 1 - pos : pos;
      if (next && next.value === t.value) {
        const v = t.value * 2;
        gained += v;
        out.push({ ...t, value: v, r: horizontal ? line : target, c: horizontal ? target : line, merged: true });
        moved = true;
        i++;
      } else {
        const nt = { ...t, r: horizontal ? line : target, c: horizontal ? target : line };
        if (nt.r !== t.r || nt.c !== t.c) moved = true;
        out.push(nt);
      }
      pos++;
    }
  }
  return { tiles: out, gained, moved };
}

function canMove(tiles: Tile[]) {
  if (tiles.length < SIZE * SIZE) return true;
  const grid: number[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  tiles.forEach((t) => (grid[t.r][t.c] = t.value));
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      if (c + 1 < SIZE && grid[r][c] === grid[r][c + 1]) return true;
      if (r + 1 < SIZE && grid[r][c] === grid[r + 1][c]) return true;
    }
  return false;
}

function load(): GameState {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as GameState;
      if (Array.isArray(s.tiles) && s.tiles.length) {
        seq = Math.max(seq, ...s.tiles.map((t) => t.id + 1));
        return { ...s, history: [], undosLeft: s.undosLeft ?? MAX_UNDO };
      }
    }
  } catch {
    /* ignore */
  }
  return newGame();
}

const COLORS: Record<number, [string, string]> = {
  2: ['#2a2f45', '#dfe3f5'],
  4: ['#323a5c', '#e6e9fb'],
  8: ['#5b4bd6', '#ffffff'],
  16: ['#6d4fe0', '#ffffff'],
  32: ['#8b5cf6', '#ffffff'],
  64: ['#a855f7', '#ffffff'],
  128: ['#c026d3', '#ffffff'],
  256: ['#db2777', '#ffffff'],
  512: ['#e11d48', '#ffffff'],
  1024: ['#f97316', '#ffffff'],
  2048: ['#f59e0b', '#1a1200'],
};
const colorFor = (v: number) => COLORS[v] ?? ['#fbbf24', '#1a1200'];

export default function Game2048() {
  const [state, setState] = useState<GameState>(load);
  const [best, refreshBest] = useBest('2048');
  const root = useRef<HTMLDivElement>(null);
  const played = useRef(false);

  useEffect(() => {
    try {
      const { tiles, score, won, keepPlaying, over, undosLeft } = state;
      window.localStorage.setItem(STATE_KEY, JSON.stringify({ tiles, score, won, keepPlaying, over, undosLeft }));
    } catch {
      /* ignore */
    }
    if (state.score > 0) {
      records.submit('2048', state.score);
      refreshBest();
    }
  }, [state, refreshBest]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  const move = useCallback((dir: Dir) => {
    setState((s) => {
      if (s.over || (s.won && !s.keepPlaying)) return s;
      const res = slide(s.tiles, dir);
      if (!res.moved) return s;
      if (!played.current) {
        played.current = true;
        records.play('2048');
      }
      const tiles = spawn(res.tiles);
      const won = s.won || tiles.some((t) => t.value >= 2048);
      return {
        ...s,
        tiles,
        score: s.score + res.gained,
        history: [...s.history, { tiles: s.tiles, score: s.score }].slice(-MAX_UNDO),
        won,
        over: !canMove(tiles),
      };
    });
  }, []);

  const undo = () =>
    setState((s) => {
      const prev = s.history[s.history.length - 1];
      if (!prev || s.undosLeft <= 0) return s;
      return { ...s, tiles: prev.tiles.map((t) => ({ ...t, isNew: false, merged: false })), score: prev.score, history: s.history.slice(0, -1), undosLeft: s.undosLeft - 1, over: false };
    });

  const restart = () => {
    played.current = false;
    setState(newGame());
    root.current?.focus();
  };

  const onKeyDown = (e: RKeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      }
      return;
    }
    const d = KEY_DIRS[e.key];
    if (d) {
      e.preventDefault();
      move(d);
    } else if (e.key.toLowerCase() === 'u') undo();
    else if (e.key.toLowerCase() === 'n') restart();
  };

  const swipe = useSwipe(move);
  const canUndo = state.history.length > 0 && state.undosLeft > 0;

  return (
    <div ref={root} tabIndex={0} onKeyDown={onKeyDown} className="h-full flex flex-col outline-none" aria-label="2048. Arrow keys or WASD to move tiles; U to undo.">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <div className="chip h-8 px-3 text-[13px]">
          Score <b className="text-fg tabular-nums ml-1">{state.score}</b>
        </div>
        <div className="chip h-8 px-3 text-[13px]">
          <LuTrophy size={13} className="text-warn" /> Best <b className="text-fg tabular-nums ml-1">{Math.max(best ?? 0, state.score)}</b>
        </div>
        <div className="ml-auto flex gap-1.5">
          <Button onClick={undo} disabled={!canUndo} title={`${state.undosLeft} undo${state.undosLeft === 1 ? '' : 's'} left`}>
            <LuUndo2 size={15} /> Undo <span className="text-fg-3 tabular-nums">{state.undosLeft}</span>
          </Button>
          <Button onClick={restart}>
            <LuPlus size={15} /> New game
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 px-4 pb-4">
        <div className="w-full h-full grid place-items-center" style={{ containerType: 'size' }}>
        <div className="relative aspect-square" style={{ width: 'min(460px, 100cqw, 100cqh)', touchAction: 'none', containerType: 'inline-size' }} {...swipe}>
          <div className="absolute inset-0 rounded-2xl p-[3%] grid grid-cols-4 grid-rows-4 gap-[3%]" style={{ background: '#151829', boxShadow: '0 0 0 1px rgb(255 255 255 / 0.07), 0 20px 50px rgb(0 0 0 / 0.35)' }}>
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} className="rounded-xl" style={{ background: 'rgb(255 255 255 / 0.04)' }} />
            ))}
          </div>
          <div className="absolute inset-0 p-[3%]">
            <div className="relative w-full h-full">
              {state.tiles.map((t) => {
                const [bg, fg] = colorFor(t.value);
                const digits = String(t.value).length;
                return (
                  <div
                    key={t.id}
                    className="absolute"
                    style={{
                      width: '22.75%',
                      height: '22.75%',
                      left: 0,
                      top: 0,
                      // tile = 22.75% of the board, gap = 3% → one step is (22.75 + 3) / 22.75 of a tile
                      transform: `translate(${t.c * 113.19}%, ${t.r * 113.19}%)`,
                      transition: 'transform 0.11s ease-in-out',
                      zIndex: t.merged ? 2 : 1,
                    }}
                  >
                    <div
                      className="w-full h-full rounded-xl grid place-items-center font-bold select-none"
                      style={{
                        background: bg,
                        color: fg,
                        fontSize: `clamp(14px, ${digits >= 4 ? 4.4 : digits === 3 ? 5.4 : 6.6}cqw, 44px)`,
                        boxShadow: t.value >= 128 ? `0 0 24px ${bg}88, inset 0 0 0 1px rgb(255 255 255 / 0.15)` : 'inset 0 0 0 1px rgb(255 255 255 / 0.06)',
                        animation: t.isNew ? 'tile-in 0.18s 0.08s both' : t.merged ? 'tile-pop 0.18s 0.06s' : undefined,
                      }}
                    >
                      {t.value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {(state.over || (state.won && !state.keepPlaying)) && (
            <div className="absolute inset-0 rounded-2xl grid place-items-center bg-black/55 backdrop-blur-[2px] text-white" style={{ animation: 'fade 0.25s' }}>
              <div className="flex flex-col items-center gap-3 text-center px-6">
                <div className="text-[13px] uppercase tracking-[0.2em] text-white/60">{state.over ? 'No moves left' : 'You reached 2048'}</div>
                <div className="text-[40px] font-bold leading-none tabular-nums">{state.score}</div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {!state.over && (
                    <Button variant="accent" onClick={() => setState((s) => ({ ...s, keepPlaying: true }))}>
                      Keep going
                    </Button>
                  )}
                  {state.over && canUndo && (
                    <Button onClick={undo}>
                      <LuUndo2 size={15} /> Undo last move
                    </Button>
                  )}
                  <Button variant={state.over ? 'accent' : 'default'} onClick={restart}>
                    <LuRotateCcw size={15} /> New game
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
      <div className="text-center text-[11.5px] text-fg-3 pb-3 -mt-1">Arrow keys / WASD or swipe · U or Ctrl+Z to undo · N for a new game</div>
    </div>
  );
}
