import { useEffect, useMemo, useRef, useState, Fragment } from 'react';
import type { IconType } from 'react-icons';
import {
  LuSearch,
  LuLayoutGrid,
  LuList,
  LuGithub,
  LuExternalLink,
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuX,
  LuFolderOpen,
  LuBrain,
  LuPanelsTopLeft,
  LuServer,
  LuFlaskConical,
  LuNetwork,
  LuLayers,
  LuChevronRight,
  LuAppWindow,
  LuFileClock,
} from 'react-icons/lu';
import type { AppProps } from './registry';
import { projects, projectCategories, projectRepoLink, SHORT_CATEGORY, type Project, type ProjectCategory, type Diagram } from '../data/projects';
import { useOS } from '../store/os';
import { Tag, LinkButton } from '../components/ui';
import { cn } from '../lib/utils';

type Filter = 'All' | ProjectCategory;
const CAT_ICON: Record<ProjectCategory, IconType> = {
  'Artificial Intelligence': LuBrain,
  'Full Stack Development': LuPanelsTopLeft,
  'Backend Engineering': LuServer,
  Research: LuFlaskConical,
  'Machine Learning': LuNetwork,
  'Deep Learning': LuLayers,
};

function ProjectGlyph({ p, size = 44 }: { p: Project; size?: number }) {
  const Icon = CAT_ICON[p.categories[0]];
  return (
    <span
      className="rounded-xl grid place-items-center shrink-0 text-white"
      style={{ width: size, height: size, background: `linear-gradient(140deg, ${p.accent}, color-mix(in srgb, ${p.accent} 45%, #0b1020))`, boxShadow: `inset 0 0 0 1px rgb(255 255 255 / 0.18), 0 6px 18px color-mix(in srgb, ${p.accent} 30%, transparent)` }}
    >
      <Icon size={size * 0.46} />
    </span>
  );
}

/** Card cover: the project's real architecture flow at a glance, on its accent colour. */
function ProjectCover({ p }: { p: Project }) {
  const stages = p.diagrams[0]?.stages ?? [];
  return (
    <div
      className="relative aspect-[16/6] overflow-hidden border-b border-line"
      style={{
        background: `radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, ${p.accent} 34%, transparent), transparent 60%), linear-gradient(160deg, color-mix(in srgb, ${p.accent} 14%, var(--card)), var(--card))`,
      }}
    >
      <div className="absolute inset-0 opacity-[0.35]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--fg) 22%, transparent) 1px, transparent 0)', backgroundSize: '14px 14px' }} aria-hidden="true" />
      <div className="absolute left-4 top-4">
        <ProjectGlyph p={p} size={38} />
      </div>
      {(p.status || p.metric) && (
        <span className="absolute right-3 top-3 text-[11px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm" style={{ color: p.status ? 'var(--warn)' : p.accent, background: 'color-mix(in srgb, var(--win) 70%, transparent)', border: '1px solid var(--line-strong)' }}>
          {p.status ?? `${p.metric!.value} ${p.metric!.label.toLowerCase()}`}
        </span>
      )}
      <div className="absolute inset-x-4 bottom-3 flex items-center gap-1 min-w-0" aria-label={`Architecture: ${stages.map((x) => x.label).join(' to ')}`}>
        {stages.map((st, i) => (
          <Fragment key={st.label}>
            {i > 0 && <LuChevronRight size={11} className="shrink-0 text-fg-3" aria-hidden="true" />}
            <span className="min-w-0 truncate text-[10.5px] px-1.5 py-0.5 rounded-md text-fg-2" style={{ background: 'color-mix(in srgb, var(--win) 65%, transparent)', border: '1px solid var(--line)' }}>
              {st.label}
            </span>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** Architecture / flow diagram drawn from data: stages left→right (top→bottom when narrow). */
function FlowDiagram({ d, accent }: { d: Diagram; accent: string }) {
  return (
    <figure className="card p-4 overflow-x-auto">
      <figcaption className="text-[12px] font-semibold text-fg-2 mb-3">{d.title}</figcaption>
      <div className="flex flex-col @[640px]:flex-row items-stretch gap-2 @[640px]:gap-0 min-w-0">
        {d.stages.map((s, i) => (
          <Fragment key={s.label}>
            {i > 0 && (
              <div className="flex items-center justify-center @[640px]:px-1.5 text-fg-3 shrink-0" aria-hidden="true">
                <LuArrowRight size={16} className="rotate-90 @[640px]:rotate-0" />
              </div>
            )}
            <div
              className="flex-1 min-w-0 rounded-lg p-3 border"
              style={{ borderColor: `color-mix(in srgb, ${accent} 35%, var(--line))`, background: `color-mix(in srgb, ${accent} ${i === 0 ? 6 : 10}%, transparent)` }}
            >
              <div className="text-[12.5px] font-semibold">{s.label}</div>
              {s.items && (
                <ul className="mt-1.5 grid gap-0.5">
                  {s.items.map((it) => (
                    <li key={it} className="text-[11.5px] text-fg-2 leading-snug">
                      {it}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Fragment>
        ))}
      </div>
      {d.note && <p className="text-[11.5px] text-fg-3 mt-3">{d.note}</p>}
    </figure>
  );
}

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem & motivation' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'features', label: 'Key features' },
  { id: 'implementation', label: 'Implementation' },
  { id: 'contribution', label: 'My contribution' },
  { id: 'challenges', label: 'Challenges & solutions' },
  { id: 'results', label: 'Results' },
] as const;

function H({ id, children }: { id: string; children: string }) {
  return (
    <h3 id={id} className="text-[12px] uppercase tracking-[0.12em] text-fg-3 font-semibold mb-3 scroll-mt-4">
      {children}
    </h3>
  );
}

function Detail({ p, onBack, onOpen }: { p: Project; onBack: () => void; onOpen: (id: string) => void }) {
  const repo = projectRepoLink(p);
  const scroller = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string>('overview');
  const idx = projects.findIndex((x) => x.id === p.id);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    setActiveSection('overview');
  }, [p.id]);

  // Scroll-spy for the section nav.
  const onScroll = () => {
    const root = scroller.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top;
    let current: string = SECTIONS[0].id;
    for (const s of SECTIONS) {
      const el = root.querySelector(`#${p.id}-${s.id}`);
      if (el && el.getBoundingClientRect().top - top < 120) current = s.id;
    }
    setActiveSection(current);
  };
  const go = (id: string) => scroller.current?.querySelector(`#${p.id}-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const sid = (s: string) => `${p.id}-${s}`;

  return (
    <div className="h-full flex flex-col" style={{ animation: 'flyout-right 0.22s cubic-bezier(0.1,0.9,0.2,1)' }}>
      <div className="flex items-center gap-1 px-3 py-2 border-b border-line text-[12.5px]">
        <button type="button" className="btn btn-ghost h-8 px-2" onClick={onBack}>
          <LuArrowLeft size={15} /> All projects
        </button>
        <LuChevronRight size={13} className="text-fg-3" />
        <span className="truncate text-fg-2">{p.name}</span>
      </div>
      <div className="flex-1 min-h-0 flex">
        <nav className="hidden @[860px]:flex flex-col w-48 shrink-0 p-3 gap-0.5 border-r border-line" aria-label="Case study sections">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" className="nav-item h-8 text-[12.5px]" aria-current={activeSection === s.id} onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>
        <div ref={scroller} className="flex-1 min-w-0 scroll-area" onScroll={onScroll}>
          {/* Hero */}
          <header className="relative px-6 pt-6 pb-5 border-b border-line overflow-hidden" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${p.accent} 20%, transparent), transparent 65%)` }}>
            <div className="absolute -right-20 -top-24 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none" style={{ background: p.accent }} />
            <div className="relative flex gap-4 items-start">
              <ProjectGlyph p={p} size={56} />
              <div className="min-w-0">
                <h2 className="text-[22px] font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}>
                  {p.name}
                </h2>
                <p className="text-[13.5px] text-fg-2 mt-1">{p.tagline}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {p.status && (
                    <Tag color="var(--warn)">
                      <LuFileClock size={12} /> {p.status}
                    </Tag>
                  )}
                  {p.categories.map((c) => (
                    <Tag key={c} color={p.accent}>
                      {c}
                    </Tag>
                  ))}
                </div>
              </div>
            </div>
            <div className="relative flex flex-wrap gap-2 mt-5">
              {p.openApp && (
                <button type="button" className="btn btn-accent" onClick={() => useOS.getState().openApp(p.openApp!)}>
                  <LuAppWindow size={15} /> Open the app
                </button>
              )}
              {p.demo && (
                <LinkButton href={p.demo} variant="accent">
                  <LuExternalLink size={15} /> Live demo
                </LinkButton>
              )}
              <LinkButton href={repo.href} variant={p.openApp || p.demo ? 'default' : 'accent'}>
                <LuGithub size={15} /> {repo.label}
              </LinkButton>
            </div>
            {!p.repo && <p className="relative text-[11.5px] text-fg-3 mt-2">The exact repository link hasn’t been added yet, so this searches the GitHub profile.</p>}
          </header>

          <div className="px-6 py-6 grid gap-8 max-w-[880px]">
            <section>
              <H id={sid('overview')}>Overview</H>
              <p className="text-[14px] leading-relaxed">{p.overview}</p>
              <div className="flex flex-wrap gap-1.5 mt-4">
                {p.tech.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            </section>

            <section className="grid @[640px]:grid-cols-2 gap-3">
              <div className="card p-4">
                <H id={sid('problem')}>Problem</H>
                <p className="text-[13px] leading-relaxed text-fg-2 -mt-1">{p.problem}</p>
              </div>
              <div className="card p-4">
                <div className="text-[12px] uppercase tracking-[0.12em] text-fg-3 font-semibold mb-2">Motivation</div>
                <p className="text-[13px] leading-relaxed text-fg-2">{p.motivation}</p>
              </div>
            </section>

            <section>
              <H id={sid('architecture')}>Architecture</H>
              <div className="grid gap-3">
                {p.diagrams.map((d) => (
                  <FlowDiagram key={d.title} d={d} accent={p.accent} />
                ))}
              </div>
            </section>

            <section>
              <H id={sid('features')}>Key features</H>
              <ul className="grid @[640px]:grid-cols-2 gap-x-6 gap-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-[13px]">
                    <LuCheck size={15} className="shrink-0 mt-0.5" style={{ color: p.accent }} />
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <H id={sid('implementation')}>Technical implementation</H>
              <div className="grid gap-2.5">
                {p.implementation.map((it) => (
                  <div key={it.title} className="grid @[640px]:grid-cols-[180px_1fr] gap-x-4 gap-y-0.5 pb-2.5 border-b border-line last:border-0">
                    <div className="text-[13px] font-semibold">{it.title}</div>
                    <p className="text-[13px] text-fg-2 leading-relaxed">{it.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <H id={sid('contribution')}>My contribution</H>
              <ul className="grid gap-1.5">
                {p.contribution.map((c) => (
                  <li key={c} className="text-[13px] flex gap-2.5">
                    <span className="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0" style={{ background: p.accent }} />
                    {c}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <H id={sid('challenges')}>Challenges & solutions</H>
              <div className="grid gap-2.5">
                {p.challenges.map((c) => (
                  <div key={c.challenge} className="card grid @[640px]:grid-cols-2 overflow-hidden">
                    <div className="p-3.5">
                      <div className="text-[11px] uppercase tracking-wider text-fg-3 font-semibold mb-1">Challenge</div>
                      <p className="text-[13px]">{c.challenge}</p>
                    </div>
                    <div className="p-3.5 border-t @[640px]:border-t-0 @[640px]:border-l border-line" style={{ background: `color-mix(in srgb, ${p.accent} 7%, transparent)` }}>
                      <div className="text-[11px] uppercase tracking-wider font-semibold mb-1" style={{ color: p.accent }}>
                        Solution
                      </div>
                      <p className="text-[13px]">{c.solution}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <H id={sid('results')}>Performance & results</H>
              {p.metrics.length > 0 ? (
                <div className="grid grid-cols-2 @[640px]:grid-cols-3 gap-3 mb-4">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="card p-4">
                      <div className="text-[26px] font-bold leading-none tabular-nums" style={{ color: p.accent }}>
                        {m.value}
                      </div>
                      <div className="text-[12px] text-fg-2 mt-1.5">{m.label}</div>
                      {m.note && <div className="text-[11px] text-fg-3 mt-0.5">{m.note}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[12.5px] text-fg-3 mb-3">No quantitative metrics have been published for this project.</p>
              )}
              <ul className="grid gap-1.5">
                {p.outcomes.map((o) => (
                  <li key={o} className="flex gap-2.5 text-[13px]">
                    <LuCheck size={15} className="shrink-0 mt-0.5 text-ok" />
                    {o}
                  </li>
                ))}
              </ul>
            </section>

            <nav className="grid grid-cols-2 gap-3 pt-2" aria-label="More projects">
              {[prev, next].map((x, i) => (
                <button key={x.id + i} type="button" className={cn('card card-hover p-3.5 flex items-center gap-3 min-w-0', i === 1 && 'flex-row-reverse text-right')} onClick={() => onOpen(x.id)}>
                  {i === 0 ? <LuArrowLeft size={16} className="text-fg-3 shrink-0" /> : <LuArrowRight size={16} className="text-fg-3 shrink-0" />}
                  <span className="min-w-0">
                    <span className="block text-[11px] text-fg-3">{i === 0 ? 'Previous' : 'Next'}</span>
                    <span className="block text-[13px] font-medium truncate">{x.name}</span>
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>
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
    return projects.filter((p) => (filter === 'All' || p.categories.includes(filter)) && (!q || [p.name, p.tagline, p.description, ...p.tech, ...p.categories].join(' ').toLowerCase().includes(q)));
  }, [filter, query]);

  const current = projects.find((p) => p.id === selected) ?? null;
  const counts = useMemo(() => Object.fromEntries(projectCategories.map((c) => [c, projects.filter((p) => p.categories.includes(c)).length])), []);

  if (current) {
    return (
      <div className="h-full @container">
        <Detail p={current} onBack={() => setSelected(null)} onOpen={setSelected} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col @container">
      <div className="px-4 pt-3 pb-2.5 border-b border-line grid gap-2.5">
        <div className="flex items-center gap-2">
          <label className="relative block flex-1 max-w-sm">
            <LuSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-3" />
            <input className="field h-8 pl-8 text-[13px]" placeholder="Search projects or technologies" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search projects" />
            {query && (
              <button type="button" aria-label="Clear search" className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 grid place-items-center rounded hover:bg-subtle-2" onClick={() => setQuery('')}>
                <LuX size={13} />
              </button>
            )}
          </label>
          <div className="flex rounded-md border border-line overflow-hidden ml-auto" role="group" aria-label="Layout">
            <button type="button" aria-label="Grid view" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} className={cn('w-8 h-8 grid place-items-center', layout === 'grid' ? 'bg-subtle-2' : 'hover:bg-subtle')}>
              <LuLayoutGrid size={15} />
            </button>
            <button type="button" aria-label="List view" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} className={cn('w-8 h-8 grid place-items-center', layout === 'list' ? 'bg-subtle-2' : 'hover:bg-subtle')}>
              <LuList size={15} />
            </button>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1" role="tablist" aria-label="Filter projects by category">
          {(['All', ...projectCategories] as Filter[]).map((c) => {
            const Icon = c === 'All' ? LuFolderOpen : CAT_ICON[c];
            const n = c === 'All' ? projects.length : counts[c];
            return (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={filter === c}
                onClick={() => setFilter(c)}
                className={cn('chip h-8 px-3 text-[12.5px] shrink-0 transition-colors', filter === c ? '!bg-accent !text-on-accent !border-transparent' : 'hover:bg-subtle-2 hover:text-fg')}
              >
                <Icon size={13} /> {c} <span className="opacity-70 tabular-nums">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 scroll-area p-4">
        {list.length === 0 ? (
          <div className="h-full grid place-items-center text-center text-fg-2 text-[13px]">
            <div className="flex flex-col items-center gap-2">
              <LuFolderOpen size={28} className="text-fg-3" />
              No projects match{query ? ` “${query}”` : ''} in {filter}.
              <button
                type="button"
                className="btn mt-1"
                onClick={() => {
                  setQuery('');
                  setFilter('All');
                }}
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : layout === 'grid' ? (
          <div className="grid gap-3 grid-cols-1 @[600px]:grid-cols-2 @[960px]:grid-cols-3">
            {list.map((p) => (
              <button key={p.id} type="button" onClick={() => setSelected(p.id)} className="card lift text-left flex flex-col overflow-hidden group">
                <ProjectCover p={p} />
                <div className="p-4 flex flex-col gap-2.5 flex-1">
                  <div>
                    <div className="text-[14px] font-semibold leading-snug">{p.name}</div>
                    <div className="text-[12px] text-fg-2 mt-0.5 line-clamp-1">{p.tagline}</div>
                  </div>
                  <p className="text-[12.5px] text-fg-2 line-clamp-3">{p.description}</p>
                  <div className="flex gap-1 overflow-hidden mt-auto pt-1">
                    {p.tech.slice(0, 3).map((t) => (
                      <span key={t} className="chip h-6 text-[11px] shrink-0">
                        {t}
                      </span>
                    ))}
                    {p.tech.length > 3 && <span className="chip h-6 text-[11px] shrink-0">+{p.tech.length - 3}</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                    <span className="text-[11.5px] text-fg-3 truncate">{p.categories.map((c) => SHORT_CATEGORY[c]).join(' · ')}</span>
                    <span className="text-[12px] text-accent inline-flex items-center gap-0.5 shrink-0">
                      Case study <LuChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div role="table" aria-label="Projects" className="text-[13px]">
            <div role="row" className="hidden @[640px]:grid grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,2fr)] gap-3 px-3 py-1.5 text-[11.5px] text-fg-3 border-b border-line">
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
                className="w-full grid grid-cols-1 @[640px]:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,2fr)] gap-x-3 gap-y-1 items-center px-3 py-2 rounded-md text-left hover:bg-subtle"
              >
                <span role="cell" className="flex items-center gap-2.5 min-w-0">
                  <ProjectGlyph p={p} size={26} />
                  <span className="truncate font-medium">{p.name}</span>
                </span>
                <span role="cell" className="text-fg-2 truncate">
                  {p.categories.map((c) => SHORT_CATEGORY[c]).join(', ')}
                </span>
                <span role="cell" className="text-fg-2 truncate">
                  {p.tech.join(', ')}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="h-7 shrink-0 border-t border-line px-3 flex items-center text-[11.5px] text-fg-2 gap-3">
        <span>
          {list.length} of {projects.length} projects
        </span>
      </div>
    </div>
  );
}
