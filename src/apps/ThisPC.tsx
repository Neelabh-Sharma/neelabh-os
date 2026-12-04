import { useEffect, useState, type ReactNode } from 'react';
import {
  LuArrowLeft,
  LuArrowRight,
  LuArrowUp,
  LuChevronRight,
  LuDownload,
  LuMonitor,
  LuGraduationCap,
  LuBriefcase,
  LuLayers,
  LuTarget,
  LuMail,
  LuLinkedin,
  LuGithub,
  LuGlobe,
  LuHardDrive,
  LuAward,
  LuSend,
} from 'react-icons/lu';
import type { AppProps } from './registry';
import { useOS } from '../store/os';
import { profile, education, experience, specializations, interests, achievements } from '../data/profile';
import { useResume } from '../lib/resume';
import { config } from '../config';
import { projects } from '../data/projects';
import { AppIcon } from '../os/AppIcon';
import { Avatar, Button, CopyButton, ExtLink, Tag } from '../components/ui';
import { cn } from '../lib/utils';

type View = 'home' | 'specializations' | 'education' | 'experience' | 'interests';
const VIEWS: { id: View; label: string; icon: ReactNode }[] = [
  { id: 'home', label: 'This PC', icon: <LuMonitor size={16} /> },
  { id: 'specializations', label: 'Specializations', icon: <LuLayers size={16} /> },
  { id: 'education', label: 'Education', icon: <LuGraduationCap size={16} /> },
  { id: 'experience', label: 'Experience', icon: <LuBriefcase size={16} /> },
  { id: 'interests', label: 'Career interests', icon: <LuTarget size={16} /> },
];
const isView = (v: string | undefined): v is View => !!v && VIEWS.some((x) => x.id === v);

function Folder({ label, sub, onOpen }: { label: string; sub: string; onOpen: () => void }) {
  return (
    <button type="button" onDoubleClick={onOpen} onClick={onOpen} className="flex items-center gap-3 p-2.5 rounded-md hover:bg-subtle-2 text-left">
      <AppIcon id="projects" size={40} />
      <span className="min-w-0">
        <span className="block text-[13px] truncate">{label}</span>
        <span className="block text-[11.5px] text-fg-2 truncate">{sub}</span>
      </span>
    </button>
  );
}

export function ResumeDownloadButton({ variant = 'accent', compact = false }: { variant?: 'accent' | 'default'; compact?: boolean }) {
  const { status, url, fileName } = useResume();
  if (status === 'available')
    return (
      <a href={url} {...(config.sandboxed ? { target: '_blank', rel: 'noopener noreferrer' } : { download: fileName })} className={cn('btn', variant === 'accent' && 'btn-accent')}>
        <LuDownload size={15} /> {compact ? 'Resume' : 'Download resume'}
      </a>
    );
  return (
    <Button variant={variant} onClick={() => useOS.getState().openApp('resume')} disabled={status === 'checking'} title={status === 'missing' ? 'Opens the Resume app' : undefined}>
      <LuDownload size={15} /> {compact ? 'Resume' : 'Resume'}
    </Button>
  );
}

function ContactPane() {
  const rows = [
    ...(profile.email ? [{ icon: <LuMail size={15} />, label: 'Email', value: profile.email, href: `mailto:${profile.email}` }] : []),
    { icon: <LuLinkedin size={15} />, label: 'LinkedIn', value: 'in/-neelabh-sharma', href: profile.links.linkedin },
    { icon: <LuGithub size={15} />, label: 'GitHub', value: 'Neelabh-Sharma', href: profile.links.github },
    { icon: <LuGlobe size={15} />, label: 'Portfolio', value: 'neelabhsharma20.netlify.app', href: profile.links.portfolio },
  ];
  return (
    <div className="flex flex-col gap-1">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2 group">
          <a href={r.href} target={r.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="flex-1 min-w-0 flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-subtle">
            <span className="text-fg-2">{r.icon}</span>
            <span className="min-w-0">
              <span className="block text-[11px] text-fg-3">{r.label}</span>
              <span className="block text-[12.5px] truncate">{r.value}</span>
            </span>
          </a>
          <CopyButton text={r.href.replace(/^mailto:/, '')} label={`Copy ${r.label}`} className="opacity-60 group-hover:opacity-100" />
        </div>
      ))}
    </div>
  );
}

export default function ThisPC({ params, nonce }: AppProps) {
  const [history, setHistory] = useState<View[]>([isView(params.view) ? params.view : 'home']);
  const [index, setIndex] = useState(0);
  const view = history[index];
  const { openApp } = useOS.getState();

  const go = (v: View) => {
    if (v === view) return;
    const next = [...history.slice(0, index + 1), v];
    setHistory(next);
    setIndex(next.length - 1);
  };

  useEffect(() => {
    if (nonce > 0 && isView(params.view)) go(params.view);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce]);

  const meta = VIEWS.find((v) => v.id === view)!;
  const itemCount = { home: 3 + 4, specializations: specializations.length, education: education.length + achievements.length, experience: experience.length, interests: interests.length }[view];

  return (
    <div className="h-full flex flex-col @container text-fg">
      {/* Address bar */}
      <div className="flex items-center gap-1 px-2 pb-2 pt-0.5 border-b border-line">
        <button type="button" className="tb-btn h-8 min-w-8" aria-label="Back" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))} style={{ opacity: index === 0 ? 0.35 : 1 }}>
          <LuArrowLeft size={16} />
        </button>
        <button type="button" className="tb-btn h-8 min-w-8" aria-label="Forward" disabled={index >= history.length - 1} onClick={() => setIndex((i) => Math.min(history.length - 1, i + 1))} style={{ opacity: index >= history.length - 1 ? 0.35 : 1 }}>
          <LuArrowRight size={16} />
        </button>
        <button type="button" className="tb-btn h-8 min-w-8" aria-label="Up to This PC" disabled={view === 'home'} onClick={() => go('home')} style={{ opacity: view === 'home' ? 0.35 : 1 }}>
          <LuArrowUp size={16} />
        </button>
        <div className="flex-1 min-w-0 h-8 rounded-[5px] bg-card-2 border border-line flex items-center gap-1.5 px-3 text-[12.5px] overflow-hidden">
          <LuMonitor size={14} className="text-fg-2 shrink-0" />
          <button type="button" className="hover:bg-subtle-2 px-1 rounded shrink-0" onClick={() => go('home')}>
            This PC
          </button>
          <LuChevronRight size={13} className="text-fg-3 shrink-0" />
          <span className="shrink-0">Neelabh Sharma</span>
          {view !== 'home' && (
            <>
              <LuChevronRight size={13} className="text-fg-3 shrink-0" />
              <span className="truncate">{meta.label}</span>
            </>
          )}
        </div>
      </div>
      {/* Command bar */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-line overflow-x-auto">
        <ResumeDownloadButton />
        <Button variant="ghost" onClick={() => openApp('projects')}>
          <AppIcon id="projects" size={16} /> Projects
        </Button>
        <Button variant="ghost" onClick={() => openApp('contact')}>
          <LuSend size={15} /> Contact
        </Button>
        <Button variant="ghost" onClick={() => openApp('github')}>
          <LuGithub size={15} /> GitHub
        </Button>
      </div>

      <div className="flex-1 min-h-0 flex">
        {/* Navigation pane */}
        <nav className="hidden @[620px]:flex flex-col w-52 shrink-0 border-r border-line p-2 gap-0.5 scroll-area" aria-label="Explorer navigation">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" className="nav-item" aria-current={view === v.id} onClick={() => go(v.id)}>
              <span className="text-fg-2">{v.icon}</span>
              {v.label}
            </button>
          ))}
          <div className="h-px bg-line my-2 mx-2" />
          {(['about', 'projects', 'resume', 'contact'] as const).map((id) => (
            <button key={id} type="button" className="nav-item" onClick={() => openApp(id)}>
              <AppIcon id={id} size={16} />
              {id === 'about' ? 'About Me' : id[0].toUpperCase() + id.slice(1)}
            </button>
          ))}
        </nav>

        {/* Content */}
        <main className="flex-1 min-w-0 scroll-area p-5" key={view} style={{ animation: 'fade 0.18s' }}>
          {/* Compact nav for narrow windows */}
          <div className="@[620px]:hidden flex gap-1.5 overflow-x-auto pb-3 -mt-1">
            {VIEWS.map((v) => (
              <button key={v.id} type="button" onClick={() => go(v.id)} className={cn('chip h-7 px-3', view === v.id && '!bg-accent !text-on-accent !border-transparent')}>
                {v.label}
              </button>
            ))}
          </div>

          {view === 'home' && (
            <div className="flex flex-col gap-6">
              <section className="card p-5 flex flex-col @[560px]:flex-row gap-5 items-start">
                <Avatar size={72} />
                <div className="min-w-0">
                  <h1 className="text-[22px] font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                    {profile.name}
                  </h1>
                  <p className="text-accent text-[13px] font-medium mt-1">{profile.title}</p>
                  <p className="text-fg-2 text-[13.5px] mt-3 max-w-[62ch]">{profile.intro}</p>
                </div>
              </section>

              <section>
                <h2 className="text-[13px] font-semibold mb-2.5 flex items-center gap-2">
                  Devices and drives <span className="text-fg-3 font-normal">— core specializations</span>
                </h2>
                <div className="grid grid-cols-1 @[640px]:grid-cols-3 gap-2">
                  {specializations.map((s) => (
                    <button key={s.id} type="button" onClick={() => go('specializations')} className="card card-hover p-3.5 text-left flex gap-3">
                      <LuHardDrive size={28} className="text-accent shrink-0 mt-0.5" />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium">
                          {s.label} <span className="text-fg-3">({s.drive})</span>
                        </span>
                        <span className="block text-[11.5px] text-fg-2 mt-1">{s.tech.length} core technologies</span>
                        <span className="block text-[11.5px] text-fg-3 mt-1 truncate">{s.tech.slice(0, 4).join(' · ')}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-[13px] font-semibold mb-2">Folders</h2>
                <div className="grid grid-cols-1 @[520px]:grid-cols-2 @[820px]:grid-cols-4 gap-1">
                  <Folder label="Education" sub="M.Tech · NIT Jalandhar" onOpen={() => go('education')} />
                  <Folder label="Experience" sub={`${experience.length} roles · 2022–2026`} onOpen={() => go('experience')} />
                  <Folder label="Career interests" sub={`${interests.length} areas`} onOpen={() => go('interests')} />
                  <Folder label="Projects" sub={`${projects.length} projects`} onOpen={() => openApp('projects')} />
                </div>
              </section>

              <section className="@[900px]:hidden">
                <h2 className="text-[13px] font-semibold mb-2">Contact</h2>
                <div className="card p-2">
                  <ContactPane />
                </div>
              </section>
            </div>
          )}

          {view === 'specializations' && (
            <div className="grid gap-3">
              {specializations.map((s) => (
                <section key={s.id} className="card p-5">
                  <div className="flex items-center gap-3">
                    <LuHardDrive size={26} className="text-accent" />
                    <h2 className="text-[15px] font-semibold">
                      {s.label} <span className="text-fg-3 font-normal">({s.drive})</span>
                    </h2>
                  </div>
                  <p className="text-fg-2 text-[13px] mt-2.5">{s.blurb}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {s.tech.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {view === 'education' && (
            <div className="grid gap-3">
              {education.map((e) => (
                <section key={e.degree} className="card p-5 flex gap-4">
                  <div className="w-11 h-11 rounded-lg bg-accent/15 text-accent grid place-items-center shrink-0">
                    <LuGraduationCap size={22} />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold">{e.degree}</h2>
                    <p className="text-[13px] text-fg-2 mt-0.5">{e.school}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <Tag>{e.period}</Tag>
                      <Tag color="var(--ok)">{e.status}</Tag>
                      {e.grade && <Tag>{e.grade}</Tag>}
                    </div>
                  </div>
                </section>
              ))}
              {achievements.map((a) => (
                <section key={a.title} className="card p-5 flex gap-4">
                  <div className="w-11 h-11 rounded-lg bg-warn/15 text-warn grid place-items-center shrink-0">
                    <LuAward size={22} />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold">{a.title}</h2>
                    <p className="text-[13px] text-fg-2 mt-0.5">{a.detail}</p>
                    <div className="mt-3">
                      <Tag>{a.year}</Tag>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          )}

          {view === 'experience' &&
            experience.map((x) => (
              <section key={x.company} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex gap-4">
                    <div className="w-11 h-11 rounded-lg bg-accent/15 text-accent grid place-items-center shrink-0">
                      <LuBriefcase size={22} />
                    </div>
                    <div>
                      <h2 className="text-[15px] font-semibold">{x.role}</h2>
                      <p className="text-[13px] text-fg-2">{x.company}</p>
                    </div>
                  </div>
                  <Tag>{x.period}</Tag>
                </div>
                <ul className="mt-4 grid gap-2 text-[13px]">
                  {x.points.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-line">
                  {x.stack.map((t) => (
                    <Tag key={t}>{t}</Tag>
                  ))}
                </div>
              </section>
            ))}

          {view === 'interests' && (
            <div className="grid @[640px]:grid-cols-3 gap-3">
              {interests.map((i) => (
                <section key={i.title} className="card p-5">
                  <LuTarget size={22} className="text-accent" />
                  <h2 className="text-[14px] font-semibold mt-3">{i.title}</h2>
                  <p className="text-[13px] text-fg-2 mt-1.5">{i.body}</p>
                </section>
              ))}
            </div>
          )}
        </main>

        {/* Details pane */}
        <aside className="hidden @[900px]:flex flex-col w-64 shrink-0 border-l border-line p-4 gap-4 scroll-area">
          <div className="flex flex-col items-center text-center pt-2">
            <Avatar size={64} />
            <div className="text-[14px] font-semibold mt-3">{profile.name}</div>
            <div className="text-[12px] text-fg-2 mt-0.5">M.Tech · NIT Jalandhar</div>
          </div>
          <ResumeDownloadButton />
          <div className="h-px bg-line" />
          <div>
            <div className="text-[12px] font-semibold mb-1 px-2">Contact</div>
            <ContactPane />
          </div>
          <div className="mt-auto text-[11.5px] text-fg-3 px-2">
            <ExtLink href={profile.links.portfolio} className="hover:text-fg">
              Previous portfolio
            </ExtLink>
          </div>
        </aside>
      </div>

      <div className="h-7 shrink-0 border-t border-line px-3 flex items-center text-[11.5px] text-fg-2 gap-3">
        <span>{itemCount} items</span>
        <span className="text-fg-3">|</span>
        <span>{meta.label}</span>
      </div>
    </div>
  );
}
