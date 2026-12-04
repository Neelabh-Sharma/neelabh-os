import { memo, Suspense, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent, type MouseEvent as RMouseEvent } from 'react';
import { APP_META, type AppId } from '../apps/meta';
import { APP_COMPONENTS } from '../apps/registry';
import { useOS, TASKBAR_H, type Rect, type Snap } from '../store/os';
import { useViewport } from '../hooks/useViewport';
import { AppIcon } from './AppIcon';
import { AppLoading } from '../components/ui';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { clamp } from '../lib/utils';
import { play } from '../lib/sound';

type Dir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
const DIRS: Dir[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const TITLE_H = 36;
/** How much of a window must stay on screen horizontally. */
const KEEP_VISIBLE = 120;

function displayRect(r: Rect, maximized: boolean, snap: Snap, vw: number, vh: number): Rect {
  if (maximized) return { x: 0, y: 0, w: vw, h: vh };
  if (snap === 'left') return { x: 0, y: 0, w: Math.round(vw / 2), h: vh };
  if (snap === 'right') return { x: Math.round(vw / 2), y: 0, w: vw - Math.round(vw / 2), h: vh };
  return r;
}

function applyStyle(el: HTMLElement | null, r: Rect) {
  if (!el) return;
  el.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
  el.style.width = `${r.w}px`;
  el.style.height = `${r.h}px`;
  // Keep the Mica sample aligned with the wallpaper behind the window.
  el.style.setProperty('--mx', `${-r.x}px`);
  el.style.setProperty('--my', `${-r.y}px`);
}

const Glyph = {
  min: (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M0 5.5h10" stroke="currentColor" strokeWidth="1" />
    </svg>
  ),
  max: (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect x="0.5" y="0.5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  ),
  restore: (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect x="0.5" y="2.5" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M2.5 2.5V1.8A1.3 1.3 0 0 1 3.8 .5H8.2A1.3 1.3 0 0 1 9.5 1.8V6.2A1.3 1.3 0 0 1 8.2 7.5H7.5" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  ),
  close: (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M.5.5l9 9M9.5.5l-9 9" stroke="currentColor" strokeWidth="1" />
    </svg>
  ),
};

export const Window = memo(function Window({ id }: { id: AppId }) {
  const win = useOS((s) => s.windows[id]);
  const isFocused = useOS((s) => s.focused === id);
  const { w: vw, h: vhFull } = useViewport();
  const vh = vhFull - TASKBAR_H;
  const ref = useRef<HTMLDivElement>(null);
  const live = useRef<Rect | null>(null);
  const [animGeo, setAnimGeo] = useState(false);
  const [settled, setSettled] = useState(false);
  const first = useRef(true);

  const meta = APP_META[id];
  const App = APP_COMPONENTS[id];

  const maximized = !!win?.maximized;
  const snap = win?.snap ?? null;
  const minimized = !!win?.minimized;

  // Animate geometry only for maximize / snap / restore transitions — never while dragging.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setAnimGeo(true);
    const t = window.setTimeout(() => setAnimGeo(false), 260);
    return () => clearTimeout(t);
  }, [maximized, snap]);

  // After the minimize animation finishes, hide the window from hit-testing and the a11y tree.
  useEffect(() => {
    if (!minimized) {
      setSettled(false);
      return;
    }
    const t = window.setTimeout(() => setSettled(true), 220);
    return () => clearTimeout(t);
  }, [minimized]);

  if (!win) return null;

  const rect = live.current ?? displayRect(win, maximized, snap, vw, vh);
  const { focus, setRect, minimize, toggleMaximize, closeApp, setSnapPreview, openContext } = useOS.getState();

  const startDrag = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const startY = e.clientY;
    const fromRect = displayRect(win, maximized, snap, vw, vh);
    const attached = maximized || !!snap;
    let origin: { x: number; y: number; px: number; py: number } | null = attached ? null : { x: fromRect.x, y: fromRect.y, px: startX, py: startY };
    let moved = false;
    let preview: Snap | 'max' = null;

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 4) return;
      if (!moved) document.body.style.cursor = 'default';
      moved = true;
      if (!origin) {
        // Dragging a maximized/snapped window restores it under the cursor (like Windows).
        const ratio = (startX - fromRect.x) / fromRect.w;
        const nx = ev.clientX - ratio * win.w;
        const ny = Math.max(0, ev.clientY - TITLE_H / 2);
        live.current = { x: nx, y: ny, w: win.w, h: win.h };
        origin = { x: nx, y: ny, px: ev.clientX, py: ev.clientY };
        setRect(id, { maximized: false, snap: null });
      }
      const r = live.current ?? { ...fromRect };
      const x = clamp(origin.x + ev.clientX - origin.px, -(r.w - KEEP_VISIBLE), vw - KEEP_VISIBLE);
      const y = clamp(origin.y + ev.clientY - origin.py, 0, vh - TITLE_H);
      live.current = { ...r, x, y };
      applyStyle(ref.current, live.current);

      preview = ev.clientY <= 3 ? 'max' : ev.clientX <= 3 ? 'left' : ev.clientX >= vw - 4 ? 'right' : null;
      if (vw < 700 && preview !== 'max') preview = null;
      setSnapPreview(preview);
    };
    const onUp = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      document.body.style.cursor = '';
      setSnapPreview(null);
      const r = live.current;
      live.current = null;
      if (!moved || !r) return;
      if (preview === 'max') setRect(id, { x: r.x, y: Math.max(0, r.y), maximized: true, snap: null });
      else if (preview === 'left' || preview === 'right') setRect(id, { x: clamp(r.x, 0, vw - r.w), y: Math.max(8, r.y), maximized: false, snap: preview });
      else setRect(id, { x: Math.round(r.x), y: Math.round(r.y), w: r.w, h: r.h });
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  };

  const startResize = (dir: Dir) => (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const r0 = { x: win.x, y: win.y, w: win.w, h: win.h };
    const [minW, minH] = meta.minSize;
    const sx = e.clientX;
    const sy = e.clientY;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      const r = { ...r0 };
      if (dir.includes('e')) r.w = clamp(r0.w + dx, minW, vw - r0.x);
      if (dir.includes('s')) r.h = clamp(r0.h + dy, minH, vh - r0.y);
      if (dir.includes('w')) {
        r.w = clamp(r0.w - dx, minW, r0.x + r0.w);
        r.x = r0.x + r0.w - r.w;
      }
      if (dir.includes('n')) {
        r.h = clamp(r0.h - dy, minH, r0.y + r0.h);
        r.y = r0.y + r0.h - r.h;
      }
      live.current = r;
      applyStyle(ref.current, r);
    };
    const onUp = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      const r = live.current;
      live.current = null;
      if (r) setRect(id, { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) });
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  };

  const close = () => {
    play('close');
    closeApp(id);
  };

  const titleMenu = (e: RMouseEvent) => {
    e.preventDefault();
    openContext(e.clientX, e.clientY, [
      { label: maximized || snap ? 'Restore' : 'Maximize', onSelect: () => toggleMaximize(id) },
      { label: 'Minimize', onSelect: () => minimize(id) },
      { divider: true },
      { label: 'Close', onSelect: close },
    ]);
  };

  const canResize = !maximized && !snap;

  return (
    <div
      ref={ref}
      className={`win-shell ${animGeo ? 'animate-geometry' : ''} ${settled ? 'settled' : ''}`}
      style={{ transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`, width: rect.w, height: rect.h, zIndex: win.z, ['--mx' as string]: `${-rect.x}px`, ['--my' as string]: `${-rect.y}px` }}
      data-inactive={!isFocused}
      data-maximized={maximized}
      data-snap={snap ?? undefined}
      data-minimized={minimized}
      data-closing={win.status === 'closing'}
      role="dialog"
      aria-label={meta.title}
      aria-hidden={minimized && settled ? true : undefined}
      onPointerDownCapture={() => focus(id)}
      onKeyDown={(e) => {
        if (e.altKey && e.key === 'F4') {
          e.preventDefault();
          close();
        }
      }}
    >
      <div className="win-frame bg-win">
        <div
          className="win-titlebar flex items-center h-9 shrink-0 select-none"
          style={{ touchAction: 'none' }}
          onPointerDown={startDrag}
          onDoubleClick={(e) => {
            if (!(e.target as HTMLElement).closest('button')) toggleMaximize(id);
          }}
          onContextMenu={titleMenu}
        >
          <div className={`flex items-center gap-2.5 pl-3.5 min-w-0 flex-1 ${isFocused ? 'text-fg' : 'text-fg-3'}`}>
            <AppIcon id={id} size={16} />
            <span className="text-[12px] truncate">{meta.title}</span>
          </div>
          <div className="flex h-full shrink-0">
            <button type="button" className="caption-btn" aria-label="Minimize" onClick={() => minimize(id)}>
              {Glyph.min}
            </button>
            <button type="button" className="caption-btn" aria-label={maximized || snap ? 'Restore' : 'Maximize'} onClick={() => toggleMaximize(id)}>
              {maximized || snap ? Glyph.restore : Glyph.max}
            </button>
            <button type="button" className="caption-btn close" aria-label="Close" onClick={close}>
              {Glyph.close}
            </button>
          </div>
        </div>
        <div
          className="flex-1 min-h-0 relative"
          onScrollCapture={(e) => {
            const t = e.target as HTMLElement;
            if (ref.current && t.scrollHeight > t.clientHeight) ref.current.dataset.scrolled = String(t.scrollTop > 2);
          }}
        >
          <ErrorBoundary name={meta.title}>
            <Suspense fallback={<AppLoading id={id} />}>
              <App params={win.params} nonce={win.nonce} />
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>
      {canResize && DIRS.map((d) => <div key={d} className="resize-h" data-dir={d} onPointerDown={startResize(d)} style={{ touchAction: 'none' }} />)}
    </div>
  );
});
