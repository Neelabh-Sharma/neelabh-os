import { useCallback, useEffect, useRef, useState } from 'react';
import { LuRotateCcw, LuUser, LuUsers, LuCpu, LuEraser } from 'react-icons/lu';
import { records } from './scores';
import { Button, Segmented } from '../../components/ui';
import { cn } from '../../lib/utils';

type Cell = 'X' | 'O' | null;
type Mode = 'cpu' | 'pvp';
type Level = 'easy' | 'medium' | 'hard';

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function winner(b: Cell[]): { who: 'X' | 'O'; line: number[] } | null {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a]!, line: l };
  }
  return null;
}
const empties = (b: Cell[]) => b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);

/** Full minimax: returns the score from O's perspective, preferring faster wins and slower losses. */
function minimax(b: Cell[], turn: 'X' | 'O', depth: number): number {
  const w = winner(b);
  if (w) return w.who === 'O' ? 10 - depth : depth - 10;
  const free = empties(b);
  if (!free.length) return 0;
  let best = turn === 'O' ? -Infinity : Infinity;
  for (const i of free) {
    b[i] = turn;
    const v = minimax(b, turn === 'O' ? 'X' : 'O', depth + 1);
    b[i] = null;
    best = turn === 'O' ? Math.max(best, v) : Math.min(best, v);
  }
  return best;
}

function bestMove(b: Cell[]): number {
  const free = empties(b);
  let best = -Infinity;
  let picks: number[] = [];
  for (const i of free) {
    const copy = [...b];
    copy[i] = 'O';
    const v = minimax(copy, 'X', 1);
    if (v > best) {
      best = v;
      picks = [i];
    } else if (v === best) picks.push(i);
  }
  return picks[Math.floor(Math.random() * picks.length)];
}

function cpuMove(b: Cell[], level: Level): number {
  const free = empties(b);
  const random = () => free[Math.floor(Math.random() * free.length)];
  if (level === 'easy') return random();
  if (level === 'medium') return Math.random() < 0.55 ? bestMove(b) : random();
  return bestMove(b);
}

interface Score {
  X: number;
  O: number;
  draw: number;
}

export default function TicTacToe() {
  const [mode, setMode] = useState<Mode>('cpu');
  const [level, setLevel] = useState<Level>('medium');
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [starter, setStarter] = useState<'X' | 'O'>('X');
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [score, setScore] = useState<Score>({ X: 0, O: 0, draw: 0 });
  const [thinking, setThinking] = useState(false);
  const counted = useRef(false);
  const played = useRef(false);

  const result = winner(board);
  const full = board.every(Boolean);
  const done = !!result || full;

  // Record a finished round exactly once.
  useEffect(() => {
    if (!done || counted.current) return;
    counted.current = true;
    setScore((s) => (result ? { ...s, [result.who]: s[result.who] + 1 } : { ...s, draw: s.draw + 1 }));
    if (mode === 'cpu' && result?.who === 'X') {
      const key = `tictactoe-wins-${level}`;
      records.submit(key, (records.best(key) ?? 0) + 1);
    }
  }, [done, result, mode, level]);

  // Computer plays O.
  useEffect(() => {
    if (mode !== 'cpu' || turn !== 'O' || done) return;
    setThinking(true);
    const t = window.setTimeout(() => {
      setBoard((b) => {
        if (winner(b) || b.every(Boolean)) return b;
        const i = cpuMove(b, level);
        const next = [...b];
        next[i] = 'O';
        return next;
      });
      setTurn('X');
      setThinking(false);
    }, 380);
    return () => {
      clearTimeout(t);
      setThinking(false);
    };
  }, [mode, turn, done, level]);

  const newRound = useCallback(
    (nextStarter?: 'X' | 'O') => {
      const st = nextStarter ?? (starter === 'X' ? 'O' : 'X');
      counted.current = false;
      setBoard(Array(9).fill(null));
      setStarter(st);
      setTurn(st);
    },
    [starter],
  );

  const play = (i: number) => {
    if (board[i] || done || thinking || (mode === 'cpu' && turn === 'O')) return;
    if (!played.current) {
      played.current = true;
      records.play('tictactoe');
    }
    const next = [...board];
    next[i] = turn;
    setBoard(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  const resetAll = (m: Mode = mode, l: Level = level) => {
    setMode(m);
    setLevel(l);
    setScore({ X: 0, O: 0, draw: 0 });
    newRound('X');
  };

  const labelO = mode === 'cpu' ? 'Computer' : 'Player O';
  const labelX = mode === 'cpu' ? 'You' : 'Player X';
  const status = result
    ? result.who === 'X'
      ? mode === 'cpu'
        ? 'You win!'
        : 'X wins!'
      : mode === 'cpu'
        ? 'Computer wins'
        : 'O wins!'
    : full
      ? 'Draw'
      : thinking
        ? 'Computer is thinking…'
        : mode === 'cpu'
          ? turn === 'X'
            ? 'Your move'
            : 'Computer’s move'
          : `${turn} to move`;

  return (
    <div className="h-full flex flex-col overflow-auto">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <Segmented
          value={mode}
          onChange={(m) => resetAll(m)}
          label="Mode"
          options={[
            { value: 'cpu', label: 'vs Computer', icon: <LuCpu size={13} /> },
            { value: 'pvp', label: '2 Players', icon: <LuUsers size={13} /> },
          ]}
        />
        {mode === 'cpu' && (
          <Segmented
            value={level}
            onChange={(l) => resetAll('cpu', l)}
            label="Difficulty"
            options={[
              { value: 'easy', label: 'Easy' },
              { value: 'medium', label: 'Medium' },
              { value: 'hard', label: 'Hard' },
            ]}
          />
        )}
        <div className="ml-auto flex gap-1.5">
          <Button onClick={() => newRound()}>
            <LuRotateCcw size={15} /> New round
          </Button>
          <Button variant="ghost" onClick={() => resetAll()} title="Reset scores">
            <LuEraser size={15} /> Reset
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-4 pb-5">
        <div className="grid grid-cols-3 gap-2 w-full max-w-[360px]">
          {[
            { k: 'X' as const, label: labelX, icon: <LuUser size={14} />, color: '#4cc2ff' },
            { k: 'draw' as const, label: 'Draws', icon: null, color: 'var(--fg-2)' },
            { k: 'O' as const, label: labelO, icon: mode === 'cpu' ? <LuCpu size={14} /> : <LuUser size={14} />, color: '#f472b6' },
          ].map((s) => (
            <div key={s.k} className={cn('card px-3 py-2 text-center', !done && s.k !== 'draw' && turn === s.k && '!border-[color:var(--c)]')} style={{ ['--c' as string]: s.color }}>
              <div className="text-[11px] text-fg-2 flex items-center justify-center gap-1">
                {s.icon}
                {s.label}
              </div>
              <div className="text-[22px] font-bold tabular-nums leading-tight" style={{ color: s.color }}>
                {score[s.k]}
              </div>
            </div>
          ))}
        </div>

        <div className="text-[15px] font-semibold h-6" role="status" aria-live="polite">
          {status}
        </div>

        <div className="grid grid-cols-3 gap-2.5 w-full max-w-[360px] aspect-square">
          {board.map((v, i) => {
            const win = result?.line.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => play(i)}
                aria-label={`Cell ${i + 1}${v ? `: ${v}` : ''}`}
                disabled={!!v || done}
                className={cn(
                  'rounded-2xl grid place-items-center border transition-all duration-150',
                  win ? 'border-transparent' : 'border-line-strong',
                  !v && !done && 'hover:bg-subtle-2 hover:scale-[1.02]',
                )}
                style={{
                  background: win ? (v === 'X' ? 'rgb(76 194 255 / 0.18)' : 'rgb(244 114 182 / 0.18)') : 'var(--card)',
                  boxShadow: win ? `0 0 0 2px ${v === 'X' ? '#4cc2ff' : '#f472b6'}, 0 0 24px ${v === 'X' ? '#4cc2ff55' : '#f472b655'}` : undefined,
                }}
              >
                {v === 'X' && (
                  <svg viewBox="0 0 40 40" className="w-[52%] h-[52%]" style={{ animation: 'tile-in 0.16s' }} aria-hidden="true">
                    <path d="M8 8 L32 32 M32 8 L8 32" stroke="#4cc2ff" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                )}
                {v === 'O' && (
                  <svg viewBox="0 0 40 40" className="w-[52%] h-[52%]" style={{ animation: 'tile-in 0.16s' }} aria-hidden="true">
                    <circle cx="20" cy="20" r="12.5" stroke="#f472b6" strokeWidth="5" fill="none" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
        {done && (
          <Button variant="accent" onClick={() => newRound()} style={{ animation: 'pop 0.2s' }}>
            <LuRotateCcw size={15} /> Play next round
          </Button>
        )}
        <p className="text-[11.5px] text-fg-3 text-center">
          {mode === 'cpu' ? `You are X. Starts alternate each round. Hard mode never loses.` : 'Take turns on one device. Starts alternate each round.'}
        </p>
      </div>
    </div>
  );
}
