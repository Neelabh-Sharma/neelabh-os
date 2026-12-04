import { useRef, useState, type ReactNode } from 'react';
import { LuHouse, LuRotateCw, LuLock, LuSearch, LuGlobe, LuGithub, LuLinkedin, LuMail, LuArrowUpRight, LuExternalLink, LuHistory, LuInfo } from 'react-icons/lu';
import type { AppProps } from './registry';
import { profile } from '../data/profile';
import { config } from '../config';
import { useOS } from '../store/os';
import { openExternal } from '../lib/utils';
import { AppIcon } from '../os/AppIcon';
import { useClock } from '../hooks/useClock';

interface Visit {
  url: string;
  title: string;
  at: number;
}

function normalize(raw: string): { url: string; title: string } {
  const v = raw.trim();
  const looksLikeUrl = /^https?:\/\//i.test(v) || /^[\w-]+(\.[\w-]+)+(:\d+)?(\/\S*)?$/i.test(v);
  if (looksLikeUrl) {
    const url = /^https?:\/\//i.test(v) ? v : `https://${v}`;
    try {
      return { url, title: new URL(url).hostname };
    } catch {
      /* fall through to search */
    }
  }
  return { url: `https://www.google.com/search?q=${encodeURIComponent(v)}`, title: `Search: ${v}` };
}

function Tile({ icon, title, sub, onClick, color }: { icon: ReactNode; title: string; sub: string; onClick: () => void; color: string }) {
  return (
    <button type="button" onClick={onClick} className="card card-hover p-4 flex flex-col items-center gap-2.5 text-center group">
      <span className="w-12 h-12 rounded-xl grid place-items-center text-white" style={{ background: color }}>
        {icon}
      </span>
      <span className="text-[13px] font-medium">{title}</span>
      <span className="text-[11.5px] text-fg-3 -mt-1.5 truncate max-w-full">{sub}</span>
    </button>
  );
}

export default function Browser(_: AppProps) {
  const [address, setAddress] = useState('');
  const [visits, setVisits] = useState<Visit[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const now = useClock();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  const visit = (url: string, title: string) => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 650);
    openExternal(url);
    setVisits((v) => [{ url, title, at: Date.now() }, ...v.filter((x) => x.url !== url)].slice(0, 6));
    setNotice(`Opened ${title} in a new browser tab.`);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const submit = (raw: string) => {
    if (!raw.trim()) return;
    const { url, title } = normalize(raw);
    visit(url, title);
    setAddress('');
  };

  const links = [
    { icon: <LuGlobe size={22} />, title: 'Portfolio', sub: 'neelabhsharma20.netlify.app', url: profile.links.portfolio, color: 'linear-gradient(135deg,#14b8a6,#0e7490)' },
    { icon: <LuGithub size={22} />, title: 'GitHub', sub: 'github.com/Neelabh-Sharma', url: profile.links.github, color: 'linear-gradient(135deg,#3d444d,#161b22)' },
    { icon: <LuLinkedin size={22} />, title: 'LinkedIn', sub: 'in/-neelabh-sharma', url: profile.links.linkedin, color: 'linear-gradient(135deg,#2d8fd5,#0a5a9c)' },
  ];

  return (
    <div className="h-full flex flex-col @container">
      <div className="flex items-center gap-1.5 px-2 pb-2 pt-0.5 border-b border-line">
        <button type="button" className="tb-btn h-8 min-w-8" aria-label="Home" onClick={() => { setAddress(''); setReloadKey((k) => k + 1); }}>
          <LuHouse size={16} />
        </button>
        <button type="button" className="tb-btn h-8 min-w-8" aria-label="Reload start page" onClick={() => setReloadKey((k) => k + 1)}>
          <LuRotateCw size={15} />
        </button>
        <form
          className="flex-1 min-w-0"
          onSubmit={(e) => {
            e.preventDefault();
            submit(address);
          }}
        >
          <label className="h-8 rounded-full bg-card-2 border border-line flex items-center gap-2 px-3 focus-within:border-accent">
            <LuLock size={13} className="text-fg-3 shrink-0" />
            <input
              ref={inputRef}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="neelabh://start — type a URL or search the web"
              className="flex-1 min-w-0 bg-transparent outline-none text-[13px] placeholder:text-fg-3"
              aria-label="Address bar"
              spellCheck={false}
              autoCapitalize="off"
            />
          </label>
        </form>
        <button type="button" className="tb-btn h-8 min-w-8" aria-label="Open address in a new tab" disabled={!address.trim()} style={{ opacity: address.trim() ? 1 : 0.35 }} onClick={() => submit(address)}>
          <LuExternalLink size={15} />
        </button>
      </div>

      {loading ? <div className="progress-indeterminate !h-[2px] !rounded-none shrink-0" role="progressbar" aria-label="Opening link" /> : <div className="h-[2px] shrink-0" />}
      <div key={reloadKey} className="flex-1 min-h-0 scroll-area relative" style={{ animation: 'fade 0.25s' }}>
        <div
          className="absolute inset-x-0 top-0 h-64 pointer-events-none"
          style={{ background: 'radial-gradient(80% 100% at 50% 0%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)' }}
        />
        <div className="relative max-w-[760px] mx-auto px-6 py-10 flex flex-col items-center">
          <div className="text-[12.5px] text-fg-2">{greeting}</div>
          <h1 className="text-[26px] font-semibold mt-1 text-center" style={{ fontFamily: 'var(--font-display)' }}>
            Neelabh’s start page
          </h1>
          <form
            className="w-full max-w-[560px] mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              const v = new FormData(e.currentTarget).get('q');
              if (typeof v === 'string') submit(v);
              e.currentTarget.reset();
            }}
          >
            <label className="relative block">
              <LuSearch size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-fg-3" />
              <input name="q" className="w-full h-12 rounded-full pl-12 pr-28 bg-card-2 border border-line-strong outline-none text-[14px] shadow-[0_4px_18px_rgb(0_0_0/0.12)] focus:border-accent" placeholder="Search the web or enter a URL" aria-label="Search the web" />
              <button type="submit" className="btn btn-accent absolute right-1.5 top-1/2 -translate-y-1/2 h-9 rounded-full px-4">
                Search
              </button>
            </label>
          </form>

          {notice && (
            <div className="mt-4 card px-4 py-2.5 text-[12.5px] flex items-center gap-2" role="status">
              <LuArrowUpRight size={14} className="text-accent" /> {notice}
            </div>
          )}

          <div className="w-full mt-8">
            <div className="text-[12.5px] font-semibold mb-3">Quick links</div>
            <div className="grid grid-cols-2 @[640px]:grid-cols-4 gap-3">
              {links.map((l) => (
                <Tile key={l.title} icon={l.icon} title={l.title} sub={l.sub} color={l.color} onClick={() => visit(l.url, l.sub)} />
              ))}
              {config.contactEmail ? (
                <Tile icon={<LuMail size={22} />} title="Email" sub={config.contactEmail} color="linear-gradient(135deg,#4fb3ff,#0f5fd0)" onClick={() => (window.location.href = `mailto:${config.contactEmail}`)} />
              ) : (
                <Tile icon={<LuMail size={22} />} title="Email" sub="Send via contact form" color="linear-gradient(135deg,#4fb3ff,#0f5fd0)" onClick={() => useOS.getState().openApp('contact')} />
              )}
            </div>
          </div>

          <div className="w-full mt-8">
            <div className="text-[12.5px] font-semibold mb-3">On this desktop</div>
            <div className="grid grid-cols-1 @[560px]:grid-cols-3 gap-2">
              {(['projects', 'resume', 'github'] as const).map((id) => (
                <button key={id} type="button" className="card card-hover flex items-center gap-3 p-3 text-left" onClick={() => useOS.getState().openApp(id)}>
                  <AppIcon id={id} size={28} />
                  <span className="text-[13px]">{id === 'github' ? 'GitHub app' : id[0].toUpperCase() + id.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>

          {visits.length > 0 && (
            <div className="w-full mt-8">
              <div className="text-[12.5px] font-semibold mb-2 flex items-center gap-2">
                <LuHistory size={14} /> Opened this session
              </div>
              <div className="card divide-y divide-[var(--line)]">
                {visits.map((v) => (
                  <a key={v.url} href={v.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-2.5 hover:bg-subtle text-[13px]">
                    <LuGlobe size={14} className="text-fg-3 shrink-0" />
                    <span className="truncate flex-1">{v.title}</span>
                    <span className="text-[11.5px] text-fg-3 shrink-0">{new Date(v.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <p className="mt-10 text-[11.5px] text-fg-3 flex items-center gap-1.5 text-center">
            <LuInfo size={13} className="shrink-0" /> Most websites block being embedded, so links open in a real browser tab.
          </p>
        </div>
      </div>
    </div>
  );
}
