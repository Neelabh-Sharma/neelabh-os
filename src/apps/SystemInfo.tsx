import { useEffect, useRef, useState, version as reactVersion, type ReactNode } from 'react';
import { LuMonitor, LuCpu, LuGauge, LuInfo, LuCopy, LuCheck, LuRefreshCw } from 'react-icons/lu';
import type { AppProps } from './registry';
import { useOS, selectOpenIds } from '../store/os';
import { useViewport } from '../hooks/useViewport';
import { useBattery, useOnline } from '../hooks/useSystem';
import { formatDuration, parseUA, copyText } from '../lib/utils';
import { Segmented, Button } from '../components/ui';
import { OSLogo } from '../os/AppIcon';

type Tab = 'device' | 'performance' | 'about';

function useFps(active: boolean) {
  const [fps, setFps] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  useEffect(() => {
    if (!active) return;
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const loop = (t: number) => {
      frames++;
      if (t - last >= 500) {
        const v = Math.round((frames * 1000) / (t - last));
        setFps(v);
        setHistory((h) => [...h, v].slice(-60));
        frames = 0;
        last = t;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return { fps, history };
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-line last:border-0 text-[13px]">
      <span className="text-fg-2">{k}</span>
      <span className="text-right font-medium min-w-0 break-words">{v}</span>
    </div>
  );
}

export default function SystemInfo(_: AppProps) {
  const [tab, setTab] = useState<Tab>('device');
  const { w, h } = useViewport();
  const battery = useBattery();
  const online = useOnline();
  const bootedAt = useOS((s) => s.bootedAt);
  const theme = useOS((s) => s.theme);
  const openCount = useOS((s) => selectOpenIds(s).length);
  const minimized = useOS((s) => Object.values(s.windows).filter((x) => x?.minimized).length);
  const [, tick] = useState(0);
  const [copied, setCopied] = useState(false);
  const { fps, history } = useFps(tab === 'performance');
  const ua = parseUA();
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string; downlink?: number } };
  const nt = useRef(performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined);

  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const touch = navigator.maxTouchPoints > 0;
  const device: [string, string][] = [
    ['Operating system', ua.os],
    ['Browser', `${ua.browser} ${ua.version}`.trim()],
    ['Screen', `${window.screen.width} × ${window.screen.height}`],
    ['Viewport', `${w} × ${h}`],
    ['Pixel ratio', `${window.devicePixelRatio}x`],
    ['Logical CPU cores', navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : 'Not reported'],
    ['Device memory', nav.deviceMemory ? `≥ ${nav.deviceMemory} GB` : 'Not reported by this browser'],
    ['Input', touch ? `Touch (${navigator.maxTouchPoints} points)` : 'Mouse / trackpad'],
    ['Network', `${online ? 'Online' : 'Offline'}${nav.connection?.effectiveType ? ` · ${nav.connection.effectiveType.toUpperCase()}` : ''}`],
    ['Battery', battery.supported && battery.level != null ? `${Math.round(battery.level * 100)}%${battery.charging ? ' · charging' : ''}` : 'Not exposed by this browser'],
    ['Language', navigator.language],
    ['Time zone', Intl.DateTimeFormat().resolvedOptions().timeZone],
  ];

  const load = nt.current ? Math.round(nt.current.loadEventEnd || nt.current.domContentLoadedEventEnd) : null;
  const perf: [string, string][] = [
    ['Session uptime', formatDuration(Date.now() - bootedAt)],
    ['Open windows', `${openCount}${minimized ? ` (${minimized} minimized)` : ''}`],
    ['Page load', load ? `${load} ms` : 'Not available'],
    ['DOM content loaded', nt.current ? `${Math.round(nt.current.domContentLoadedEventEnd)} ms` : 'Not available'],
    ['Transferred', nt.current?.transferSize ? `${(nt.current.transferSize / 1024).toFixed(1)} KB (HTML)` : 'Cached / not reported'],
  ];

  const diag = [...device, ...perf].map(([k, v]) => `${k}: ${v}`).join('\n');
  const maxFps = Math.max(60, ...history);

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 pt-3 pb-3 flex items-center gap-3 border-b border-line">
        <Segmented
          value={tab}
          onChange={setTab}
          label="System information sections"
          options={[
            { value: 'device', label: 'Device', icon: <LuMonitor size={14} /> },
            { value: 'performance', label: 'Performance', icon: <LuGauge size={14} /> },
            { value: 'about', label: 'About', icon: <LuInfo size={14} /> },
          ]}
        />
        {tab !== 'about' && (
          <Button
            variant="ghost"
            className="ml-auto"
            onClick={async () => {
              setCopied(await copyText(diag));
              window.setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <LuCheck size={15} className="text-ok" /> : <LuCopy size={15} />} {copied ? 'Copied' : 'Copy'}
          </Button>
        )}
      </div>
      <div className="flex-1 min-h-0 scroll-area p-5">
        {tab === 'device' && (
          <div className="card px-4 py-1">
            {device.map(([k, v]) => (
              <Row key={k} k={k} v={v} />
            ))}
          </div>
        )}
        {tab === 'performance' && (
          <div className="grid gap-4">
            <div className="card p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-semibold flex items-center gap-2">
                  <LuCpu size={15} className="text-accent" /> Frame rate
                </span>
                <span className="text-[26px] font-semibold tabular-nums leading-none">
                  {fps ?? '—'}
                  <span className="text-[12px] text-fg-2 font-normal ml-1">fps</span>
                </span>
              </div>
              <svg viewBox="0 0 120 40" preserveAspectRatio="none" className="w-full h-16 mt-3" aria-label="Frame rate over the last 30 seconds">
                <line x1="0" x2="120" y1={40 - (60 / maxFps) * 38} y2={40 - (60 / maxFps) * 38} stroke="var(--line-strong)" strokeDasharray="2 2" strokeWidth="0.5" />
                {history.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                    points={history.map((v, i) => `${(i / 59) * 120},${40 - (v / maxFps) * 38}`).join(' ')}
                  />
                )}
              </svg>
              <div className="text-[11.5px] text-fg-3 mt-1">Measured live with requestAnimationFrame. Drag a window to see it under load.</div>
            </div>
            <div className="card px-4 py-1">
              {perf.map(([k, v]) => (
                <Row key={k} k={k} v={v} />
              ))}
            </div>
          </div>
        )}
        {tab === 'about' && (
          <div className="grid gap-4">
            <div className="flex items-center gap-4">
              <OSLogo size={56} />
              <div>
                <div className="text-[20px] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                  NeelabhOS
                </div>
                <div className="text-[12.5px] text-fg-2">Version 1.0 · web edition · {theme} theme</div>
              </div>
            </div>
            <div className="card px-4 py-1">
              <Row k="Built with" v={`React ${reactVersion} · TypeScript · Tailwind CSS`} />
              <Row k="Window manager" v="Custom (drag, resize, snap, minimize, maximize)" />
              <Row k="State" v="Zustand-style store" />
              <Row k="Icons" v="Lucide + custom SVG" />
              <Row k="Owner" v="Neelabh Sharma" />
            </div>
            <div>
              <div className="text-[12.5px] font-semibold mb-2">Keyboard shortcuts</div>
              <div className="card px-4 py-1">
                <Row k="Search" v="Ctrl + K" />
                <Row k="Terminal" v="Ctrl + Alt + T  (or Ctrl + Shift + T where the browser allows)" />
                <Row k="Switch windows" v="Alt + `  (Alt + Tab where the browser allows)" />
                <Row k="Start menu" v="Win / ⌘ key" />
                <Row k="Close menus" v="Esc" />
              </div>
            </div>
            <Button className="w-fit" onClick={() => window.location.reload()}>
              <LuRefreshCw size={14} /> Reload desktop
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
