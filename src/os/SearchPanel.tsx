import { useEffect, useMemo, useRef, useState } from 'react';
import { LuSearch, LuArrowUpRight, LuCornerDownLeft, LuFolderOpen, LuHash, LuLayers } from 'react-icons/lu';
import { useOS } from '../store/os';
import { APP_META, START_APPS } from '../apps/meta';
import { search, type SearchEntry } from '../lib/searchIndex';
import { AppIcon } from './AppIcon';
import { cn } from '../lib/utils';
import { play } from '../lib/sound';

const QUICK = ['SocrativeMind', 'RAG', 'Docker', 'Experience', 'Reinforcement learning', 'Resume'];

function EntryIcon({ e }: { e: SearchEntry }) {
  if (e.kind === 'App') return <AppIcon id={e.app} size={24} />;
  if (e.kind === 'Project') return <LuFolderOpen size={18} className="text-[#f0b232]" />;
  if (e.kind === 'Skill') return <LuHash size={17} className="text-accent" />;
  return <LuLayers size={17} className="text-fg-2" />;
}

export function SearchPanel({ embedded = false, onLaunch }: { embedded?: boolean; onLaunch?: () => void }) {
  const [q, setQ] = useState(() => useOS.getState().panelSeed);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const results = useMemo(() => search(q), [q]);

  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    list.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const launch = (e: SearchEntry) => {
    play('open');
    useOS.getState().openApp(e.app, e.params);
    onLaunch?.();
  };

  const groups = useMemo(() => {
    const order: SearchEntry['kind'][] = ['App', 'Project', 'Section', 'Skill'];
    return order.map((k) => ({ kind: k, items: results.filter((r) => r.kind === k) })).filter((g) => g.items.length);
  }, [results]);
  const flat = groups.flatMap((g) => g.items);

  const body = (
    <>
      <div className="p-4 pb-3">
        <label className="relative block">
          <span className="sr-only">Search</span>
          <LuSearch size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-fg-2 pointer-events-none" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, flat.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === 'Enter' && flat[active]) {
                e.preventDefault();
                launch(flat[active]);
              }
            }}
            placeholder="Search apps, projects, skills and sections"
            className="w-full h-10 rounded-full pl-11 pr-4 bg-card-2 border border-line-strong outline-none text-[14px] focus:border-b-2 focus:border-b-accent"
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls="search-results"
            aria-activedescendant={flat[active] ? `sr-${flat[active].key}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
      </div>
      <div ref={list} id="search-results" role="listbox" className="flex-1 min-h-0 scroll-area px-3 pb-3">
        {!q.trim() && (
          <div className="px-2">
            <div className="text-[12.5px] font-semibold mb-2 mt-1">Top apps</div>
            <div className="grid grid-cols-4 min-[520px]:grid-cols-5 gap-1 mb-5">
              {START_APPS.slice(0, 10).map((id) => (
                <button
                  key={id}
                  type="button"
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-md hover:bg-subtle-2 text-[11.5px]"
                  onClick={() => {
                    play('open');
                    useOS.getState().openApp(id);
                    onLaunch?.();
                  }}
                >
                  <AppIcon id={id} size={28} />
                  <span className="truncate max-w-full">{APP_META[id].label}</span>
                </button>
              ))}
            </div>
            <div className="text-[12.5px] font-semibold mb-2">Quick searches</div>
            <div className="flex flex-wrap gap-2">
              {QUICK.map((s) => (
                <button key={s} type="button" className="chip hover:bg-subtle-2 hover:text-fg h-7 px-3" onClick={() => setQ(s)}>
                  <LuSearch size={12} /> {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {q.trim() && flat.length === 0 && (
          <div className="text-center text-fg-2 py-10 text-[13px]">
            No results for “{q}”.
            <div className="text-fg-3 text-[12px] mt-1">Try a technology (e.g. Redis), a project name or a section like “education”.</div>
          </div>
        )}
        {groups.map((g) => (
          <div key={g.kind} className="mb-2">
            <div className="text-[11.5px] uppercase tracking-wider text-fg-3 font-semibold px-3 py-1.5">{g.kind === 'Section' ? 'Portfolio sections' : `${g.kind}s`}</div>
            {g.items.map((e) => {
              const idx = flat.indexOf(e);
              return (
                <button
                  key={e.key}
                  id={`sr-${e.key}`}
                  data-idx={idx}
                  type="button"
                  role="option"
                  aria-selected={idx === active}
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => launch(e)}
                  className={cn('w-full flex items-center gap-3 px-3 py-2 rounded-md text-left', idx === active ? 'bg-subtle-2' : 'hover:bg-subtle')}
                >
                  <span className="w-8 h-8 grid place-items-center shrink-0">
                    <EntryIcon e={e} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] truncate">{e.title}</span>
                    <span className="block text-[11.5px] text-fg-2 truncate">{e.subtitle}</span>
                  </span>
                  {idx === active ? <LuCornerDownLeft size={14} className="text-fg-3 shrink-0" /> : <LuArrowUpRight size={14} className="text-fg-3 shrink-0 opacity-0" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {!embedded && (
        <div className="px-5 py-2.5 border-t border-line text-[11.5px] text-fg-3 flex gap-4">
          <span><span className="kbd">↑</span> <span className="kbd">↓</span> navigate</span>
          <span><span className="kbd">Enter</span> open</span>
          <span><span className="kbd">Esc</span> close</span>
        </div>
      )}
    </>
  );

  if (embedded) return <div className="flex flex-col h-full">{body}</div>;

  return (
    <div className="absolute inset-x-0 bottom-[56px] flex justify-center pointer-events-none z-[9500] px-2">
      <div
        data-panel
        role="dialog"
        aria-label="Search"
        className="pointer-events-auto w-full max-w-[680px] h-[min(620px,calc(100vh-72px))] acrylic-strong rounded-lg flyout-up flex flex-col overflow-hidden"
        style={{ boxShadow: 'var(--shadow-flyout)' }}
      >
        {body}
      </div>
    </div>
  );
}
