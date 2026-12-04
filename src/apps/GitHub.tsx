import { useCallback, useEffect, useMemo, useState } from 'react';
import { LuStar, LuGitFork, LuUsers, LuUserPlus, LuCalendarDays, LuMapPin, LuLink, LuBookMarked, LuSearch, LuRefreshCw, LuExternalLink, LuGithub, LuClock } from 'react-icons/lu';
import type { AppProps } from './registry';
import { config } from '../config';
import { storage } from '../lib/storage';
import { Avatar, ErrorState, LinkButton, Segmented, ExtLink } from '../components/ui';
import { cn } from '../lib/utils';

interface GHUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}
interface GHRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  topics?: string[];
}
interface GHEvent {
  type: string;
  created_at: string;
  repo: { name: string };
}
interface Data {
  user: GHUser;
  repos: GHRepo[];
  events: GHEvent[] | null;
  fetchedAt: number;
}

const LANG_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#663399',
  'Jupyter Notebook': '#DA5B0B',
  Shell: '#89e051',
  Go: '#00ADD8',
  Rust: '#dea584',
  SCSS: '#c6538c',
  Dockerfile: '#384d54',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  PHP: '#4F5D95',
  Vue: '#41b883',
  Svelte: '#ff3e00',
};
const langColor = (l: string) => LANG_COLORS[l] ?? '#8b949e';
const CACHE_KEY = `neelabh-os:github:${config.githubUser}`;
const CACHE_MS = 30 * 60 * 1000;

class GHError extends Error {
  constructor(
    message: string,
    public kind: 'rate' | 'notfound' | 'network' | 'http',
    public reset?: number,
  ) {
    super(message);
  }
}

async function gh<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`https://api.github.com${path}`, { headers: { Accept: 'application/vnd.github+json' } });
  } catch {
    throw new GHError('Network request failed', 'network');
  }
  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000 || undefined;
    throw new GHError('GitHub API rate limit reached', 'rate', reset);
  }
  if (res.status === 404) throw new GHError('User not found', 'notfound');
  if (!res.ok) throw new GHError(`GitHub responded with ${res.status}`, 'http');
  return res.json() as Promise<T>;
}

async function load(force: boolean): Promise<Data> {
  const cached = storage.session.get<Data>(CACHE_KEY);
  if (!force && cached && Date.now() - cached.fetchedAt < CACHE_MS) return cached;
  const u = encodeURIComponent(config.githubUser);
  const [user, repos] = await Promise.all([gh<GHUser>(`/users/${u}`), gh<GHRepo[]>(`/users/${u}/repos?per_page=100&sort=updated`)]);
  let events: GHEvent[] | null = null;
  try {
    const pages = await Promise.all([1, 2, 3].map((p) => gh<GHEvent[]>(`/users/${u}/events/public?per_page=100&page=${p}`).catch(() => [] as GHEvent[])));
    events = pages.flat();
  } catch {
    events = null;
  }
  const data = { user, repos, events, fetchedAt: Date.now() };
  storage.session.set(CACHE_KEY, data);
  return data;
}

const rel = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return 'today';
  if (days < 2) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} mo ago`;
  return `${Math.floor(days / 365)} yr ago`;
};

function Activity({ events }: { events: GHEvent[] }) {
  const weeks = 13;
  const { grid, max, total, byType } = useMemo(() => {
    const counts = new Map<string, number>();
    const byType = new Map<string, number>();
    events.forEach((e) => {
      const d = new Date(e.created_at);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
      const t = e.type.replace(/Event$/, '');
      byType.set(t, (byType.get(t) ?? 0) + 1);
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - (weeks - 1) * 7);
    const grid: { date: Date; n: number; future: boolean }[][] = [];
    for (let w = 0; w < weeks; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        col.push({ date, n: counts.get(key) ?? 0, future: date > today });
      }
      grid.push(col);
    }
    const max = Math.max(1, ...Array.from(counts.values()));
    return { grid, max, total: events.length, byType: Array.from(byType.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4) };
  }, [events]);

  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const shades = SHADES;

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h3 className="text-[13px] font-semibold">Public activity</h3>
        <span className="text-[11.5px] text-fg-3">{total} public events · last 13 weeks · GitHub events API</span>
      </div>
      <div className="overflow-x-auto">
        <div className="flex gap-[3px] w-fit">
          {grid.map((col, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              {col.map((c) => (
                <div
                  key={c.date.toISOString()}
                  className="w-[13px] h-[13px] rounded-[3px]"
                  style={{ background: c.future ? 'transparent' : shades[level(c.n)] }}
                  title={c.future ? undefined : `${c.n} event${c.n === 1 ? '' : 's'} on ${c.date.toLocaleDateString()}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 mt-3 text-[11.5px] text-fg-3">
        <span className="flex flex-wrap gap-x-3">
          {byType.map(([t, n]) => (
            <span key={t}>
              {t}: <span className="text-fg-2">{n}</span>
            </span>
          ))}
          {total === 0 && <span>No public events in this period.</span>}
        </span>
        <span className="flex items-center gap-1">
          Less
          {shades.map((s) => (
            <span key={s} className="w-[11px] h-[11px] rounded-[3px]" style={{ background: s }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

const SHADES = ['var(--subtle-2)', 'color-mix(in srgb, var(--accent) 32%, transparent)', 'color-mix(in srgb, var(--accent) 55%, transparent)', 'color-mix(in srgb, var(--accent) 78%, transparent)', 'var(--accent)'];

interface Calendar {
  total: number;
  days: { date: string; count: number }[];
}

/**
 * Real contribution calendar when the backend has a GitHub token (GraphQL);
 * otherwise falls back to the public-events heatmap, labelled as such.
 */
function ContributionCalendar({ events }: { events: GHEvent[] | null }) {
  const [cal, setCal] = useState<Calendar | null | 'unavailable'>(null);
  useEffect(() => {
    let alive = true;
    if (!config.backendEnabled) {
      setCal('unavailable');
      return;
    }
    const cached = storage.session.get<Calendar>(`${CACHE_KEY}:calendar`);
    if (cached) {
      setCal(cached);
      return;
    }
    fetch(`${config.apiBase}/github/contributions`, { signal: AbortSignal.timeout(10000) })
      .then(async (r) => {
        if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error(String(r.status));
        const j = (await r.json()) as Calendar & { available?: boolean };
        if (j.available === false || !Array.isArray(j.days)) throw new Error('unavailable');
        storage.session.set(`${CACHE_KEY}:calendar`, j);
        if (alive) setCal(j);
      })
      .catch(() => alive && setCal('unavailable'));
    return () => {
      alive = false;
    };
  }, []);

  const weeks = useMemo(() => {
    if (!cal || cal === 'unavailable') return [];
    const out: { date: string; count: number }[][] = [];
    let week: { date: string; count: number }[] = [];
    cal.days.forEach((d) => {
      const dow = new Date(`${d.date}T00:00:00`).getDay();
      if (dow === 0 && week.length) {
        out.push(week);
        week = [];
      }
      week.push(d);
    });
    if (week.length) out.push(week);
    return out;
  }, [cal]);

  if (cal === null) return <div className="skeleton h-36" />;
  if (cal === 'unavailable') return events ? <Activity events={events} /> : null;

  const max = Math.max(1, ...cal.days.map((d) => d.count));
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <h3 className="text-[13px] font-semibold flex items-center gap-2">
          <LuCalendarDays size={15} className="text-accent" /> {cal.total.toLocaleString()} contributions in the last year
        </h3>
        <span className="text-[11.5px] text-fg-3">GitHub contribution calendar</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-[3px] w-fit">
          {weeks.map((w, i) => (
            <div key={i} className="flex flex-col gap-[3px]" style={{ paddingTop: i === 0 ? (7 - w.length) * 14 : 0 }}>
              {w.map((d) => (
                <div key={d.date} className="w-[11px] h-[11px] rounded-[3px]" style={{ background: SHADES[level(d.count)] }} title={`${d.count} contribution${d.count === 1 ? '' : 's'} on ${new Date(`${d.date}T00:00:00`).toLocaleDateString()}`} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-1 mt-2 text-[11.5px] text-fg-3">
        Less
        {SHADES.map((s) => (
          <span key={s} className="w-[11px] h-[11px] rounded-[3px]" style={{ background: s }} />
        ))}
        More
      </div>
    </div>
  );
}

function RepoCard({ r }: { r: GHRepo }) {
  return (
    <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="card card-hover p-4 flex flex-col gap-2 min-w-0">
      <div className="flex items-center gap-2 min-w-0">
        <LuBookMarked size={15} className="text-fg-2 shrink-0" />
        <span className="text-[13.5px] font-semibold text-accent truncate">{r.name}</span>
        {r.fork && <span className="chip h-5 text-[10.5px] px-1.5">fork</span>}
        <LuExternalLink size={13} className="ml-auto text-fg-3 shrink-0" />
      </div>
      <p className="text-[12.5px] text-fg-2 line-clamp-2 min-h-[2.6em]">{r.description || 'No description provided.'}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-fg-2 mt-auto">
        {r.language && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: langColor(r.language) }} />
            {r.language}
          </span>
        )}
        <span className="flex items-center gap-1">
          <LuStar size={13} /> {r.stargazers_count}
        </span>
        <span className="flex items-center gap-1">
          <LuGitFork size={13} /> {r.forks_count}
        </span>
        <span className="flex items-center gap-1">
          <LuClock size={12} /> Updated {rel(r.pushed_at || r.updated_at)}
        </span>
      </div>
    </a>
  );
}

export default function GitHub(_: AppProps) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<GHError | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'overview' | 'repos'>('overview');
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('All');
  const [sort, setSort] = useState<'updated' | 'stars' | 'name'>('updated');
  const [avatarOk, setAvatarOk] = useState(true);

  const fetchData = useCallback((force = false) => {
    setLoading(true);
    setError(null);
    load(force)
      .then(setData)
      .catch((e: unknown) => setError(e instanceof GHError ? e : new GHError('Unexpected error', 'http')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => fetchData(false), [fetchData]);

  const own = useMemo(() => (data?.repos ?? []).filter((r) => !r.fork), [data]);
  const languages = useMemo(() => {
    const m = new Map<string, number>();
    own.forEach((r) => r.language && m.set(r.language, (m.get(r.language) ?? 0) + 1));
    const total = Array.from(m.values()).reduce((a, b) => a + b, 0);
    return { list: Array.from(m.entries()).sort((a, b) => b[1] - a[1]), total };
  }, [own]);
  const stars = useMemo(() => own.reduce((a, r) => a + r.stargazers_count, 0), [own]);

  const repos = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const list = (data?.repos ?? []).filter((r) => (lang === 'All' || r.language === lang) && (!ql || `${r.name} ${r.description ?? ''} ${(r.topics ?? []).join(' ')}`.toLowerCase().includes(ql)));
    return [...list].sort((a, b) => (sort === 'stars' ? b.stargazers_count - a.stargazers_count : sort === 'name' ? a.name.localeCompare(b.name) : +new Date(b.pushed_at) - +new Date(a.pushed_at)));
  }, [data, q, lang, sort]);

  const profileUrl = `https://github.com/${config.githubUser}`;

  if (error && !data) {
    const body =
      error.kind === 'rate'
        ? `GitHub limits anonymous API requests to 60 per hour.${error.reset ? ` The limit resets at ${new Date(error.reset).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.` : ''}`
        : error.kind === 'notfound'
          ? `GitHub has no user named “${config.githubUser}”.`
          : error.kind === 'network'
            ? 'GitHub couldn’t be reached from this page — you may be offline, or the page is blocking outside requests.'
            : error.message;
    return (
      <ErrorState title="Couldn’t load GitHub data" body={body} onRetry={() => fetchData(true)}>
        <LinkButton href={profileUrl}>
          <LuGithub size={15} /> Open GitHub profile
        </LinkButton>
      </ErrorState>
    );
  }

  return (
    <div className="h-full flex flex-col @container">
      <div className="flex-1 min-h-0 flex flex-col @[760px]:flex-row overflow-auto @[760px]:overflow-hidden">
        {/* Profile sidebar */}
        <aside className="@[760px]:w-64 shrink-0 p-5 @[760px]:border-r border-b @[760px]:border-b-0 border-line @[760px]:scroll-area flex flex-row @[760px]:flex-col gap-4 items-start">
          {loading && !data ? (
            <div className="w-full flex @[760px]:flex-col gap-4">
              <div className="skeleton w-20 h-20 @[760px]:w-full @[760px]:h-auto @[760px]:aspect-square rounded-full shrink-0" />
              <div className="flex-1 grid gap-2 w-full">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-12 w-full" />
              </div>
            </div>
          ) : data ? (
            <>
              {avatarOk ? (
                <img src={data.user.avatar_url} alt={`${data.user.login} avatar`} className="w-20 h-20 @[760px]:w-full @[760px]:h-auto rounded-full border border-line-strong shrink-0" onError={() => setAvatarOk(false)} loading="lazy" />
              ) : (
                <Avatar size={80} />
              )}
              <div className="min-w-0 w-full">
                <div className="text-[18px] font-semibold leading-tight">{data.user.name ?? data.user.login}</div>
                <div className="text-[14px] text-fg-2">{data.user.login}</div>
                {data.user.bio && <p className="text-[13px] mt-2.5">{data.user.bio}</p>}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-fg-2 mt-3">
                  <span className="flex items-center gap-1.5">
                    <LuUsers size={14} />
                    <b className="text-fg font-semibold">{data.user.followers}</b> followers
                  </span>
                  <span>
                    <b className="text-fg font-semibold">{data.user.following}</b> following
                  </span>
                </div>
                <div className="grid gap-1.5 text-[12.5px] text-fg-2 mt-3">
                  {data.user.location && (
                    <span className="flex items-center gap-2">
                      <LuMapPin size={14} /> {data.user.location}
                    </span>
                  )}
                  {data.user.blog && (
                    <ExtLink href={/^https?:/.test(data.user.blog) ? data.user.blog : `https://${data.user.blog}`} className="hover:text-fg truncate">
                      <LuLink size={14} /> <span className="truncate">{data.user.blog.replace(/^https?:\/\//, '')}</span>
                    </ExtLink>
                  )}
                  <span className="flex items-center gap-2">
                    <LuBookMarked size={14} /> {data.user.public_repos} public repositories
                  </span>
                </div>
                <LinkButton href={data.user.html_url} className="w-full mt-4">
                  <LuGithub size={15} /> View on GitHub
                </LinkButton>
              </div>
            </>
          ) : null}
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col @[760px]:min-h-0">
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line">
            <Segmented
              value={tab}
              onChange={setTab}
              label="GitHub sections"
              options={[
                { value: 'overview', label: 'Overview' },
                { value: 'repos', label: `Repositories${data ? ` ${data.repos.length}` : ''}` },
              ]}
            />
            <button type="button" className="ml-auto tb-btn h-8 min-w-8" aria-label="Refresh GitHub data" title={data ? `Fetched ${new Date(data.fetchedAt).toLocaleTimeString()}` : undefined} onClick={() => fetchData(true)}>
              <LuRefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
          {error && data && <div className="mx-4 mt-3 card px-3 py-2 text-[12px] text-warn">Refresh failed ({error.message}). Showing data from {new Date(data.fetchedAt).toLocaleTimeString()}.</div>}

          <div className="@[760px]:flex-1 @[760px]:min-h-0 @[760px]:scroll-area p-4">
            {loading && !data ? (
              <div className="grid gap-3">
                <div className="skeleton h-24" />
                <div className="grid @[560px]:grid-cols-2 gap-3">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="skeleton h-28" />
                  ))}
                </div>
              </div>
            ) : data && tab === 'overview' ? (
              <div className="grid gap-4">
                <div className="grid grid-cols-2 @[640px]:grid-cols-4 gap-3">
                  {[
                    { k: 'Repositories', v: data.user.public_repos, icon: LuBookMarked, c: '#8b5cf6' },
                    { k: 'Stars earned', v: stars, icon: LuStar, c: '#f472b6' },
                    { k: 'Followers', v: data.user.followers, icon: LuUsers, c: '#38bdf8' },
                    { k: 'Following', v: data.user.following, icon: LuUserPlus, c: '#34d399' },
                  ].map((s) => (
                    <div key={s.k} className="card p-3 flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${s.c} 18%, transparent)`, color: s.c }}>
                        <s.icon size={18} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[20px] font-semibold leading-tight tabular-nums">{s.v}</span>
                        <span className="block text-[11.5px] text-fg-2 truncate">{s.k}</span>
                      </span>
                    </div>
                  ))}
                </div>
                <ContributionCalendar events={data.events} />

                {languages.total > 0 && (
                  <div className="card p-4">
                    <div className="flex items-baseline justify-between mb-3">
                      <h3 className="text-[13px] font-semibold">Languages</h3>
                      <span className="text-[11.5px] text-fg-3">by primary language of {languages.total} non-fork repos</span>
                    </div>
                    <div className="flex h-2.5 rounded-full overflow-hidden gap-[2px]">
                      {languages.list.map(([l, n]) => (
                        <span key={l} style={{ width: `${(n / languages.total) * 100}%`, background: langColor(l) }} title={`${l}: ${n}`} />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-[12px]">
                      {languages.list.map(([l, n]) => (
                        <button key={l} type="button" className="flex items-center gap-1.5 hover:text-accent" onClick={() => { setLang(l); setTab('repos'); }}>
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: langColor(l) }} />
                          <span>{l}</span>
                          <span className="text-fg-3">{Math.round((n / languages.total) * 100)}%</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}


                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[13px] font-semibold">Recently updated</h3>
                    <button type="button" className="text-[12px] text-accent hover:underline" onClick={() => setTab('repos')}>
                      All repositories
                    </button>
                  </div>
                  {data.repos.length === 0 ? (
                    <div className="card p-6 text-center text-[13px] text-fg-2">No public repositories yet.</div>
                  ) : (
                    <div className="grid @[560px]:grid-cols-2 gap-3">
                      {[...data.repos]
                        .sort((a, b) => +new Date(b.pushed_at) - +new Date(a.pushed_at))
                        .slice(0, 6)
                        .map((r) => (
                          <RepoCard key={r.id} r={r} />
                        ))}
                    </div>
                  )}
                </div>
              </div>
            ) : data ? (
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <label className="relative flex-1 min-w-[180px]">
                    <LuSearch size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-3" />
                    <input className="field h-8 pl-8 text-[13px]" placeholder="Find a repository…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a repository" />
                  </label>
                  <select className="field h-8 w-auto text-[13px]" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Filter by language">
                    <option value="All">All languages</option>
                    {languages.list.map(([l]) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <select className="field h-8 w-auto text-[13px]" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort repositories">
                    <option value="updated">Last updated</option>
                    <option value="stars">Stars</option>
                    <option value="name">Name</option>
                  </select>
                </div>
                {repos.length === 0 ? (
                  <div className="card p-6 text-center text-[13px] text-fg-2">No repositories match.</div>
                ) : (
                  <div className={cn('grid gap-3', '@[560px]:grid-cols-2')}>
                    {repos.map((r) => (
                      <RepoCard key={r.id} r={r} />
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
