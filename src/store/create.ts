import { useRef, useSyncExternalStore } from 'react';

/**
 * Minimal zustand-compatible store (`create(set, get) => state`).
 * Same API as `import { create } from 'zustand'` — swap the import to use zustand itself.
 */
type SetState<T> = (partial: Partial<T> | ((s: T) => Partial<T>)) => void;
type GetState<T> = () => T;

export interface UseStore<T> {
  (): T;
  <U>(selector: (s: T) => U): U;
  getState: GetState<T>;
  setState: SetState<T>;
  subscribe: (fn: (s: T, prev: T) => void) => () => void;
}

export function create<T extends object>(init: (set: SetState<T>, get: GetState<T>) => T): UseStore<T> {
  let state: T;
  const listeners = new Set<(s: T, prev: T) => void>();
  const getState: GetState<T> = () => state;
  const setState: SetState<T> = (partial) => {
    const patch = typeof partial === 'function' ? partial(state) : partial;
    if (!patch) return;
    const prev = state;
    state = Object.assign({}, state, patch);
    listeners.forEach((l) => l(state, prev));
  };
  const subscribe = (fn: (s: T, prev: T) => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
  state = init(setState, getState);

  const useStore = (<U,>(selector?: (s: T) => U) => {
    const sel = selector ?? ((s: T) => s as unknown as U);
    // Shallow-compare derived values (arrays/objects) so selectors may return fresh collections
    // without causing re-render loops — equivalent to zustand's `useShallow`.
    const cache = useRef<{ v: U } | null>(null);
    const snapshot = () => {
      const next = sel(state);
      if (cache.current && shallowEqual(cache.current.v, next)) return cache.current.v;
      cache.current = { v: next };
      return next;
    };
    return useSyncExternalStore(subscribe, snapshot, snapshot);
  }) as UseStore<T>;
  useStore.getState = getState;
  useStore.setState = setState;
  useStore.subscribe = subscribe;
  return useStore;
}

export function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a as object);
  const kb = Object.keys(b as object);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}
