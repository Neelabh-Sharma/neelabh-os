import { useCallback, useEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent } from 'react';
import { LuPause, LuPlay, LuRotateCcw, LuChevronUp, LuChevronDown, LuChevronLeft, LuChevronRight, LuTrophy } from 'react-icons/lu';
import { records, useBest } from './scores';
import { KEY_DIRS, useSwipe, type Dir } from './useSwipe';
import { Button } from '../../components/ui';

const N = 20; // grid cells per side
const START_MS = 135;
const MIN_MS = 62;

type Pt = { x: number; y: number };
type Status = 'ready' | 'running' | 'paused' | 'over';

const VEC: Record<Dir, Pt> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

function freshSnake(): Pt[] {
  return [
    { x: 7, y: 10 },
    { x: 6, y: 10 },
    { x: 5, y: 10 },
  ];
}

function placeFood(snake: Pt[]): Pt {
  const taken = new Set(snake.map((p) => p.y * N + p.x));
  const free: number[] = [];
  for (let i = 0; i < N * N; i++) if (!taken.has(i)) free.push(i);
  const i = free[Math.floor(Math.random() * free.length)] ?? 0;
  return { x: i % N, y: Math.floor(i / N) };
}

export default function Snake() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>('ready');
  const [score, setScore] = useState(0);
  const [best, refreshBest] = useBest('snake');
  const [newRecord, setNewRecord] = useState(false);
  const [touch] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);

  // Mutable game state lives in a ref so the render loop never waits on React.
  const g = useRef({ snake: freshSnake(), dir: 'right' as Dir, queue: [] as Dir[], food: { x: 14, y: 10 }, acc: 0, last: 0, step: START_MS, score: 0, status: 'ready' as Status, pulse: 0 });

  const setStat = useCallback((s: Status) => {
    g.current.status = s;
    setStatus(s);
  }, []);

  const reset = useCallback(() => {
    const st = g.current;
    st.snake = freshSnake();
    st.dir = 'right';
    st.queue = [];
    st.food = placeFood(st.snake);
    st.step = START_MS;
    st.acc = 0;
    st.score = 0;
    setScore(0);
    setNewRecord(false);
  }, []);

  const start = useCallback(() => {
    if (g.current.status === 'over' || g.current.status === 'ready') {
      reset();
      records.play('snake');
    }
    g.current.last = performance.now();
    setStat('running');
    root.current?.focus();
  }, [reset, setStat]);

  const togglePause = useCallback(() => {
    const s = g.current.status;
    if (s === 'running') setStat('paused');
    else if (s === 'paused') {
      g.current.last = performance.now();
      setStat('running');
    } else start();
  }, [setStat, start]);

  const turn = useCallback(
    (d: Dir) => {
      const st = g.current;
      if (st.status === 'ready' || st.status === 'over') {
        start();
      }
      if (st.status === 'paused') return;
      const lastDir = st.queue.length ? st.queue[st.queue.length - 1] : st.dir;
      if (d === lastDir || d === OPPOSITE[lastDir]) return;
      if (st.queue.length < 2) st.queue.push(d);
    },
    [start],
  );

  // Game loop + drawing
  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext('2d')!;
    let raf = 0;
    let size = 0;

    const area = stage.current!;
    const resize = () => {
      const box = area.getBoundingClientRect();
      size = Math.max(160, Math.floor(Math.min(box.width, box.height, 640)));
      const dpr = window.devicePixelRatio || 1;
      c.width = size * dpr;
      c.height = size * dpr;
      c.style.width = `${size}px`;
      c.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(area);
    resize();

    const tick = () => {
      const st = g.current;
      if (st.queue.length) st.dir = st.queue.shift()!;
      const v = VEC[st.dir];
      const head = { x: st.snake[0].x + v.x, y: st.snake[0].y + v.y };
      const eating = head.x === st.food.x && head.y === st.food.y;
      const body = eating ? st.snake : st.snake.slice(0, -1);
      const hitWall = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N;
      const hitSelf = body.some((p) => p.x === head.x && p.y === head.y);
      if (hitWall || hitSelf) {
        st.status = 'over';
        setStatus('over');
        const rec = records.submit('snake', st.score);
        setNewRecord(rec && st.score > 0);
        refreshBest();
        return;
      }
      st.snake = [head, ...body];
      if (eating) {
        st.score += 10;
        setScore(st.score);
        st.step = Math.max(MIN_MS, st.step - 3);
        st.pulse = 1;
        if (st.snake.length >= N * N) {
          st.status = 'over';
          setStatus('over');
          records.submit('snake', st.score);
          refreshBest();
          return;
        }
        st.food = placeFood(st.snake);
      }
    };

    const draw = (t: number) => {
      const st = g.current;
      const css = getComputedStyle(c);
      const accent = css.getPropertyValue('--accent').trim() || '#4cc2ff';
      const cell = size / N;
      ctx.clearRect(0, 0, size, size);
      // board
      ctx.fillStyle = '#0d1020';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          if ((x + y) % 2) continue;
          ctx.fillStyle = 'rgba(255,255,255,0.025)';
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      // food (pulsing glow)
      const fx = (st.food.x + 0.5) * cell;
      const fy = (st.food.y + 0.5) * cell;
      const pr = cell * (0.32 + 0.04 * Math.sin(t / 180));
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, cell * 1.2);
      glow.addColorStop(0, 'rgba(244,114,182,0.55)');
      glow.addColorStop(1, 'rgba(244,114,182,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(fx - cell * 1.2, fy - cell * 1.2, cell * 2.4, cell * 2.4);
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(fx, fy, pr, 0, Math.PI * 2);
      ctx.fill();
      // snake
      const len = st.snake.length;
      st.snake.forEach((p, i) => {
        const k = 1 - i / Math.max(len, 8);
        const pad = cell * (i === 0 ? 0.06 : 0.12);
        ctx.globalAlpha = 0.45 + 0.55 * k;
        ctx.fillStyle = i === 0 ? '#ffffff' : accent;
        const r = cell * 0.28;
        const x = p.x * cell + pad;
        const y = p.y * cell + pad;
        const w = cell - pad * 2;
        ctx.beginPath();
        ctx.roundRect(x, y, w, w, r);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // eyes
      const h = st.snake[0];
      const v = VEC[st.dir];
      ctx.fillStyle = '#0d1020';
      const cx = (h.x + 0.5) * cell;
      const cy = (h.y + 0.5) * cell;
      const ox = v.y !== 0 ? cell * 0.18 : 0;
      const oy = v.x !== 0 ? cell * 0.18 : 0;
      [-1, 1].forEach((sgn) => {
        ctx.beginPath();
        ctx.arc(cx + v.x * cell * 0.15 + ox * sgn, cy + v.y * cell * 0.15 + oy * sgn, cell * 0.08, 0, Math.PI * 2);
        ctx.fill();
      });
      if (st.pulse > 0) {
        ctx.strokeStyle = `rgba(255,255,255,${st.pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, size - 2, size - 2);
        st.pulse = Math.max(0, st.pulse - 0.06);
      }
    };

    const loop = (t: number) => {
      const st = g.current;
      if (st.status === 'running') {
        st.acc += Math.min(250, t - st.last);
        st.last = t;
        while (st.acc >= st.step && st.status === 'running') {
          st.acc -= st.step;
          tick();
        }
      } else st.last = t;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onVis = () => {
      if (document.hidden && g.current.status === 'running') setStat('paused');
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [refreshBest, setStat]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (e: RKeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const d = KEY_DIRS[e.key];
    if (d) {
      e.preventDefault();
      turn(d);
    } else if (e.key === ' ' || e.key.toLowerCase() === 'p') {
      e.preventDefault();
      togglePause();
    } else if ((e.key === 'Enter' || e.key.toLowerCase() === 'r') && (g.current.status === 'over' || g.current.status === 'ready')) {
      e.preventDefault();
      start();
    }
  };

  const swipe = useSwipe(turn, 18);

  return (
    <div
      ref={root}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        // Pause when focus leaves the game (another window, a menu, the address bar).
        if (!e.currentTarget.contains(e.relatedTarget as Node) && g.current.status === 'running') setStat('paused');
      }}
      className="h-full flex flex-col outline-none"
      aria-label="Snake game. Arrow keys or WASD to steer, Space to pause."
    >
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <div className="chip h-8 px-3 text-[13px]">
          Score <b className="text-fg tabular-nums ml-1">{score}</b>
        </div>
        <div className="chip h-8 px-3 text-[13px]">
          <LuTrophy size={13} className="text-warn" /> Best <b className="text-fg tabular-nums ml-1">{best ?? 0}</b>
        </div>
        <div className="ml-auto flex gap-1.5">
          <Button onClick={togglePause} aria-label={status === 'running' ? 'Pause' : 'Play'}>
            {status === 'running' ? <LuPause size={15} /> : <LuPlay size={15} />}
            {status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'}
          </Button>
          <Button
            onClick={() => {
              reset();
              setStat('ready');
              root.current?.focus();
            }}
            aria-label="Restart"
          >
            <LuRotateCcw size={15} /> Restart
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 px-4 pb-4">
        <div ref={stage} className="relative flex-1 min-h-0 w-full grid place-items-center overflow-hidden">
          <div className="relative rounded-xl overflow-hidden" style={{ boxShadow: '0 0 0 1px rgb(255 255 255 / 0.08), 0 20px 50px rgb(0 0 0 / 0.35)', touchAction: 'none' }} {...swipe}>
            <canvas ref={canvas} className="block" />
            {status !== 'running' && (
              <div className="absolute inset-0 grid place-items-center bg-black/45 backdrop-blur-[2px] text-white" style={{ animation: 'fade 0.2s' }}>
                <div className="text-center flex flex-col items-center gap-3 px-6">
                  {status === 'over' ? (
                    <>
                      <div className="text-[13px] uppercase tracking-[0.2em] text-white/60">Game over</div>
                      <div className="text-[44px] font-bold leading-none tabular-nums">{score}</div>
                      {newRecord && <div className="chip !text-[#ffd166] !border-[#ffd166]/40 !bg-[#ffd166]/10">New best score</div>}
                      <Button variant="accent" onClick={start}>
                        <LuRotateCcw size={15} /> Play again
                      </Button>
                      <div className="text-[11.5px] text-white/50">or press Enter</div>
                    </>
                  ) : status === 'paused' ? (
                    <>
                      <div className="text-[22px] font-semibold">Paused</div>
                      <Button variant="accent" onClick={togglePause}>
                        <LuPlay size={15} /> Resume
                      </Button>
                      <div className="text-[11.5px] text-white/50">Space to resume</div>
                    </>
                  ) : (
                    <>
                      <div className="text-[22px] font-semibold">Snake</div>
                      <div className="text-[12.5px] text-white/70 max-w-[240px]">{touch ? 'Swipe on the board or use the pad to steer.' : 'Arrow keys or WASD to steer · Space to pause.'} Eat to grow; don’t hit the walls or yourself.</div>
                      <Button variant="accent" onClick={start}>
                        <LuPlay size={15} /> Start game
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {touch && (
          <div className="grid grid-cols-3 gap-1.5 shrink-0" aria-label="Direction pad">
            <span />
            <PadBtn d="up" onPress={turn} />
            <span />
            <PadBtn d="left" onPress={turn} />
            <PadBtn d="down" onPress={turn} />
            <PadBtn d="right" onPress={turn} />
          </div>
        )}
      </div>
    </div>
  );
}

function PadBtn({ d, onPress }: { d: Dir; onPress: (d: Dir) => void }) {
  const Icon = { up: LuChevronUp, down: LuChevronDown, left: LuChevronLeft, right: LuChevronRight }[d];
  return (
    <button
      type="button"
      aria-label={d}
      className="w-14 h-12 rounded-xl bg-card-2 border border-line-strong grid place-items-center active:bg-accent active:text-on-accent"
      onPointerDown={(e) => {
        e.preventDefault();
        onPress(d);
      }}
    >
      <Icon size={22} />
    </button>
  );
}
