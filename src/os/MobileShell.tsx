import { Suspense, useState, type ReactNode } from 'react';
import { LuHouse, LuSearch, LuLayers, LuChevronLeft, LuX, LuWifi, LuWifiOff, LuBatteryFull, LuBatteryCharging, LuSun, LuMoon, LuSend, LuFolderOpen } from 'react-icons/lu';
import { useOS, selectOpenIds } from '../store/os';
import { APP_META, START_APPS, type AppId } from '../apps/meta';
import { APP_COMPONENTS } from '../apps/registry';
import { useClock } from '../hooks/useClock';
import { useBattery, useOnline } from '../hooks/useSystem';
import { profile } from '../data/profile';
import { AppIcon } from './AppIcon';
import { Wallpaper } from './Desktop';
import { SearchPanel } from './SearchPanel';
import { AppLoading, Avatar } from '../components/ui';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { cn } from '../lib/utils';

type Sheet = 'search' | 'recents' | null;

function StatusBar({ dark }: { dark: boolean }) {
  const now = useClock();
  const online = useOnline();
  const battery = useBattery();
  return (
    <div className={cn('h-7 shrink-0 flex items-center justify-between px-5 text-[12.5px] font-semibold relative z-20', dark ? 'text-white' : 'text-fg')} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <span>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
      <span className="flex items-center gap-1.5">
        {online ? <LuWifi size={14} /> : <LuWifiOff size={14} />}
        {battery.supported && battery.level != null && <span className="text-[11.5px]">{Math.round(battery.level * 100)}%</span>}
        {battery.charging ? <LuBatteryCharging size={16} /> : <LuBatteryFull size={16} />}
      </span>
    </div>
  );
}

function NavButton({ label, icon, active, onClick }: { label: string; icon: ReactNode; active?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-current={active} className={cn('flex-1 flex flex-col items-center justify-center gap-1 text-[10.5px] h-full rounded-xl', active ? 'text-accent' : 'text-fg-2')}>
      <span className={cn('w-12 h-7 grid place-items-center rounded-full transition-colors', active && 'bg-accent/15')}>{icon}</span>
      {label}
    </button>
  );
}

function MobileToast() {
  const toasts = useOS((s) => s.toasts);
  const notices = useOS((s) => s.notices);
  const n = notices.find((x) => x.id === toasts[toasts.length - 1]);
  if (!n) return null;
  return (
    <button
      type="button"
      className="absolute top-9 inset-x-3 z-50 acrylic-strong rounded-2xl p-3.5 flex gap-3 text-left"
      style={{ boxShadow: 'var(--shadow-flyout)', animation: 'pop 0.25s cubic-bezier(0.1,0.9,0.2,1)' }}
      onClick={() => {
        useOS.getState().dismissToast(n.id);
        if (n.app) useOS.getState().openApp(n.app, n.params);
      }}
    >
      {n.app && <AppIcon id={n.app} size={24} />}
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold">{n.title}</span>
        <span className="block text-[12.5px] text-fg-2">{n.body}</span>
      </span>
    </button>
  );
}

export default function MobileShell() {
  const openIds = useOS(selectOpenIds);
  const active = useOS((s) => {
    const f = s.focused;
    return f && s.windows[f] && !s.windows[f]!.minimized && s.windows[f]!.status === 'open' ? f : null;
  });
  const windows = useOS((s) => s.windows);
  const theme = useOS((s) => s.theme);
  const { openApp, minimize, closeApp, setTheme } = useOS.getState();
  const [sheet, setSheet] = useState<Sheet>(null);

  const launch = (id: AppId, params?: Record<string, string>) => {
    setSheet(null);
    openApp(id, params);
  };
  const goHome = () => {
    setSheet(null);
    if (active) minimize(active);
  };

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-win">
      <Wallpaper />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/45 pointer-events-none" />
      <StatusBar dark={!active || theme === 'dark'} />
      <MobileToast />

      {/* Home / launcher */}
      <div className="relative flex-1 min-h-0 overflow-y-auto px-4 pt-3 pb-4" aria-hidden={!!active || undefined}>
        <button type="button" onClick={() => setSheet('search')} className="w-full h-11 rounded-full acrylic border border-white/15 flex items-center gap-3 px-4 text-[13.5px] text-fg-2 text-left">
          <LuSearch size={16} /> Search apps, projects, skills
        </button>

        <section className="mt-4 acrylic rounded-3xl p-5 border border-white/10" style={{ boxShadow: '0 10px 30px rgb(0 0 0 / 0.25)' }}>
          <div className="flex items-center gap-4">
            <Avatar size={60} />
            <div className="min-w-0">
              <h1 className="text-[19px] font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                {profile.name}
              </h1>
              <p className="text-[12.5px] text-fg-2 mt-0.5">Full Stack Engineer · AI/ML · Systems</p>
            </div>
          </div>
          <p className="text-[13px] text-fg-2 mt-3 line-clamp-3">{profile.intro}</p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button type="button" className="btn btn-accent h-10 rounded-xl" onClick={() => launch('projects')}>
              <LuFolderOpen size={16} /> Projects
            </button>
            <button type="button" className="btn h-10 rounded-xl" onClick={() => launch('contact')}>
              <LuSend size={16} /> Contact
            </button>
          </div>
        </section>

        <div className="grid grid-cols-4 gap-y-5 gap-x-2 mt-6">
          {START_APPS.map((id) => (
            <button key={id} type="button" onClick={() => launch(id)} className="flex flex-col items-center gap-1.5 text-[11.5px] text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
              <span className="w-14 h-14 rounded-2xl grid place-items-center bg-white/12 border border-white/15 backdrop-blur-md">
                <AppIcon id={id} size={34} />
              </span>
              <span className="truncate max-w-full">{APP_META[id].label}</span>
            </button>
          ))}
        </div>

        <div className="flex justify-center mt-7">
          <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="h-9 px-4 rounded-full acrylic border border-white/15 text-[12.5px] inline-flex items-center gap-2">
            {theme === 'dark' ? <LuSun size={14} /> : <LuMoon size={14} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </div>

      {/* Full-screen apps — kept mounted so state survives switching */}
      {openIds.map((id) => {
        const visible = id === active;
        const w = windows[id];
        const App = APP_COMPONENTS[id];
        return (
          <section
            key={id}
            className={cn('absolute inset-x-0 z-30 bg-win flex flex-col', !visible && 'hidden')}
            style={{ top: 'calc(28px + env(safe-area-inset-top))', bottom: 'calc(64px + env(safe-area-inset-bottom))', animation: visible ? 'sheet-up 0.28s cubic-bezier(0.1,0.9,0.2,1)' : undefined, borderRadius: '16px 16px 0 0', boxShadow: '0 -8px 30px rgb(0 0 0 / 0.3)' }}
            aria-label={APP_META[id].title}
            aria-hidden={!visible || undefined}
          >
            <header className="h-12 shrink-0 flex items-center gap-1 px-1.5 border-b border-line">
              <button type="button" className="w-10 h-10 grid place-items-center rounded-full hover:bg-subtle-2" aria-label="Back to home" onClick={() => minimize(id)}>
                <LuChevronLeft size={22} />
              </button>
              <AppIcon id={id} size={20} />
              <h2 className="text-[15px] font-semibold ml-2 flex-1 truncate">{APP_META[id].title}</h2>
              <button type="button" className="w-10 h-10 grid place-items-center rounded-full hover:bg-subtle-2" aria-label={`Close ${APP_META[id].title}`} onClick={() => closeApp(id)}>
                <LuX size={19} />
              </button>
            </header>
            <div className="flex-1 min-h-0 relative">
              <ErrorBoundary name={APP_META[id].title}>
                <Suspense fallback={<AppLoading />}>
                  <App params={w?.params ?? {}} nonce={w?.nonce ?? 0} mobile />
                </Suspense>
              </ErrorBoundary>
            </div>
          </section>
        );
      })}

      {/* Sheets */}
      {sheet && (
        <div className="absolute inset-0 z-40 bg-black/40" style={{ animation: 'fade 0.2s' }} onClick={() => setSheet(null)}>
          <div
            className="absolute inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] top-14 acrylic-strong rounded-t-3xl flex flex-col overflow-hidden"
            style={{ animation: 'sheet-up 0.28s cubic-bezier(0.1,0.9,0.2,1)' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={sheet === 'search' ? 'Search' : 'Open apps'}
          >
            <div className="w-10 h-1 rounded-full bg-fg-3 mx-auto mt-2.5 shrink-0" />
            {sheet === 'search' ? (
              <SearchPanel embedded onLaunch={() => setSheet(null)} />
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[16px] font-semibold">Open apps</h2>
                  {openIds.length > 0 && (
                    <button type="button" className="btn h-8 text-[12.5px]" onClick={() => openIds.forEach((id) => closeApp(id))}>
                      Close all
                    </button>
                  )}
                </div>
                {openIds.length === 0 ? (
                  <p className="text-[13px] text-fg-2 text-center py-12">No apps are open.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {openIds.map((id) => (
                      <div key={id} className="card relative">
                        <button type="button" className="w-full p-4 flex flex-col items-center gap-2.5" onClick={() => launch(id)}>
                          <AppIcon id={id} size={40} />
                          <span className="text-[12.5px]">{APP_META[id].title}</span>
                        </button>
                        <button type="button" aria-label={`Close ${APP_META[id].title}`} className="absolute top-1.5 right-1.5 w-8 h-8 grid place-items-center rounded-full hover:bg-subtle-2 text-fg-2" onClick={() => closeApp(id)}>
                          <LuX size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom navigation */}
      <nav className="relative z-50 shrink-0 acrylic-strong border-t border-line-strong flex items-stretch px-2" style={{ height: 'calc(64px + env(safe-area-inset-bottom))', paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label="Navigation">
        <NavButton label="Home" icon={<LuHouse size={20} />} active={!active && !sheet} onClick={goHome} />
        <NavButton label="Search" icon={<LuSearch size={20} />} active={sheet === 'search'} onClick={() => setSheet(sheet === 'search' ? null : 'search')} />
        <NavButton label="Projects" icon={<AppIcon id="projects" size={20} />} active={active === 'projects' && !sheet} onClick={() => launch('projects')} />
        <NavButton label="AI" icon={<AppIcon id="ai" size={20} />} active={active === 'ai' && !sheet} onClick={() => launch('ai')} />
        <NavButton label="Games" icon={<AppIcon id="games" size={20} />} active={active === 'games' && !sheet} onClick={() => launch('games')} />
        <NavButton
          label={`Apps${openIds.length ? ` · ${openIds.length}` : ''}`}
          icon={<LuLayers size={20} />}
          active={sheet === 'recents'}
          onClick={() => setSheet(sheet === 'recents' ? null : 'recents')}
        />
      </nav>
    </div>
  );
}
