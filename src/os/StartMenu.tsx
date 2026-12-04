import { useEffect, useRef, useState } from 'react';
import { LuPower, LuSearch, LuLock, LuRotateCw, LuChevronRight, LuChevronLeft, LuSettings } from 'react-icons/lu';
import { useOS } from '../store/os';
import { APP_META, START_APPS } from '../apps/meta';
import { projects } from '../data/projects';
import { profile } from '../data/profile';
import { AppIcon } from './AppIcon';
import { Avatar } from '../components/ui';
import { play } from '../lib/sound';

export function StartMenu() {
  const { openApp, setPanel, setPhase } = useOS.getState();
  const [power, setPower] = useState(false);
  const [view, setView] = useState<'pinned' | 'all'>('pinned');
  const first = useRef<HTMLInputElement>(null);
  const allApps = [...START_APPS].sort((a, b) => APP_META[a].title.localeCompare(APP_META[b].title));

  useEffect(() => {
    first.current?.focus();
  }, []);

  const launch = (id: (typeof START_APPS)[number], params?: Record<string, string>) => {
    play('open');
    openApp(id, params);
  };

  return (
    <div className="absolute inset-x-0 bottom-[56px] flex justify-center pointer-events-none z-[9500] px-2">
      <div
        data-panel
        role="dialog"
        aria-label="Start"
        className="pointer-events-auto w-full max-w-[640px] acrylic-strong rounded-lg flyout-up flex flex-col overflow-hidden"
        style={{ boxShadow: 'var(--shadow-flyout)', maxHeight: 'calc(100vh - 72px)' }}
      >
        <div className="px-8 pt-7 pb-2">
          <label className="relative block">
            <span className="sr-only">Search</span>
            <LuSearch size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-fg-3 pointer-events-none" />
            <input
              ref={first}
              className="w-full h-9 rounded-full bg-card-2 border border-line-strong border-b-fg-3 pl-11 pr-16 text-[13px] outline-none placeholder:text-fg-3 focus:border-b-2 focus:border-b-accent"
              placeholder="Type to search apps, projects, skills"
              onChange={(e) => e.target.value && setPanel('search', e.target.value)}
              aria-label="Search"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 kbd pointer-events-none">Ctrl K</span>
          </label>
        </div>

        <div className="flex-1 min-h-0 scroll-area px-8 pb-4">
          {view === 'all' ? (
            <div style={{ animation: 'flyout-right 0.2s cubic-bezier(0.1,0.9,0.2,1)' }}>
              <div className="flex items-center justify-between mt-4 mb-2 pl-3">
                <h2 className="text-[13.5px] font-semibold">All apps</h2>
                <button type="button" className="btn h-7 text-[12px] px-2.5" onClick={() => setView('pinned')}>
                  <LuChevronLeft size={14} /> Back
                </button>
              </div>
              <div className="grid gap-0.5">
                {allApps.map((id, i) => {
                  const letter = APP_META[id].title[0].toUpperCase();
                  const showLetter = i === 0 || APP_META[allApps[i - 1]].title[0].toUpperCase() !== letter;
                  return (
                    <div key={id}>
                      {showLetter && <div className="text-[11.5px] font-semibold text-fg-3 px-3 pt-2 pb-1">{letter}</div>}
                      <button type="button" onClick={() => launch(id)} className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-subtle-2 text-left">
                        <AppIcon id={id} size={26} />
                        <span className="min-w-0">
                          <span className="block text-[13px]">{APP_META[id].title}</span>
                          <span className="block text-[11.5px] text-fg-3 truncate">{APP_META[id].description}</span>
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
          <>
          <div className="flex items-center justify-between mt-4 mb-2 pl-3">
            <h2 className="text-[13.5px] font-semibold">Pinned</h2>
            <button type="button" className="btn h-7 text-[12px] px-2.5" onClick={() => setView('all')}>
              All apps <LuChevronRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-3 min-[480px]:grid-cols-5 min-[600px]:grid-cols-6 gap-y-1">
            {START_APPS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => launch(id)}
                className="flex flex-col items-center gap-2 py-3 px-1 rounded-md hover:bg-subtle-2 focus-visible:bg-subtle-2 text-[12px] text-fg text-center"
                title={APP_META[id].description}
              >
                <AppIcon id={id} size={32} />
                <span className="leading-tight line-clamp-2">{APP_META[id].label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mt-6 mb-2 pl-3">
            <h2 className="text-[13.5px] font-semibold">Recommended</h2>
            <button type="button" className="btn h-7 text-[12px] px-2.5" onClick={() => launch('projects')}>
              All projects <LuChevronRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-1">
            {projects.map((p) => (
              <button key={p.id} type="button" onClick={() => launch('projects', { project: p.id })} className="flex items-center gap-3 p-2.5 rounded-md hover:bg-subtle-2 text-left">
                <span className="w-8 h-8 rounded-md grid place-items-center shrink-0 text-[13px] font-semibold text-white" style={{ background: `linear-gradient(135deg, ${p.accent}, color-mix(in srgb, ${p.accent} 55%, black))` }}>
                  {p.name[0]}
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] truncate">{p.name}</span>
                  <span className="block text-[11.5px] text-fg-2 truncate">{p.tagline}</span>
                </span>
              </button>
            ))}
            <button type="button" onClick={() => launch('resume')} className="flex items-center gap-3 p-2.5 rounded-md hover:bg-subtle-2 text-left">
              <AppIcon id="resume" size={32} />
              <span className="min-w-0">
                <span className="block text-[12.5px] truncate">Resume</span>
                <span className="block text-[11.5px] text-fg-2 truncate">View, download or print</span>
              </span>
            </button>
          </div>
          </>
          )}
        </div>

        <div className="h-16 shrink-0 border-t border-line bg-subtle flex items-center justify-between px-8 relative">
          <button type="button" className="flex items-center gap-3 rounded-md px-2 py-1.5 -ml-2 hover:bg-subtle-2" onClick={() => launch('about')}>
            <Avatar size={32} />
            <span className="text-left">
              <span className="block text-[12.5px]">{profile.name}</span>
              <span className="block text-[11px] text-fg-2">Full Stack · AI/ML · Systems</span>
            </span>
          </button>
          <div className="flex items-center gap-1">
            <button type="button" className="tb-btn" aria-label="Settings" onClick={() => launch('settings')}>
              <LuSettings size={17} />
            </button>
            <button type="button" className="tb-btn" aria-label="Power" aria-expanded={power} onClick={() => setPower((p) => !p)}>
              <LuPower size={17} />
            </button>
          </div>
          {power && (
            <div role="menu" className="absolute right-6 bottom-14 w-44 acrylic-strong rounded-lg p-1 flyout-up" style={{ boxShadow: 'var(--shadow-flyout)' }}>
              <button type="button" role="menuitem" className="nav-item" onClick={() => setPhase('locked')}>
                <LuLock size={15} /> Lock
              </button>
              <button
                type="button"
                role="menuitem"
                className="nav-item"
                onClick={() => {
                  useOS.setState({ windows: {}, order: [], focused: null });
                  setPhase('boot');
                }}
              >
                <LuRotateCw size={15} /> Restart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
