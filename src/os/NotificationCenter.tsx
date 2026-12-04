import { useEffect, useMemo, useState } from 'react';
import { LuChevronUp, LuChevronDown, LuX, LuBellOff, LuMoon } from 'react-icons/lu';
import { Toggle } from '../components/ui';
import { useOS } from '../store/os';
import { useClock } from '../hooks/useClock';
import { AppIcon } from './AppIcon';
import { timeAgo, cn } from '../lib/utils';

function Calendar() {
  const today = useClock();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursor]);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i).toLocaleDateString([], { weekday: 'narrow' })), []);
  const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  return (
    <section className="acrylic-strong rounded-lg flyout-right" style={{ boxShadow: 'var(--shadow-flyout)' }} aria-label="Calendar">
      <div className="px-4 py-3 border-b border-line text-[13px] font-semibold">{today.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
      <div className="p-3">
        <div className="flex items-center justify-between px-1 mb-1">
          <span className="text-[13px] font-semibold">{cursor.toLocaleDateString([], { month: 'long', year: 'numeric' })}</span>
          <span className="flex">
            <button type="button" className="tb-btn h-8 min-w-8" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>
              <LuChevronUp size={16} />
            </button>
            <button type="button" className="tb-btn h-8 min-w-8" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>
              <LuChevronDown size={16} />
            </button>
          </span>
        </div>
        <div className="grid grid-cols-7 text-center text-[12px]">
          {weekdays.map((w, i) => (
            <span key={i} className="h-9 grid place-items-center text-fg-2">
              {w}
            </span>
          ))}
          {cells.map((d) => {
            const isToday = same(d, today);
            const inMonth = d.getMonth() === cursor.getMonth();
            return (
              <span key={d.toISOString()} className="h-9 grid place-items-center">
                <span className={cn('w-8 h-8 rounded-full grid place-items-center', isToday ? 'bg-accent text-on-accent font-semibold' : inMonth ? 'text-fg' : 'text-fg-3')}>{d.getDate()}</span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NotificationCenter() {
  const notices = useOS((s) => s.notices);
  const dnd = useOS((s) => s.dnd);
  const { setDnd, clearNotices, removeNotice, markAllRead, openApp, setPanel } = useOS.getState();
  useClock(30000);

  useEffect(() => {
    markAllRead();
  }, [markAllRead]);

  return (
    <div data-panel className="absolute right-3 bottom-[56px] w-[min(360px,calc(100vw-24px))] z-[9500] flex flex-col gap-3 max-h-[calc(100vh-68px)]" role="dialog" aria-label="Notifications and calendar">
      <section className="acrylic-strong rounded-lg flyout-right flex flex-col min-h-0" style={{ boxShadow: 'var(--shadow-flyout)' }}>
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-[13px] font-semibold">Notifications</h2>
          {notices.length > 0 && (
            <button type="button" className="btn h-7 text-[12px] px-2.5" onClick={clearNotices}>
              Clear all
            </button>
          )}
        </div>
        <div className="mx-3 mb-3 card px-3 py-2.5 flex items-center gap-3">
          <LuMoon size={15} className="text-fg-2" />
          <span className="flex-1 min-w-0">
            <span className="block text-[12.5px]">Do not disturb</span>
            <span className="block text-[11px] text-fg-3">{dnd ? 'Banners are hidden; notifications still collect here' : 'Show notification banners'}</span>
          </span>
          <Toggle checked={dnd} onChange={setDnd} label="Do not disturb" />
        </div>
        <div className="scroll-area px-3 pb-3 max-h-[300px] flex flex-col gap-2">
          {notices.length === 0 && (
            <div className="py-8 text-center text-fg-2 text-[13px] flex flex-col items-center gap-2">
              <LuBellOff size={20} className="text-fg-3" />
              No new notifications
            </div>
          )}
          {notices.map((n) => (
            <div key={n.id} className="card group relative">
              <button
                type="button"
                className="w-full text-left p-3 pr-9 flex gap-3 rounded-lg hover:bg-subtle"
                onClick={() => {
                  if (n.app) openApp(n.app, n.params);
                  setPanel(null);
                }}
              >
                <span className="pt-0.5">{n.app ? <AppIcon id={n.app} size={20} /> : null}</span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold">{n.title}</span>
                  <span className="block text-[12.5px] text-fg-2 mt-0.5">{n.body}</span>
                  <span className="block text-[11px] text-fg-3 mt-1.5">{timeAgo(n.time)}</span>
                </span>
              </button>
              <button type="button" aria-label="Dismiss notification" className="absolute top-2 right-2 w-7 h-7 grid place-items-center rounded-md text-fg-2 hover:bg-subtle-2 opacity-60 group-hover:opacity-100" onClick={() => removeNotice(n.id)}>
                <LuX size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>
      <Calendar />
    </div>
  );
}
