/** localStorage wrapper that never throws (private mode, blocked storage, sandboxed iframes). */
export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable — preferences simply won't persist */
    }
  },
  session: {
    get<T>(key: string): T | null {
      try {
        const raw = window.sessionStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    },
    set(key: string, value: unknown) {
      try {
        window.sessionStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* ignore */
      }
    },
  },
};
