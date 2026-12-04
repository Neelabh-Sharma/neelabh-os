import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { LuBriefcase, LuGraduationCap, LuAward, LuSearch, LuCode, LuPanelsTopLeft, LuServer, LuBrain, LuDatabase, LuCloud, LuSparkles, LuLinkedin, LuGithub, LuMapPin } from 'react-icons/lu';
import type { AppProps } from './registry';
import { profile, skills, timeline, philosophy, interests, type SkillGroupId } from '../data/profile';
import { Avatar, Segmented, Tag, LinkButton, Button } from '../components/ui';
import { useOS } from '../store/os';
import { cn } from '../lib/utils';

type Tab = 'summary' | 'skills' | 'journey' | 'philosophy';
const TABS: { value: Tab; label: string }[] = [
  { value: 'summary', label: 'Summary' },
  { value: 'skills', label: 'Skills' },
  { value: 'journey', label: 'Journey' },
  { value: 'philosophy', label: 'Philosophy & interests' },
];
const isTab = (t?: string): t is Tab => TABS.some((x) => x.value === t);

const GROUP_ICON: Record<SkillGroupId, ReactElement> = {
  programming: <LuCode size={16} />,
  frontend: <LuPanelsTopLeft size={16} />,
  backend: <LuServer size={16} />,
  aiml: <LuBrain size={16} />,
  databases: <LuDatabase size={16} />,
  devops: <LuCloud size={16} />,
};

export default function About({ params, nonce }: AppProps) {
  const [tab, setTab] = useState<Tab>(isTab(params.tab) ? params.tab : 'summary');
  const [query, setQuery] = useState(params.q ?? '');

  useEffect(() => {
    if (nonce === 0) return;
    if (isTab(params.tab)) setTab(params.tab);
    setQuery(params.q ?? '');
  }, [nonce, params.tab, params.q]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return skills;
    return skills.map((g) => ({ ...g, items: g.items.filter((i) => i.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)) })).filter((g) => g.items.length);
  }, [query]);

  return (
    <div className="h-full scroll-area @container">
      {/* Hero */}
      <div className="relative">
        <div className="h-28 @[640px]:h-32" style={{ background: 'linear-gradient(120deg, color-mix(in srgb, var(--accent) 45%, #0b1430), #1b1f3b 55%, color-mix(in srgb, #7c3aed 40%, #0b1430))' }}>
          <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)', backgroundSize: '18px 18px' }} />
        </div>
        <div className="px-6 -mt-10 flex flex-col @[640px]:flex-row @[640px]:items-end gap-4">
          <div className="rounded-full p-1 bg-win w-fit">
            <Avatar size={88} />
          </div>
          <div className="pb-1 min-w-0 flex-1">
            <h1 className="text-[24px] font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
              {profile.name}
            </h1>
            <div className="flex flex-wrap gap-x-2 gap-y-1 mt-1 text-[13px] text-fg-2">
              {profile.roles.map((r, i) => (
                <span key={r} className="flex items-center gap-2">
                  {i > 0 && <span className="w-1 h-1 rounded-full bg-fg-3" />}
                  {r}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-fg-3 mt-1.5">
              <LuMapPin size={13} /> Currently at NIT Jalandhar, Punjab
            </div>
          </div>
          <div className="flex gap-2 pb-1">
            <LinkButton href={profile.links.linkedin}>
              <LuLinkedin size={15} /> LinkedIn
            </LinkButton>
            <LinkButton href={profile.links.github}>
              <LuGithub size={15} /> GitHub
            </LinkButton>
          </div>
        </div>
      </div>

      <div className="px-6 mt-5 sticky top-0 z-10 bg-win py-2 -mb-2">
        <Segmented value={tab} options={TABS} onChange={setTab} label="About sections" />
      </div>

      <div className="px-6 py-5" key={tab} style={{ animation: 'fade 0.2s' }}>
        {tab === 'summary' && (
          <div className="grid gap-5 @[760px]:grid-cols-[1fr_280px]">
            <section className="flex flex-col gap-3 text-[14px] leading-relaxed">
              {profile.summary.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
            <aside className="flex flex-col gap-3">
              {[
                { k: 'Monthly API requests handled', v: '30,000+', icon: <LuServer size={16} /> },
                { k: 'Deployment time reduced', v: '~70%', icon: <LuSparkles size={16} /> },
                { k: 'Active users on a shipped app', v: '50,000+', icon: <LuBriefcase size={16} /> },
              ].map((s) => (
                <div key={s.k} className="card p-4 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-accent/15 text-accent grid place-items-center">{s.icon}</span>
                  <span>
                    <span className="block text-[18px] font-semibold leading-tight">{s.v}</span>
                    <span className="block text-[12px] text-fg-2">{s.k}</span>
                  </span>
                </div>
              ))}
              <p className="text-[11.5px] text-fg-3 px-1">From roles at Eduspheria (2023–2025) and Alishu InfoTech (2022–2023).</p>
            </aside>
          </div>
        )}

        {tab === 'skills' && (
          <div>
            <label className="relative block max-w-sm mb-4">
              <LuSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-3" />
              <input className="field pl-9" placeholder="Filter skills (e.g. PyTorch)" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Filter skills" />
            </label>
            {filtered.length === 0 && <p className="text-fg-2 text-[13px]">No skills match “{query}”.</p>}
            <div className="grid gap-3 @[640px]:grid-cols-2">
              {filtered.map((g) => (
                <section key={g.id} className="card p-4">
                  <h3 className="flex items-center gap-2 text-[13px] font-semibold mb-3">
                    <span className="text-accent">{GROUP_ICON[g.id]}</span>
                    {g.label}
                    <span className="text-fg-3 font-normal text-[12px]">{g.items.length}</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((i) => (
                      <span key={i} className={cn('chip h-7 px-3 text-[12.5px]', query && i.toLowerCase().includes(query.trim().toLowerCase()) && '!text-accent !border-accent/50 !bg-accent/10')}>
                        {i}
                      </span>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {tab === 'journey' && (
          <ol className="relative ml-3 border-l border-line-strong">
            {timeline.map((t) => (
              <li key={t.title} className="relative pl-7 pb-6 last:pb-1">
                <span
                  className={cn('absolute -left-[15px] top-0 w-[29px] h-[29px] rounded-full grid place-items-center border-4 border-win', t.kind === 'work' ? 'bg-accent text-on-accent' : t.kind === 'edu' ? 'bg-[#7c6cf2] text-white' : 'bg-warn text-black')}
                >
                  {t.kind === 'work' ? <LuBriefcase size={12} /> : t.kind === 'edu' ? <LuGraduationCap size={12} /> : <LuAward size={12} />}
                </span>
                <div className="text-[11.5px] uppercase tracking-wider text-fg-3 font-semibold">{t.date}</div>
                <div className="text-[14px] font-semibold mt-0.5">{t.title}</div>
                <div className="text-[13px] text-fg-2 mt-0.5">{t.body}</div>
              </li>
            ))}
          </ol>
        )}

        {tab === 'philosophy' && (
          <div className="grid gap-6">
            <section>
              <h3 className="text-[13px] font-semibold mb-3">Engineering philosophy</h3>
              <div className="grid gap-3 @[640px]:grid-cols-2">
                {philosophy.map((p, i) => (
                  <div key={p.title} className="card p-4">
                    <div className="text-[12px] font-mono text-accent">0{i + 1}</div>
                    <div className="text-[14px] font-semibold mt-1">{p.title}</div>
                    <p className="text-[13px] text-fg-2 mt-1">{p.body}</p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h3 className="text-[13px] font-semibold mb-3">Interests</h3>
              <div className="grid gap-3 @[640px]:grid-cols-3">
                {interests.map((i) => (
                  <div key={i.title} className="card p-4">
                    <div className="text-[14px] font-semibold">{i.title}</div>
                    <p className="text-[13px] text-fg-2 mt-1">{i.body}</p>
                  </div>
                ))}
              </div>
            </section>
            <div>
              <Button variant="accent" onClick={() => useOS.getState().openApp('projects')}>
                See these interests in projects
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
