import { useState, type ReactNode } from 'react';
import { LuPalette, LuImage, LuVolume2, LuKeyboard, LuCheck, LuSun, LuMoon } from 'react-icons/lu';
import type { AppProps } from './registry';
import { useOS, ACCENTS, WALLPAPERS, type AccentId } from '../store/os';
import { asset } from '../config';
import { Toggle } from '../components/ui';
import { cn } from '../lib/utils';
import { play } from '../lib/sound';

type Page = 'personalization' | 'sound' | 'keyboard';

function Card({ title, sub, children, icon }: { title: string; sub?: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card px-4 py-3.5 flex items-center gap-4 min-h-[64px]">
      {icon && <span className="text-fg-2 shrink-0">{icon}</span>}
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px]">{title}</div>
        {sub && <div className="text-[12px] text-fg-2">{sub}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function Settings(_: AppProps) {
  const [page, setPage] = useState<Page>('personalization');
  const theme = useOS((s) => s.theme);
  const accent = useOS((s) => s.accent);
  const wallpaper = useOS((s) => s.wallpaper);
  const sound = useOS((s) => s.sound);
  const volume = useOS((s) => s.volume);
  const { setTheme, setAccent, setWallpaper, setSound, setVolume } = useOS.getState();

  const pages: { id: Page; label: string; icon: ReactNode }[] = [
    { id: 'personalization', label: 'Personalization', icon: <LuPalette size={16} /> },
    { id: 'sound', label: 'Sound', icon: <LuVolume2 size={16} /> },
    { id: 'keyboard', label: 'Keyboard shortcuts', icon: <LuKeyboard size={16} /> },
  ];

  return (
    <div className="h-full flex @container">
      <nav className="hidden @[560px]:flex flex-col w-56 shrink-0 p-3 gap-0.5" aria-label="Settings pages">
        {pages.map((p) => (
          <button key={p.id} type="button" className="nav-item" aria-current={page === p.id} onClick={() => setPage(p.id)}>
            <span className="text-fg-2">{p.icon}</span>
            {p.label}
          </button>
        ))}
      </nav>
      <div className="flex-1 min-w-0 scroll-area p-5 @[560px]:pl-2">
        <div className="@[560px]:hidden flex gap-1.5 mb-4 overflow-x-auto">
          {pages.map((p) => (
            <button key={p.id} type="button" onClick={() => setPage(p.id)} className={cn('chip h-7 px-3', page === p.id && '!bg-accent !text-on-accent !border-transparent')}>
              {p.label}
            </button>
          ))}
        </div>
        <h1 className="text-[22px] font-semibold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          {pages.find((p) => p.id === page)!.label}
        </h1>

        {page === 'personalization' && (
          <div className="grid gap-2">
            <div className="card p-4">
              <div className="text-[13.5px] mb-3 flex items-center gap-2">
                <LuImage size={16} className="text-fg-2" /> Background
              </div>
              <div className="grid grid-cols-2 @[520px]:grid-cols-3 @[720px]:grid-cols-5 gap-2.5">
                {WALLPAPERS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWallpaper(w.id)}
                    aria-pressed={wallpaper === w.id}
                    className={cn('relative rounded-md overflow-hidden aspect-video border-2 transition-colors', wallpaper === w.id ? 'border-accent' : 'border-transparent hover:border-line-strong')}
                  >
                    <img src={asset(`wallpapers/${w.id}-thumb.webp`)} alt="" className="w-full h-full object-cover" loading="lazy" />
                    <span className="absolute bottom-0 inset-x-0 text-[11px] text-white bg-black/45 px-2 py-0.5 text-left">{w.label}</span>
                    {wallpaper === w.id && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-accent text-on-accent grid place-items-center">
                        <LuCheck size={12} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <Card title="Choose your mode" sub="Changes the colors of windows, menus and the taskbar" icon={theme === 'dark' ? <LuMoon size={18} /> : <LuSun size={18} />}>
              <div className="flex rounded-md border border-line overflow-hidden" role="radiogroup" aria-label="Color mode">
                {(['light', 'dark'] as const).map((t) => (
                  <button key={t} type="button" role="radio" aria-checked={theme === t} onClick={() => setTheme(t)} className={cn('h-8 px-3 text-[12.5px] capitalize', theme === t ? 'bg-accent text-on-accent' : 'hover:bg-subtle-2')}>
                    {t}
                  </button>
                ))}
              </div>
            </Card>
            <div className="card p-4">
              <div className="text-[13.5px]">Accent color</div>
              <div className="text-[12px] text-fg-2 mb-3">Used for highlights, selection and active indicators</div>
              <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Accent color">
                {(Object.keys(ACCENTS) as AccentId[]).map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={accent === a}
                    aria-label={ACCENTS[a].label}
                    title={ACCENTS[a].label}
                    onClick={() => setAccent(a)}
                    className={cn('w-10 h-10 rounded-md grid place-items-center border-2', accent === a ? 'border-fg' : 'border-transparent')}
                    style={{ background: ACCENTS[a][theme] }}
                  >
                    {accent === a && <LuCheck size={16} style={{ color: theme === 'dark' ? '#000' : '#fff' }} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {page === 'sound' && (
          <div className="grid gap-2">
            <Card title="Sound effects" sub="Subtle interface sounds. Off by default." icon={<LuVolume2 size={18} />}>
              <div className="flex items-center gap-3">
                <span className="text-[12.5px] text-fg-2">{sound ? 'On' : 'Off'}</span>
                <Toggle
                  checked={sound}
                  label="Sound effects"
                  onChange={(v) => {
                    setSound(v);
                    if (v) window.setTimeout(() => play('notify'), 30);
                  }}
                />
              </div>
            </Card>
            <Card title="Volume" sub={sound ? `${Math.round(volume * 100)}%` : 'Turn on sound effects to adjust'}>
              <input
                type="range"
                className="slider w-40"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                disabled={!sound}
                aria-label="Volume"
                style={{ ['--pct' as string]: `${Math.round(volume * 100)}%`, opacity: sound ? 1 : 0.45 }}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                onPointerUp={() => play('click')}
              />
            </Card>
          </div>
        )}

        {page === 'keyboard' && (
          <div className="card px-4 py-1 text-[13px]">
            {[
              ['Open search', 'Ctrl + K'],
              ['Open Terminal', 'Ctrl + Alt + T'],
              ['Open Terminal (if the browser allows)', 'Ctrl + Shift + T'],
              ['Switch between windows', 'Alt + `'],
              ['Switch between windows (if the browser allows)', 'Alt + Tab'],
              ['Open Start menu', 'Win / ⌘'],
              ['Close menu or flyout', 'Esc'],
              ['Maximize / restore window', 'Double-click title bar'],
              ['Snap window', 'Drag to a screen edge'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5 border-b border-line last:border-0">
                <span>{k}</span>
                <span className="kbd !text-[11.5px] !px-2 !py-0.5 whitespace-nowrap">{v}</span>
              </div>
            ))}
            <p className="text-[11.5px] text-fg-3 py-2.5">Browsers keep some shortcuts (like Ctrl+Shift+T and Alt+Tab) for themselves, so alternatives are provided.</p>
          </div>
        )}
      </div>
    </div>
  );
}
