import { useEffect, useState } from 'react';

/** Current time, re-rendering at the start of each minute (or every `everyMs`). */
export function useClock(everyMs?: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t: number;
    const tick = () => {
      setNow(new Date());
      const delay = everyMs ?? 60000 - (Date.now() % 60000) + 20;
      t = window.setTimeout(tick, delay);
    };
    t = window.setTimeout(tick, everyMs ?? 60000 - (Date.now() % 60000) + 20);
    return () => clearTimeout(t);
  }, [everyMs]);
  return now;
}
