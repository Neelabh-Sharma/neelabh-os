import { useEffect, useMemo, useState } from 'react';
import { LuSearch, LuLayoutGrid, LuList, LuGithub, LuExternalLink, LuArrowLeft, LuCheck, LuX, LuFolderOpen, LuBrain, LuPanelsTopLeft, LuServer, LuFlaskConical } from 'react-icons/lu';
import type { IconType } from 'react-icons';
import type { AppProps } from './registry';
import { projects, projectCategories, projectRepoLink, type Project, type ProjectCategory } from '../data/projects';
import { Segmented, Tag, LinkButton } from '../components/ui';
import { cn } from '../lib/utils';

type Filter = 'All' | ProjectCategory;
const CAT_ICON: Record<ProjectCategory, IconType> = {
  'AI/ML': LuBrain,
  'Full Stack': LuPanelsTopLeft,
  Backend: LuServer,
  Research: LuFlaskConical,
};

function ProjectGlyph({ p, size = 44 }: { p: Project; size?: number }) {
  const Icon = CAT_ICON[p.categories[0]];
  return (
    <span
      className="rounded-xl grid place-items-center shrink-0 text-white"
      style={{ width: size, height: size, background: `linear-gradient(140deg, ${p.accent}, color-mix(in srgb, ${p.accent} 45%, #0b1020))`, boxShadow: `inset 0 0 0 1px rgb(255 255 255 / 0.18)` }}
    >
      <Icon size={size * 0.46} />
    </span>
  );
}

function Detail({ p, onBack }: { p: Project; onBack?: () => void }) {
  const repo = projectRepoLink(p);
  return (
    <div className="h-full scroll-area" style={{ animation: 'fade 0.18s' }}>
      <div className="p-5 border-b border-line" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${p.accent} 18%, transparent), transparent 70%)` }}>
        {onBack && (
          <button type="button" className="btn btn-ghost h-8 px-2 -ml-2 mb-3 @[820px]:hidden" onClick={onBack}>
            <LuArrowLeft size={15} /> All projects
          </button>
        )}
        <div className="flex gap-4 items-start">
          <ProjectGlyph p={p} size={52} />
          <div className="min-w-0">
            <h2 className="text-[19px] font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
              {p.name}
            </h2>
            <p className="text-[13px] text-fg-2 mt-1">{p.tagline}</p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {p.categories.map((c) => (
                <Tag key={c} color={p.accent}>
                  {c}
                </Tag>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <LinkButton href={repo.href} variant="accent">
            <LuGithub size={15} /> {repo.label}
          </LinkButton>
          {p.demo && (
            <LinkButton href={p.demo}>
              <LuExternalLink size={15} /> Live demo
            </LinkButton>
          )}
        </div>
      </div>
      <div className="p-5 grid gap-5">
        {p.metric && (
          <div className="card p-4 flex items-center gap-4">
            <span className="text-[28px] font-semibold leading-none" style={{ color: p.accent }}>
              {p.metric.value}
            </span>
            <span className="text-[12.5px] text-fg-2">{p.metric.label}</span>
          </div>
        )}
        <section>
          <h3 className="text-[12px] uppercase tracking-wider text-fg-3 font-semibold mb-2">Overview</h3>
          <p className="text-[13.5px] leading-relaxed">{p.description}</p>
        </section>
        <section>
          <h3 className="text-[12px] uppercase tracking-wider text-fg-3 font-semibold mb-2">Key highlights</h3>
          <ul className="grid gap-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-2.5 text-[13px]">
                <LuCheck size={15} className="shrink-0 mt-0.5" style={{ color: p.accent }} />
                {h}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="text-[12px] uppercase tracking-wider text-fg-3 font-semibold mb-2">Technologies</h3>
          <div className="flex flex-wrap gap-1.5">
            {p.tech.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        </section>
        {!p.demo && <p className="text-[11.5px] text-fg-3">No public live demo for this project.</p>}
      </div>
    </div>
  );
}

export default function Projects({ params, nonce }: AppProps) {
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [selected, setSelected] = useState<string | null>(params.project ?? null);

  useEffect(() => {
    if (nonce > 0 && params.project) {
      setSelected(params.project);
      setFilter('All');
      setQuery('');
    }
  }, [nonce, params.project]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => (filter === 'All' || p.categories.includes(filter)) && (!q || [p.name, p.tagline, p.description, ...p.tech].join(' ').toLowerCase().includes(q)));
  }, [filter, query]);

  const current = projects.find((p) => p.id === selected) ?? null;
  const counts = useMemo(() => Object.fromEntries(projectCategories.map((c) => [c, projects.filter((p) => p.categories.includes(c)).length])), []);

  return (
    <div className="h-full flex flex-col @container">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-line">
        <Segmented
          value={filter}
          onChange={setFilter}
          label="Filter projects by category"
          options={[{ value: 'All' as Filter, label: `All ${projects.length}` }, ...projectCategories.map((c) => ({ value: c as Filter, label: `${c} ${counts[c]}` }))]}
        />
        <div className="flex items-center gap-2 ml-auto">
          <label className="relative block w-48 @[700px]:w-56">
            <LuSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-3" />
            <input className="field h-8 pl-8 text-[13px]" placeholder="Search projects or tech" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search projects" />
            {query && (
              <button type="button" aria-label="Clear search" className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 grid place-items-center rounded hover:bg-subtle-2" onClick={() => setQuery('')}>
                <LuX size={13} />
              </button>
            )}
          </label>
          <div className="flex rounded-md border border-line overflow-hidden" role="group" aria-label="Layout">
            <button type="button" aria-label="Grid view" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} className={cn('w-8 h-8 grid place-items-center', layout === 'grid' ? 'bg-subtle-2' : 'hover:bg-subtle')}>
              <LuLayoutGrid size={15} />
            </button>
            <button type="button" aria-label="List view" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} className={cn('w-8 h-8 grid place-items-center', layout === 'list' ? 'bg-subtle-2' : 'hover:bg-subtle')}>
              <LuList size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex relative">
        <div className={cn('flex-1 min-w-0 scroll-area p-4', current && 'hidden @[820px]:block')}>
          {list.length === 0 ? (
            <div className="h-full grid place-items-center text-center text-fg-2 text-[13px]">
              <div className="flex flex-col items-center gap-2">
                <LuFolderOpen size={28} className="text-fg-3" />
                No projects match{query ? ` “${query}”` : ''} in {filter}.
                <button type="button" className="btn mt-1" onClick={() => { setQuery(''); setFilter('All'); }}>
                  Reset filters
                </button>
              </div>
            </div>
          ) : layout === 'grid' ? (
            <div className={cn('grid gap-3', current ? 'grid-cols-1 @[1000px]:grid-cols-2' : 'grid-cols-1 @[560px]:grid-cols-2 @[900px]:grid-cols-3')}>
              {list.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p.id)}
                  aria-pressed={selected === p.id}
                  className={cn('card card-hover text-left p-4 flex flex-col gap-3 relative overflow-hidden', selected === p.id && '!border-accent')}
                >
                  <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-[0.12] blur-2xl" style={{ background: p.accent }} />
                  <div className="flex items-start gap-3">
                    <ProjectGlyph p={p} />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold leading-snug">{p.name}</div>
                      <div className="text-[12px] text-fg-2 mt-0.5 line-clamp-2">{p.tagline}</div>
                    </div>
                  </div>
                  <p className="text-[12.5px] text-fg-2 line-clamp-3">{p.description}</p>
                  <div className="flex flex-wrap gap-1 mt-auto">
                    {p.tech.slice(0, 4).map((t) => (
                      <span key={t} className="chip h-6 text-[11px]">
                        {t}
                      </span>
                    ))}
                    {p.tech.length > 4 && <span className="chip h-6 text-[11px]">+{p.tech.length - 4}</span>}
                  </div>
                  {p.metric && (
                    <div className="text-[12px] font-medium" style={{ color: p.accent }}>
                      {p.metric.value} {p.metric.label.toLowerCase()}
                    </div>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div role="table" aria-label="Projects" className="text-[13px]">
              <div role="row" className="hidden @[640px]:grid grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,2fr)] gap-3 px-3 py-1.5 text-[11.5px] text-fg-3 border-b border-line">
                <span role="columnheader">Name</span>
                <span role="columnheader">Category</span>
                <span role="columnheader">Technologies</span>
              </div>
              {list.map((p) => (
                <button
                  key={p.id}
                  role="row"
                  type="button"
                  onClick={() => setSelected(p.id)}
                  className={cn('w-full grid grid-cols-1 @[640px]:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,2fr)] gap-x-3 gap-y-1 items-center px-3 py-2 rounded-md text-left', selected === p.id ? 'bg-subtle-2' : 'hover:bg-subtle')}
                >
                  <span role="cell" className="flex items-center gap-2.5 min-w-0">
                    <ProjectGlyph p={p} size={26} />
                    <span className="truncate font-medium">{p.name}</span>
                  </span>
                  <span role="cell" className="text-fg-2 truncate">{p.categories.join(', ')}</span>
                  <span role="cell" className="text-fg-2 truncate">{p.tech.join(', ')}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {current && (
          <div className="w-full @[820px]:w-[380px] @[1000px]:w-[420px] shrink-0 border-l border-line bg-pane/40 relative">
            <button type="button" aria-label="Close details" className="hidden @[820px]:grid absolute top-3 right-3 z-10 w-8 h-8 place-items-center rounded-md hover:bg-subtle-2" onClick={() => setSelected(null)}>
              <LuX size={15} />
            </button>
            <Detail p={current} onBack={() => setSelected(null)} />
          </div>
        )}
      </div>
      <div className="h-7 shrink-0 border-t border-line px-3 flex items-center text-[11.5px] text-fg-2 gap-3">
        <span>
          {list.length} of {projects.length} projects
        </span>
        {current && (
          <>
            <span className="text-fg-3">|</span>
            <span>1 selected</span>
          </>
        )}
      </div>
    </div>
  );
}
