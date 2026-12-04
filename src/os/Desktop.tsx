import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type MouseEvent as RMouseEvent } from 'react';
import { LuRefreshCw, LuSquareTerminal, LuPalette, LuImage, LuSun, LuMoon, LuCpu, LuSearch, LuSparkles, LuGamepad2 } from 'react-icons/lu';
import { useOS, selectOpenIds, TASKBAR_H, WALLPAPERS, type IconSize } from '../store/os';
import { APP_META, DESKTOP_APPS, type AppId } from '../apps/meta';
import { useViewport } from '../hooks/useViewport';
import { asset } from '../config';
import { AppIcon } from './AppIcon';
import { Window } from './Window';
import { Taskbar } from './Taskbar';
import { StartMenu } from './StartMenu';
import { SearchPanel } from './SearchPanel';
import { NotificationCenter } from './NotificationCenter';
import { QuickSettings } from './QuickSettings';
import { ContextMenu } from './ContextMenu';
import { Toasts } from './Toasts';
import { AltTab } from './AltTab';
import { useShortcuts } from './useShortcuts';
import { play } from '../lib/sound';

export function Wallpaper({ blur = false }: { blur?: boolean }) {
  const wallpaper = useOS((s) => s.wallpaper);
  // Keep the previous wallpaper underneath while the new one fades in.
  const [layers, setLayers] = useState<string[]>([wallpaper]);
  useEffect(() => {
    setLayers((l) => (l[l.length - 1] === wallpaper ? l : [...l.slice(-1), wallpaper]));
  }, [wallpaper]);
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#05070d]" aria-hidden="true">
      {layers.map((w, i) => (
        <div
          key={w + i}
          className="wallpaper"
          style={{
            backgroundImage: `url(${asset(`wallpapers/${w}.webp`)})`,
            animation: i > 0 ? 'fade 0.6s ease-out' : undefined,
            filter: blur ? 'blur(28px) brightness(0.8)' : undefined,
            transform: blur ? 'scale(1.08)' : undefined,
          }}
        />
      ))}
    </div>
  );
}

function SnapPreview() {
  const preview = useOS((s) => s.snapPreview);
  const { w } = useViewport();
  if (!preview) return null;
  const style =
    preview === 'max'
      ? { left: 8, top: 8, right: 8, bottom: TASKBAR_H + 8 }
      : preview === 'left'
        ? { left: 8, top: 8, width: w / 2 - 16, bottom: TASKBAR_H + 8 }
        : { right: 8, top: 8, width: w / 2 - 16, bottom: TASKBAR_H + 8 };
  return (
    <div
      className="absolute rounded-xl pointer-events-none z-[8000]"
      style={{
        ...style,
        background: 'color-mix(in srgb, var(--accent) 16%, rgb(255 255 255 / 0.08))',
        border: '1px solid color-mix(in srgb, var(--accent) 50%, transparent)',
        backdropFilter: 'blur(20px)',
        animation: 'fade 0.15s ease-out',
      }}
    />
  );
}

function WindowLayer() {
  const ids = useOS((s) => Object.keys(s.windows) as AppId[]);
  const { w: vw, h: vh } = useViewport();
  const idsKey = ids.join(',');

  // Keep every window reachable after the browser is resized.
  useEffect(() => {
    const { windows, setRect } = useOS.getState();
    const dh = vh - TASKBAR_H;
    Object.values(windows).forEach((win) => {
      if (!win) return;
      const w = Math.min(win.w, vw - 16);
      const h = Math.min(win.h, dh - 16);
      const x = Math.min(Math.max(win.x, -(w - 120)), vw - 120);
      const y = Math.min(Math.max(win.y, 0), dh - 40);
      if (w !== win.w || h !== win.h || x !== win.x || y !== win.y) setRect(win.id, { x, y, w, h });
    });
  }, [vw, vh, idsKey]);

  return (
    <div className="absolute inset-x-0 top-0 pointer-events-none" style={{ bottom: TASKBAR_H }}>
      {ids.map((id) => (
        <Window key={id} id={id} />
      ))}
      <SnapPreview />
    </div>
  );
}

const ICON_SIZES: Record<IconSize, { icon: number; row: number; label: string }> = {
  small: { icon: 30, row: 74, label: 'Small icons' },
  medium: { icon: 42, row: 92, label: 'Medium icons' },
  large: { icon: 56, row: 118, label: 'Large icons' },
};

function DesktopIcons() {
  const selected = useOS((s) => s.selectedIcons);
  const iconSize = useOS((s) => s.iconSize);
  const size = ICON_SIZES[iconSize];
  const { openApp, selectIcons, openContext } = useOS.getState();
  const refs = useRef(new Map<AppId, HTMLButtonElement>());
  const lastPointer = useRef<string>('mouse');
  const surface = useRef<HTMLDivElement>(null);
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const launch = (id: AppId) => {
    play('open');
    openApp(id);
    selectIcons([id]);
  };

  const onSurfaceDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    useOS.getState().setPanel(null);
    useOS.getState().closeContext();
    selectIcons([]);
    if (e.pointerType === 'touch') return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const bounds = el.getBoundingClientRect();
    const sx = e.clientX - bounds.left;
    const sy = e.clientY - bounds.top;
    const onMove = (ev: PointerEvent) => {
      const cx = ev.clientX - bounds.left;
      const cy = ev.clientY - bounds.top;
      const r = { x: Math.min(sx, cx), y: Math.min(sy, cy), w: Math.abs(cx - sx), h: Math.abs(cy - sy) };
      setMarquee(r);
      const hits: AppId[] = [];
      refs.current.forEach((node, id) => {
        const b = node.getBoundingClientRect();
        const bx = b.left - bounds.left;
        const by = b.top - bounds.top;
        if (bx < r.x + r.w && bx + b.width > r.x && by < r.y + r.h && by + b.height > r.y) hits.push(id);
      });
      selectIcons(hits);
    };
    const onUp = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      setMarquee(null);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  };

  const desktopMenu = (e: RMouseEvent) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    const s = useOS.getState();
    const nextWp = WALLPAPERS[(WALLPAPERS.findIndex((w) => w.id === s.wallpaper) + 1) % WALLPAPERS.length];
    openContext(e.clientX, e.clientY, [
      { label: 'View', heading: true },
      ...(Object.keys(ICON_SIZES) as IconSize[]).map((k) => ({ label: ICON_SIZES[k].label, checked: s.iconSize === k, onSelect: () => s.setIconSize(k) })),
      { divider: true },
      { label: 'Refresh', icon: <LuRefreshCw />, hint: 'F5', onSelect: () => { selectIcons([]); document.querySelectorAll<HTMLElement>('.desk-icon').forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 18, easing: 'ease-out', fill: 'backwards' })); } },
      { divider: true },
      { label: 'Search', icon: <LuSearch />, hint: 'Ctrl+K', onSelect: () => s.setPanel('search') },
      { label: 'Open Terminal', icon: <LuSquareTerminal />, hint: 'Ctrl+Shift+T', onSelect: () => s.openApp('terminal') },
      { label: 'Ask Neelabh AI', icon: <LuSparkles />, hint: 'Ctrl+Shift+A', onSelect: () => s.openApp('ai') },
      { label: 'Play a game', icon: <LuGamepad2 />, hint: 'Ctrl+Shift+G', onSelect: () => s.openApp('games') },
      { divider: true },
      { label: `Next wallpaper (${nextWp.label})`, icon: <LuImage />, onSelect: () => s.cycleWallpaper() },
      { label: s.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', icon: s.theme === 'dark' ? <LuSun /> : <LuMoon />, onSelect: () => s.setTheme(s.theme === 'dark' ? 'light' : 'dark') },
      { label: 'Personalize', icon: <LuPalette />, onSelect: () => s.openApp('settings') },
      { divider: true },
      { label: 'System information', icon: <LuCpu />, onSelect: () => s.openApp('sysinfo') },
    ]);
  };

  return (
    <div
      ref={surface}
      className="absolute inset-x-0 top-0 select-none"
      style={{ bottom: TASKBAR_H, touchAction: 'none' }}
      onPointerDown={onSurfaceDown}
      onContextMenu={desktopMenu}
    >
      <div
        className="absolute top-3 left-3 grid gap-x-1.5 gap-y-1 pointer-events-none content-start"
        style={{ gridAutoFlow: 'column', gridTemplateRows: `repeat(auto-fill, ${size.row}px)`, bottom: 8 }}
        role="list"
        aria-label="Desktop"
      >
        {DESKTOP_APPS.map((id) => (
          <button
            key={id}
            ref={(n) => {
              if (n) refs.current.set(id, n);
              else refs.current.delete(id);
            }}
            type="button"
            role="listitem"
            className="desk-icon pointer-events-auto"
            data-selected={selected.includes(id)}
            data-size={iconSize}
            aria-label={`${APP_META[id].label} — ${APP_META[id].description}. Press Enter to open.`}
            onPointerDown={(e) => (lastPointer.current = e.pointerType)}
            onClick={(e) => {
              if (lastPointer.current === 'touch') return launch(id);
              if (e.ctrlKey || e.metaKey) selectIcons(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
              else selectIcons([id]);
            }}
            onDoubleClick={() => launch(id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                launch(id);
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              selectIcons([id]);
              openContext(e.clientX, e.clientY, [
                { label: 'Open', onSelect: () => launch(id) },
                { divider: true },
                { label: APP_META[id].description, disabled: true },
              ]);
            }}
          >
            <AppIcon id={id} size={size.icon} />
            <span className="line-clamp-2">{APP_META[id].label}</span>
          </button>
        ))}
      </div>
      {marquee && <div className="marquee" style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }} />}
    </div>
  );
}

function usePanelDismiss() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const s = useOS.getState();
      if (s.panel && !t.closest('[data-panel]') && !t.closest('[data-panel-trigger]')) s.setPanel(null);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, []);
}

export function Desktop() {
  const panel = useOS((s) => s.panel);
  const wallpaper = useOS((s) => s.wallpaper);
  const openCount = useOS((s) => selectOpenIds(s).length);
  useShortcuts();
  usePanelDismiss();

  return (
    <div className="fixed inset-0 overflow-hidden" data-open-windows={openCount} style={{ ['--mica-img' as string]: `url(${asset(`wallpapers/${wallpaper}-mica.webp`)})` }}>
      <Wallpaper />
      <DesktopIcons />
      <WindowLayer />
      <Taskbar />
      {panel === 'start' && <StartMenu />}
      {panel === 'search' && <SearchPanel />}
      {panel === 'notifications' && <NotificationCenter />}
      {panel === 'quick' && <QuickSettings />}
      <Toasts />
      <AltTab />
      <ContextMenu />
    </div>
  );
}
