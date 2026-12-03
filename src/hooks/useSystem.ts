import { useEffect, useState } from 'react';

interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
}

export interface BatteryInfo {
  supported: boolean;
  level: number | null;
  charging: boolean;
}

/** Real battery status where the Battery Status API exists (Chromium); otherwise `supported: false`. */
export function useBattery(): BatteryInfo {
  const [info, setInfo] = useState<BatteryInfo>({ supported: false, level: null, charging: false });
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
    if (!nav.getBattery) return;
    let bm: BatteryManagerLike | null = null;
    let alive = true;
    const update = () => bm && alive && setInfo({ supported: true, level: bm.level, charging: bm.charging });
    nav
      .getBattery()
      .then((b) => {
        bm = b;
        update();
        b.addEventListener('levelchange', update);
        b.addEventListener('chargingchange', update);
      })
      .catch(() => {});
    return () => {
      alive = false;
      bm?.removeEventListener('levelchange', update);
      bm?.removeEventListener('chargingchange', update);
    };
  }, []);
  return info;
}

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}
