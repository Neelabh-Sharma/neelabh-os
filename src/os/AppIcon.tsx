import { useId, type ReactElement } from 'react';
import type { AppId } from '../apps/meta';

/**
 * Custom Fluent-style colour icons (original artwork) for every app.
 * Rendered as inline SVG so they are crisp at any size and cost no network requests.
 */
export function AppIcon({ id, size = 32, className }: { id: AppId; size?: number; className?: string }) {
  const uid = useId().replace(/[:«»]/g, '');
  const g = (n: string) => `${uid}-${n}`;
  const u = (n: string) => `url(#${g(n)})`;

  const icons: Record<AppId, ReactElement> = {
    thispc: (
      <>
        <defs>
          <linearGradient id={g('s')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5fb6ff" />
            <stop offset="1" stopColor="#1758c7" />
          </linearGradient>
          <linearGradient id={g('b')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9cfd8" />
            <stop offset="1" stopColor="#8d95a3" />
          </linearGradient>
        </defs>
        <rect x="4" y="7" width="40" height="27" rx="3.5" fill="#2b3240" />
        <rect x="6" y="9" width="36" height="23" rx="2" fill={u('s')} />
        <path d="M6 24 L20 13 L42 26 L42 32 L6 32Z" fill="#fff" opacity="0.13" />
        <path d="M20 34 h8 l1.5 6 h-11z" fill={u('b')} />
        <rect x="14" y="39" width="20" height="3" rx="1.5" fill={u('b')} />
      </>
    ),
    about: (
      <>
        <defs>
          <linearGradient id={g('c')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9f8cff" />
            <stop offset="1" stopColor="#5534d6" />
          </linearGradient>
        </defs>
        <rect x="5" y="6" width="38" height="36" rx="6" fill={u('c')} />
        <circle cx="24" cy="19" r="7" fill="#fff" />
        <path d="M11 37 c1.5-7 7-10 13-10 s11.5 3 13 10" fill="#fff" opacity="0.92" />
        <rect x="5" y="6" width="38" height="36" rx="6" fill="none" stroke="#fff" strokeOpacity="0.2" />
      </>
    ),
    projects: (
      <>
        <defs>
          <linearGradient id={g('f1')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f5b83d" />
            <stop offset="1" stopColor="#e09b18" />
          </linearGradient>
          <linearGradient id={g('f2')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#ffc93f" />
          </linearGradient>
        </defs>
        <path d="M4 12 a3 3 0 0 1 3-3 h11 l4 4 h19 a3 3 0 0 1 3 3 v21 a3 3 0 0 1-3 3 H7 a3 3 0 0 1-3-3z" fill={u('f1')} />
        <rect x="9" y="15" width="30" height="10" rx="1.5" fill="#fff" opacity="0.9" />
        <path d="M4 19 a3 3 0 0 1 3-3 h34 a3 3 0 0 1 3 3 v18 a3 3 0 0 1-3 3 H7 a3 3 0 0 1-3-3z" fill={u('f2')} />
        <rect x="4" y="16" width="40" height="1.2" fill="#fff" opacity="0.6" />
      </>
    ),
    ai: (
      <>
        <defs>
          <linearGradient id={g('ai')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="0.5" stopColor="#6366f1" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
          <radialGradient id={g('aig')} cx="0.3" cy="0.2" r="0.9">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="5" y="5" width="38" height="38" rx="10" fill={u('ai')} />
        <rect x="5" y="5" width="38" height="38" rx="10" fill={u('aig')} />
        <path d="M24 11 C25.2 18.5 29.5 22.8 37 24 C29.5 25.2 25.2 29.5 24 37 C22.8 29.5 18.5 25.2 11 24 C18.5 22.8 22.8 18.5 24 11Z" fill="#fff" />
        <path d="M34.5 10.5 c.4 2.3 1.7 3.6 4 4 c-2.3.4-3.6 1.7-4 4 c-.4-2.3-1.7-3.6-4-4 c2.3-.4 3.6-1.7 4-4z" fill="#fff" opacity="0.85" />
        <rect x="5.5" y="5.5" width="37" height="37" rx="9.5" fill="none" stroke="#fff" strokeOpacity="0.25" />
      </>
    ),
    games: (
      <>
        <defs>
          <linearGradient id={g('gm')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f472b6" />
            <stop offset="0.55" stopColor="#a855f7" />
            <stop offset="1" stopColor="#6d28d9" />
          </linearGradient>
          <linearGradient id={g('gms')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M14 13 h20 c6.5 0 9.6 4.8 10.6 12.4 l.9 6.8 c.6 4.6-2.2 8-5.8 8-2.4 0-4-1.3-5.4-3.4 L32 33 H16 l-2.3 3.8 C12.3 38.9 10.7 40.2 8.3 40.2 4.7 40.2 1.9 36.8 2.5 32.2 l.9-6.8 C4.4 17.8 7.5 13 14 13z" fill={u('gm')} />
        <path d="M14 13 h20 c6.5 0 9.6 4.8 10.6 12.4 l.5 3.6 H2.9 l.5-3.6 C4.4 17.8 7.5 13 14 13z" fill={u('gms')} />
        <path d="M13 21.5 v7 M9.5 25 h7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="32.5" cy="22.5" r="2.1" fill="#fff" />
        <circle cx="37" cy="27" r="2.1" fill="#fff" opacity="0.85" />
        <circle cx="28" cy="27" r="2.1" fill="#fff" opacity="0.85" />
        <circle cx="32.5" cy="31.5" r="2.1" fill="#fff" opacity="0.7" />
      </>
    ),
    terminal: (
      <>
        <defs>
          <linearGradient id={g('t')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a3d46" />
            <stop offset="1" stopColor="#16171b" />
          </linearGradient>
        </defs>
        <rect x="4" y="7" width="40" height="34" rx="5" fill={u('t')} />
        <rect x="4.5" y="7.5" width="39" height="33" rx="4.5" fill="none" stroke="#fff" strokeOpacity="0.18" />
        <path d="M4 12 a5 5 0 0 1 5-5 h30 a5 5 0 0 1 5 5 v1 H4z" fill="#fff" opacity="0.08" />
        <path d="M12 21 l6 5 -6 5" fill="none" stroke="#7ee787" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="21" y="30" width="13" height="2.6" rx="1.3" fill="#e6edf3" />
      </>
    ),
    browser: (
      <>
        <defs>
          <linearGradient id={g('w')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3ee0c8" />
            <stop offset="0.55" stopColor="#1a9be8" />
            <stop offset="1" stopColor="#1b4fc4" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="19" fill={u('w')} />
        <g fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.8">
          <ellipse cx="24" cy="24" rx="8" ry="19" />
          <path d="M5 24 h38 M8 14.5 h32 M8 33.5 h32" />
        </g>
        <circle cx="24" cy="24" r="19" fill="none" stroke="#fff" strokeOpacity="0.25" />
      </>
    ),
    github: (
      <>
        <defs>
          <linearGradient id={g('gh')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3d444d" />
            <stop offset="1" stopColor="#161b22" />
          </linearGradient>
        </defs>
        <rect x="5" y="5" width="38" height="38" rx="9" fill={u('gh')} />
        <rect x="5.5" y="5.5" width="37" height="37" rx="8.5" fill="none" stroke="#fff" strokeOpacity="0.16" />
        <g transform="translate(12 12)" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </g>
      </>
    ),
    resume: (
      <>
        <defs>
          <linearGradient id={g('p')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e4e8ef" />
          </linearGradient>
        </defs>
        <path d="M10 4 h20 l10 10 v28 a2.5 2.5 0 0 1-2.5 2.5 h-27 A2.5 2.5 0 0 1 8 42 V6.5 A2.5 2.5 0 0 1 10 4z" fill={u('p')} />
        <path d="M30 4 v8 a2 2 0 0 0 2 2 h8z" fill="#c3cad6" />
        <rect x="13" y="18" width="10" height="2.4" rx="1.2" fill="#2266d6" />
        <rect x="13" y="23" width="21" height="1.8" rx="0.9" fill="#9aa4b4" />
        <rect x="13" y="27" width="18" height="1.8" rx="0.9" fill="#9aa4b4" />
        <rect x="13" y="31" width="21" height="1.8" rx="0.9" fill="#9aa4b4" />
        <rect x="4" y="34" width="20" height="9" rx="2" fill="#d4352c" />
        <text x="14" y="41" fontSize="6.6" fontWeight="700" fill="#fff" textAnchor="middle" fontFamily="Segoe UI, Inter, sans-serif">PDF</text>
      </>
    ),
    contact: (
      <>
        <defs>
          <linearGradient id={g('m')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4fb3ff" />
            <stop offset="1" stopColor="#0f5fd0" />
          </linearGradient>
        </defs>
        <rect x="4" y="10" width="40" height="28" rx="4" fill={u('m')} />
        <path d="M5 13 l19 13 19-13" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M5 36 l13-11 M43 36 l-13-11" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.6" />
      </>
    ),
    sysinfo: (
      <>
        <defs>
          <linearGradient id={g('ch')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#34d399" />
            <stop offset="1" stopColor="#0e7f73" />
          </linearGradient>
        </defs>
        <g stroke="#8a94a6" strokeWidth="2.4" strokeLinecap="round">
          <path d="M17 5v5M24 5v5M31 5v5M17 38v5M24 38v5M31 38v5M5 17h5M5 24h5M5 31h5M38 17h5M38 24h5M38 31h5" />
        </g>
        <rect x="9" y="9" width="30" height="30" rx="5" fill="#2a303b" />
        <rect x="15" y="15" width="18" height="18" rx="3" fill={u('ch')} />
        <path d="M20 24h8M24 20v8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      </>
    ),
    settings: (
      <>
        <defs>
          <linearGradient id={g('gr')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a7b4c8" />
            <stop offset="1" stopColor="#5b6679" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="14" fill="none" stroke={u('gr')} strokeWidth="9" strokeDasharray="5.5 5.5" />
        <circle cx="24" cy="24" r="13" fill={u('gr')} />
        <circle cx="24" cy="24" r="5.5" fill="#1c2330" />
        <circle cx="24" cy="24" r="13" fill="none" stroke="#fff" strokeOpacity="0.25" />
      </>
    ),
  };

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      {icons[id]}
    </svg>
  );
}

/** The OS mark — four rounded tiles. Used for Start, boot and branding. */
export function OSLogo({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  const uid = useId().replace(/[:«»]/g, '');
  const fill = mono ? 'currentColor' : `url(#${uid}-l)`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {!mono && (
        <defs>
          <linearGradient id={`${uid}-l`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6cc4ff" />
            <stop offset="1" stopColor="#1f64d8" />
          </linearGradient>
        </defs>
      )}
      <rect x="2.5" y="2.5" width="12.5" height="12.5" rx="2.6" fill={fill} />
      <rect x="17" y="2.5" width="12.5" height="12.5" rx="2.6" fill={fill} opacity={mono ? 1 : 0.88} />
      <rect x="2.5" y="17" width="12.5" height="12.5" rx="2.6" fill={fill} opacity={mono ? 1 : 0.88} />
      <rect x="17" y="17" width="12.5" height="12.5" rx="2.6" fill={fill} opacity={mono ? 1 : 0.75} />
    </svg>
  );
}
