import { useCallback, useEffect, useRef, useState } from 'react';
import type { IconType } from 'react-icons';
import { LuRotateCcw, LuTimer, LuMousePointerClick, LuTrophy, LuCpu, LuDatabase, LuCloud, LuTerminal, LuGitBranch, LuBrain, LuCode, LuServer, LuBug, LuRocket, LuLock, LuZap, LuSparkles } from 'react-icons/lu';
import { records, formatTime } from './scores';
import { Button, Segmented } from '../../components/ui';
import { cn } from '../../lib/utils';

type Level = 'easy' | 'medium' | 'hard';
const LEVELS: Record<Level, { pairs: number; cols: number; label: string }> = {
  easy: { pairs: 6, cols: 4, label: 'Easy · 12 cards' },
  medium: { pairs: 8, cols: 4, label: 'Medium · 16 cards' },
  hard: { pairs: 12, cols: 6, label: 'Hard · 24 cards' },
};
const SYMBOLS: { icon: IconType; color: string; name: string }[] = [
  { icon: LuCpu, color: '#4cc2ff', name: 'CPU' },
  { icon: LuDatabase, color: '#34d399', name: 'Database' },
  { icon: LuCloud, color: '#a5b4fc', name: 'Cloud' },
  { icon: LuTerminal, color: '#7ee787', name: 'Terminal' },
  { icon: LuGitBranch, color: '#f97316', name: 'Branch' },
  { icon: LuBrain, color: '#f472b6', name: 'Brain' },
  { icon: LuCode, color: '#facc15', name: 'Code' },
  { icon: LuServer, color: '#38bdf8', name: 'Server' },
  { icon: LuBug, color: '#fb7185', name: 'Bug' },
  { icon: LuRocket, color: '#c084fc', name: 'Rocket' },
  { icon: LuLock, color: '#2dd4bf', name: 'Lock' },
  { icon: LuZap, color: '#fbbf24', name: 'Lightning' },
];

interface Card {
  id: number;
  sym: number;
  matched: boolean;
}

function deal(level: Level): Card[] {
  const { pairs } = LEVELS[level];
  const picks = [...SYMBOLS.keys()].sort(() => Math.random() - 0.5).slice(0, pairs);
  const cards = [...picks, ...picks].map((sym, i) => ({ id: i, sym, matched: false }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export default function Memory() {
  const [level, setLevel] = useState<Level>('easy');
  const [cards, setCards] = useState<Card[]>(() => deal('easy'));
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [won, setWon] = useState<{ time: number; moves: number; bestTime: boolean; bestMoves: boolean } | null>(null);
  const lock = useRef(false);

  const restart = useCallback((l: Level = level) => {
    setLevel(l);
    setCards(deal(l));
    setOpen([]);
    setMoves(0);
    setStartedAt(null);
    setElapsed(0);
    setWon(null);
    lock.current = false;
  }, [level]);

  // Timer
  useEffect(() => {
    if (startedAt === null || won) return;
    const t = window.setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => clearInterval(t);
  }, [startedAt, won]);

  const flip = (idx: number) => {
    const c = cards[idx];
    if (lock.current || c.matched || open.includes(idx) || won) return;
    if (startedAt === null) {
      setStartedAt(Date.now());
      records.play('memory');
    }
    const next = [...open, idx];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (cards[a].sym === cards[b].sym) {
      const updated = cards.map((x, i) => (i === a || i === b ? { ...x, matched: true } : x));
      setCards(updated);
      setOpen([]);
      if (updated.every((x) => x.matched)) {
        const time = Date.now() - (startedAt ?? Date.now());
        const m = moves + 1;
        setElapsed(time);
        const bestTime = records.submit(`memory-time-${level}`, time, true);
        const bestMoves = records.submit(`memory-moves-${level}`, m, true);
        window.setTimeout(() => setWon({ time, moves: m, bestTime, bestMoves }), 450);
      }
    } else {
      lock.current = true;
      window.setTimeout(() => {
        setOpen([]);
        lock.current = false;
      }, 750);
    }
  };

  const { cols, pairs } = LEVELS[level];
  const matched = cards.filter((c) => c.matched).length / 2;
  const bestTime = records.best(`memory-time-${level}`);
  const bestMoves = records.best(`memory-moves-${level}`);

  return (
    <div className="h-full flex flex-col overflow-auto">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <Segmented
          value={level}
          onChange={(l) => restart(l)}
          label="Difficulty"
          options={(Object.keys(LEVELS) as Level[]).map((l) => ({ value: l, label: l[0].toUpperCase() + l.slice(1) }))}
        />
        <div className="chip h-8 px-3 text-[13px]">
          <LuMousePointerClick size={13} /> Moves <b className="text-fg tabular-nums ml-1">{moves}</b>
        </div>
        <div className="chip h-8 px-3 text-[13px]">
          <LuTimer size={13} /> <b className="text-fg tabular-nums">{formatTime(elapsed)}</b>
        </div>
        <div className="chip h-8 px-3 text-[13px] hidden min-[560px]:inline-flex">
          Pairs <b className="text-fg tabular-nums ml-1">
            {matched}/{pairs}
          </b>
        </div>
        <Button className="ml-auto" onClick={() => restart()}>
          <LuRotateCcw size={15} /> Restart
        </Button>
      </div>

      <div className="flex-1 min-h-0 grid place-items-center px-4 pb-4 relative">
        <div className="grid gap-2.5 w-full" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: cols === 6 ? 620 : 440 }}>
          {cards.map((c, i) => {
            const faceUp = c.matched || open.includes(i);
            const S = SYMBOLS[c.sym];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => flip(i)}
                aria-label={faceUp ? `${S.name} card${c.matched ? ', matched' : ''}` : `Hidden card ${i + 1}`}
                className="aspect-[3/4] [perspective:600px] focus-visible:outline-2"
                disabled={c.matched}
              >
                <span
                  className="relative block w-full h-full transition-transform duration-300 [transform-style:preserve-3d]"
                  style={{ transform: faceUp ? 'rotateY(180deg)' : undefined }}
                >
                  <span
                    className="absolute inset-0 rounded-xl grid place-items-center [backface-visibility:hidden] border border-white/10 hover:brightness-125"
                    style={{ background: 'linear-gradient(140deg, #3b2a7a, #1c1640 60%, #2a1650)', boxShadow: '0 6px 16px rgb(0 0 0 / 0.25)' }}
                  >
                    <LuSparkles className="text-white/25" size={22} />
                  </span>
                  <span
                    className={cn('absolute inset-0 rounded-xl grid place-items-center [backface-visibility:hidden] [transform:rotateY(180deg)] border', c.matched ? 'border-transparent' : 'border-line-strong')}
                    style={{
                      background: c.matched ? `color-mix(in srgb, ${S.color} 22%, var(--card-2))` : 'var(--card-2)',
                      boxShadow: c.matched ? `0 0 0 2px ${S.color}, 0 0 20px ${S.color}44` : undefined,
                    }}
                  >
                    <S.icon size={cols === 6 ? 26 : 32} style={{ color: S.color }} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {won && (
          <div className="absolute inset-0 grid place-items-center bg-black/50 backdrop-blur-[3px] text-white" style={{ animation: 'fade 0.25s' }}>
            <div className="text-center flex flex-col items-center gap-3 px-6" style={{ animation: 'pop 0.3s' }}>
              <LuTrophy size={40} className="text-[#ffd166]" />
              <div className="text-[24px] font-bold">All pairs found!</div>
              <div className="flex gap-3">
                <div className="rounded-xl bg-white/10 px-4 py-2">
                  <div className="text-[11px] text-white/60">Time</div>
                  <div className="text-[20px] font-semibold tabular-nums">{formatTime(won.time)}</div>
                  {won.bestTime && <div className="text-[10.5px] text-[#ffd166]">New best</div>}
                </div>
                <div className="rounded-xl bg-white/10 px-4 py-2">
                  <div className="text-[11px] text-white/60">Moves</div>
                  <div className="text-[20px] font-semibold tabular-nums">{won.moves}</div>
                  {won.bestMoves && <div className="text-[10.5px] text-[#ffd166]">New best</div>}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="accent" onClick={() => restart()}>
                  <LuRotateCcw size={15} /> Play again
                </Button>
                {level !== 'hard' && <Button onClick={() => restart(level === 'easy' ? 'medium' : 'hard')}>Try {level === 'easy' ? 'Medium' : 'Hard'}</Button>}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="text-center text-[11.5px] text-fg-3 pb-3">
        {LEVELS[level].label}
        {bestTime !== null && ` · Best ${formatTime(bestTime)}`}
        {bestMoves !== null && ` · ${bestMoves} moves`}
      </div>
    </div>
  );
}
