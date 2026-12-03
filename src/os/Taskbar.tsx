import type { MouseEvent as RMouseEvent } from 'react';
import { LuSearch, LuWifi, LuWifiOff, LuVolume2, LuVolumeX, LuBatteryFull, LuBatteryMedium, LuBatteryLow, LuBatteryCharging, LuBell } from 'react-icons/lu';
import { useOS, selectOpenIds, TASKBAR_H } from '../store/os';
import { APP_META, PINNED_APPS, type AppId } from '../apps/meta';
import { useClock } from '../hooks/useClock';
import { useBattery, useOnline } from '../hooks/useSystem';
import { AppIcon, OSLogo } from './AppIcon';
import { play } from '../lib/sound';

function TaskbarApp({ id }: { id: AppId }) {
  const win = useOS((s) => s.windows[id]);
  const focused = useOS((s) => s.focused === id);
  const running = !!win && win.status === 'open';
  const { taskbarActivate, openContext, closeApp, minimize, focus, openApp } = useOS.getState();
  const meta = APP_META[id];

  const menu = (e: RMouseEvent) => {
    e.preventDefault();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    openContext(rect.left, rect.top - 8, [
      { label: meta.title, icon: <AppIcon id={id} size={16} />, onSelect: () => (running ? focus(id) : openApp(id)) },
      ...(running
        ? [
            { label: win!.minimized ? 'Restore' : 'Minimize', onSelect: () => (win!.minimized ? focus(id) : minimize(id)) },
            { divider: true },
            { label: 'Close window', onSelect: () => closeApp(id) },
          ]
        : []),
    ]);
  };

  return (
    <button
      type="button"
      className="tb-btn tip"
      data-tip={meta.title}
      data-active={running && focused && !win!.minimized}
      aria-label={`${meta.title}${running ? (win!.minimized ? ' (minimized)' : ' (running)') : ''}`}
      aria-pressed={running && focused}
      onClick={() => {
        if (!running) play('open');
        taskbarActivate(id);
      }}
      onContextMenu={menu}
    >
      <AppIcon id={id} size={24} />
      {running && <span className="tb-ind" data-focused={focused && !win!.minimized} />}
    </button>
  );
}

function Tray() {
  const now = useClock();
  const battery = useBattery();
  const online = useOnline();
  const sound = useOS((s) => s.sound);
  const panel = useOS((s) => s.panel);
  const unread = useOS((s) => s.notices.filter((n) => !n.read).length);
  const { togglePanel, showDesktop } = useOS.getState();

  const BatteryIcon = battery.charging ? LuBatteryCharging : battery.level == null || battery.level > 0.66 ? LuBatteryFull : battery.level > 0.25 ? LuBatteryMedium : LuBatteryLow;
  const pct = battery.level != null ? `${Math.round(battery.level * 100)}%` : null;

  return (
    <div className="flex items-center h-full justify-end gap-0.5 pr-0">
      <button
        type="button"
        data-panel-trigger
        className="tb-btn px-2.5 gap-0 !flex items-center tip"
        data-tip={`${online ? 'Connected' : 'Offline'} · Sound effects ${sound ? 'on' : 'off'}${pct ? ` · Battery ${pct}` : ''}`}
        data-active={panel === 'quick'}
        aria-label="Quick settings"
        aria-expanded={panel === 'quick'}
        onClick={() => togglePanel('quick')}
      >
        <span className="flex items-center gap-2.5 text-fg">
          {online ? <LuWifi size={16} /> : <LuWifiOff size={16} />}
          {sound ? <LuVolume2 size={16} /> : <LuVolumeX size={16} />}
          <BatteryIcon size={17} />
        </span>
      </button>
      <button
        type="button"
        data-panel-trigger
        className="tb-btn px-2.5 !flex items-center gap-2"
        data-active={panel === 'notifications'}
        aria-label={`${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}, ${now.toLocaleDateString()}. Notifications${unread ? `: ${unread} unread` : ''}`}
        aria-expanded={panel === 'notifications'}
        onClick={() => togglePanel('notifications')}
      >
        <span className="text-right leading-[1.25] text-[12px] text-fg">
          <span className="block">{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
          <span className="block">{now.toLocaleDateString()}</span>
        </span>
        {unread > 0 ? (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-on-accent text-[10.5px] font-semibold grid place-items-center">{unread}</span>
        ) : (
          <LuBell size={14} className="text-fg-2" />
        )}
      </button>
      <button type="button" className="w-[10px] h-full ml-1 border-l border-line hover:bg-subtle-2 tip" data-tip="Show desktop" aria-label="Show desktop" onClick={showDesktop} />
    </div>
  );
}

export function Taskbar() {
  const panel = useOS((s) => s.panel);
  const openIds = useOS(selectOpenIds);
  const { togglePanel } = useOS.getState();
  const extra = openIds.filter((id) => !PINNED_APPS.includes(id));

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-[9000] acrylic-strong border-t border-line-strong grid grid-cols-[1fr_auto_1fr] items-center px-2"
      style={{ height: TASKBAR_H }}
      role="toolbar"
      aria-label="Taskbar"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div />
      <nav className="flex items-center gap-1" aria-label="Pinned and running apps">
        <button
          type="button"
          data-panel-trigger
          className="tb-btn tip"
          data-tip="Start"
          data-active={panel === 'start'}
          aria-label="Start"
          aria-expanded={panel === 'start'}
          onClick={() => {
            play('click');
            togglePanel('start');
          }}
        >
          <OSLogo size={24} />
        </button>
        <button type="button" data-panel-trigger className="tb-btn tip" data-tip="Search (Ctrl+K)" data-active={panel === 'search'} aria-label="Search" aria-expanded={panel === 'search'} onClick={() => togglePanel('search')}>
          <LuSearch size={20} className="text-fg" />
        </button>
        {PINNED_APPS.map((id) => (
          <TaskbarApp key={id} id={id} />
        ))}
        {extra.length > 0 && <span className="w-px h-6 bg-line-strong mx-1" aria-hidden="true" />}
        {extra.map((id) => (
          <TaskbarApp key={id} id={id} />
        ))}
      </nav>
      <Tray />
    </div>
  );
}
