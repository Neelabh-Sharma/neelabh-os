import type { ReactNode } from 'react';
import { LuWifi, LuWifiOff, LuMoon, LuSun, LuVolume2, LuVolumeX, LuImage, LuSettings, LuBatteryFull, LuBatteryCharging, LuCpu } from 'react-icons/lu';
import { useOS, WALLPAPERS } from '../store/os';
import { useBattery, useOnline } from '../hooks/useSystem';
import { cn } from '../lib/utils';
import { play } from '../lib/sound';

function Tile({ on, icon, label, sub, onClick }: { on?: boolean; icon: ReactNode; label: string; sub?: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className={cn('h-12 w-full rounded-md grid place-items-center border transition-colors', on ? 'bg-accent text-on-accent border-transparent' : 'bg-card-2 border-line-strong text-fg', onClick && !on && 'group-hover:bg-subtle-2')}>{icon}</span>
      <span className="text-[12px] text-fg mt-1.5 leading-tight">{label}</span>
      {sub && <span className="text-[11px] text-fg-3 leading-tight">{sub}</span>}
    </>
  );
  if (!onClick)
    return (
      <div className="flex flex-col items-center text-center" role="status" aria-label={`${label}${sub ? `: ${sub}` : ''}`}>
        {inner}
      </div>
    );
  return (
    <button type="button" className="group flex flex-col items-center text-center" aria-pressed={on} onClick={onClick}>
      {inner}
    </button>
  );
}

export function QuickSettings() {
  const theme = useOS((s) => s.theme);
  const sound = useOS((s) => s.sound);
  const volume = useOS((s) => s.volume);
  const wallpaper = useOS((s) => s.wallpaper);
  const { setTheme, setSound, setVolume, cycleWallpaper, openApp } = useOS.getState();
  const online = useOnline();
  const battery = useBattery();
  const wp = WALLPAPERS.find((w) => w.id === wallpaper);

  return (
    <div data-panel role="dialog" aria-label="Quick settings" className="absolute right-3 bottom-[56px] w-[min(360px,calc(100vw-24px))] z-[9500] acrylic-strong rounded-lg flyout-right overflow-hidden" style={{ boxShadow: 'var(--shadow-flyout)' }}>
      <div className="p-5 grid grid-cols-3 gap-x-3 gap-y-4">
        <Tile on={online} icon={online ? <LuWifi size={18} /> : <LuWifiOff size={18} />} label="Network" sub={online ? 'Connected' : 'Offline'} />
        <Tile on={theme === 'dark'} icon={theme === 'dark' ? <LuMoon size={18} /> : <LuSun size={18} />} label="Dark mode" sub={theme === 'dark' ? 'On' : 'Off'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
        <Tile
          on={sound}
          icon={sound ? <LuVolume2 size={18} /> : <LuVolumeX size={18} />}
          label="Sound effects"
          sub={sound ? 'On' : 'Off'}
          onClick={() => {
            setSound(!sound);
            if (!sound) window.setTimeout(() => play('notify'), 30);
          }}
        />
        <Tile icon={<LuImage size={18} />} label="Wallpaper" sub={wp?.label} onClick={cycleWallpaper} />
        <Tile icon={<LuCpu size={18} />} label="System info" onClick={() => openApp('sysinfo')} />
        <Tile icon={<LuSettings size={18} />} label="Settings" onClick={() => openApp('settings')} />
      </div>
      <div className="px-5 pb-5 flex items-center gap-3">
        <button type="button" className="tb-btn h-8 min-w-8" aria-label={sound ? 'Mute sound effects' : 'Enable sound effects'} onClick={() => setSound(!sound)}>
          {sound && volume > 0 ? <LuVolume2 size={17} /> : <LuVolumeX size={17} />}
        </button>
        <input
          type="range"
          className="slider flex-1"
          min={0}
          max={100}
          value={Math.round(volume * 100)}
          aria-label="Sound effects volume"
          disabled={!sound}
          style={{ ['--pct' as string]: `${Math.round(volume * 100)}%`, opacity: sound ? 1 : 0.45 }}
          onChange={(e) => setVolume(Number(e.target.value) / 100)}
          onPointerUp={() => play('click')}
        />
        <span className="w-9 text-right text-[12px] text-fg-2 tabular-nums">{Math.round(volume * 100)}</span>
      </div>
      <div className="h-12 border-t border-line bg-subtle flex items-center px-5 text-[12.5px] text-fg-2 gap-2">
        {battery.supported && battery.level != null ? (
          <>
            {battery.charging ? <LuBatteryCharging size={17} /> : <LuBatteryFull size={17} />}
            {Math.round(battery.level * 100)}%{battery.charging ? ' · charging' : ''}
          </>
        ) : (
          <span>Battery status isn’t exposed by this browser</span>
        )}
      </div>
    </div>
  );
}
