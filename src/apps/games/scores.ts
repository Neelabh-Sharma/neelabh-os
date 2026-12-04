import { useCallback, useState } from 'react';

/** Per-viewer game records, kept in this browser only. Never sent anywhere. */
export type GameId = 'snake' | '2048' | 'tictactoe' | 'memory';

const KEY = 'neelabh-os:games';

interface Records {
  best: Record<string, number>;
  plays: Partial<Record<GameId, number>>;
  last?: GameId;
}

function read(): Records {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { best: {}, plays: {}, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
  return { best: {}, plays: {} };
}

function write(r: Records) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* storage unavailable — records last for this session only */
  }
  listeners.forEach((l) => l());
}

const listeners = new Set<() => void>();

export const records = {
  get: read,
  best(key: string): number | null {
    const v = read().best[key];
    return typeof v === 'number' ? v : null;
  },
  /** Saves a score if it beats the stored one. `lowerIsBetter` for times and move counts. Returns true on a new record. */
  submit(key: string, value: number, lowerIsBetter = false): boolean {
    const r = read();
    const cur = r.best[key];
    const better = cur === undefined || (lowerIsBetter ? value < cur : value > cur);
    if (better) {
      r.best[key] = value;
      write(r);
    }
    return better;
  },
  play(game: GameId) {
    const r = read();
    r.plays[game] = (r.plays[game] ?? 0) + 1;
    r.last = game;
    write(r);
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

/** Best score for a key, re-read whenever records change. */
export function useBest(key: string) {
  const [best, setBest] = useState<number | null>(() => records.best(key));
  const refresh = useCallback(() => setBest(records.best(key)), [key]);
  return [best, refresh] as const;
}

export function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
