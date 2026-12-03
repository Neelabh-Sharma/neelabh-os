import { useSyncExternalStore } from 'react';

let snapshot = { w: typeof window === 'undefined' ? 1280 : window.innerWidth, h: typeof window === 'undefined' ? 800 : window.innerHeight };
const listeners = new Set<() => void>();
let raf = 0;

if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      snapshot = { w: window.innerWidth, h: window.innerHeight };
      listeners.forEach((l) => l());
    });
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Viewport size, updated once per animation frame on resize. */
export function useViewport() {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}

export type FormFactor = 'mobile' | 'tablet' | 'desktop';

export function formFactorFor(w: number, h: number): FormFactor {
  if (w < 640 || (w < 900 && h < 500)) return 'mobile';
  if (w < 1100) return 'tablet';
  return 'desktop';
}

export function useFormFactor(): FormFactor {
  const { w, h } = useViewport();
  return formFactorFor(w, h);
}
