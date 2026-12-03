# NeelabhOS — Interactive Developer Desktop

A Windows 11–inspired desktop that runs in the browser and *is* the portfolio of **Neelabh Sharma** — Full Stack Engineer | AI/ML Practitioner | Systems Engineering.

Recruiters and engineers explore real, working apps: a File-Explorer-style overview, a project explorer, a terminal, a live GitHub client, a resume viewer and a contact app — all inside draggable, resizable, snappable windows.

## Features

**Desktop shell**
- Boot splash (skippable, shorter on repeat visits), lock screen, original "bloom" wallpapers (5, dark + light)
- Desktop icons with click / Ctrl+click / marquee selection, double-click or Enter to open, right-click menus
- Desktop context menu: refresh, search, terminal, next wallpaper, theme toggle, personalize, system info

**Window manager** (custom, `src/os/Window.tsx`)
- Drag by title bar, resize from all 8 edges/corners, min-size per app
- Minimize to taskbar, maximize/restore (button or double-click title), close — all animated
- Aero-style snapping: drag to top edge = maximize, left/right edge = half screen, with preview
- Dragging a maximized window restores it under the cursor
- Focus + z-order management, windows clamped so a title bar always stays reachable (also on browser resize)
- App state survives minimize/restore; each app is lazy-loaded and wrapped in its own error boundary
- Drag/resize update the DOM directly and commit once on release (no re-render per pointer move)

**Taskbar, Start, Search, notifications**
- Centered taskbar: Start, Search, pinned apps (This PC, Projects, Terminal, Browser, GitHub), running-app indicators (focused = accent pill), right-click menus, show-desktop sliver
- System tray: real network status, real battery level where the browser exposes it, sound state, live clock/date
- Quick settings: dark mode, sound effects + volume, wallpaper, settings, system info
- Start menu: pinned apps, recommended projects, profile, power menu (Lock, Restart)
- Search (Ctrl+K): apps, projects, portfolio sections and every skill, keyboard navigable
- Notification center with calendar (month navigation); welcome toast
- Alt+Tab–style switcher, Win/⌘ key opens Start, Esc closes menus

**Apps**
| App | What it does |
|---|---|
| This PC | Explorer-style overview: intro, specializations as drives, Education / Experience / Interests folders, working back/forward/up history, contact pane, resume button |
| About Me | Summary, filterable skills, career timeline, engineering philosophy & interests |
| Projects | 5 projects, filters (AI/ML, Full Stack, Backend, Research), search, grid/list views, detail pane |
| Terminal | 20+ commands (`help`, `neofetch`, `projects 2`, `open github`, `theme light`, `cat about.txt`…), syntax highlighting, history (↑/↓), Tab completion, Ctrl+L / Ctrl+C, typo suggestions |
| Browser | Start page with web search, quick links (Portfolio, GitHub, LinkedIn, Email), opens sites in a real tab |
| GitHub | Live GitHub REST API: profile, stats, language breakdown, public-activity heatmap (events API, last 13 weeks), searchable/sortable repos; 30-min cache; rate-limit/offline errors handled |
| Resume | PDF preview / download / print when the PDF is shipped; otherwise a clearly labelled, printable web summary |
| Contact | Validated form, sending/success/error states; never claims to send without a configured service |
| System Info | Live device info, FPS graph, uptime, page-load timing, shortcuts |
| Settings | Wallpaper, light/dark, accent color, sound |

**Mobile (< 640px)** — not a shrunken desktop: home launcher with profile card, full-screen app sheets with back/close, bottom navigation (Home, Search, Projects, Terminal, Apps switcher), touch-friendly terminal command chips.
**Tablet** — full desktop with windows sized to the viewport and tap-to-open icons.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Lucide icons (via `react-icons/lu`) + custom SVG app icons · a zustand-compatible store (`src/store/create.ts`, same `create()` API — swap the import for `zustand` if you prefer).

Animations are CSS (keyframes + transitions), which keeps the bundle small and respects `prefers-reduced-motion`. No backend is required.

## Setup

```bash
npm install
cp .env.example .env      # optional, see below
npm run dev               # http://localhost:5173
npm run build             # type-check + production build → dist/
npm run preview
```

Alternative single-file build (esbuild + Tailwind compiler, no Vite): `npm run build:standalone` → `dist-standalone/`.

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `VITE_CONTACT_EMAIL` | *(empty)* | Public email shown in Contact, Browser, Terminal, web resume. Empty = no email links shown. |
| `VITE_CONTACT_ENDPOINT` | *(empty)* | URL receiving a JSON POST `{name,email,subject,message}` — e.g. a Formspree form `https://formspree.io/f/xxxx`. Empty = form offers "Open in email app" (if email is set) or points to LinkedIn. |
| `VITE_RESUME_PATH` | `resume/Neelabh_Sharma_Resume.pdf` | PDF path inside `public/`. Its existence is detected at build time. |
| `VITE_GITHUB_USERNAME` | `NeelabhSharma` | GitHub account shown in the GitHub app. |

## Content you should add / review

1. **Resume PDF** → `public/resume/Neelabh_Sharma_Resume.pdf`, then rebuild.
2. **Contact email + form endpoint** → set the two env vars in Netlify/Vercel.
3. **Exact repo / demo links** → `src/data/projects.ts` (`repo`, `demo`). Until set, project buttons link to a search of the GitHub profile.
4. **Philosophy & interests** text in `src/data/profile.ts` was written from the brief — edit to your own voice.

All portfolio content lives in `src/data/`.

## Deploy

**Netlify:** New site → import repo (build `npm run build`, publish `dist` — already in `netlify.toml`) → add env vars → deploy.
**Vercel:** Import repo (framework Vite, config in `vercel.json`) → add env vars → deploy.
**Any static host:** upload `dist/` (or `dist-standalone/`).

## Keyboard shortcuts

| Action | Keys |
|---|---|
| Search | Ctrl/⌘ + K |
| Terminal | Ctrl + Alt + T (Ctrl + Shift + T where the browser allows it) |
| Switch windows | Alt + \` (Alt + Tab where the browser allows it) |
| Start menu | Win / ⌘ |
| Close menu | Esc |

Browsers reserve Ctrl+Shift+T and Alt+Tab, so working alternatives are bound too.

## Structure

```
src/
  apps/        one file per app + meta.ts (titles, sizes) + registry.tsx (lazy loading)
  os/          Desktop, Window, Taskbar, StartMenu, SearchPanel, NotificationCenter,
               QuickSettings, ContextMenu, Toasts, AltTab, Boot, LockScreen, MobileShell, AppIcon
  store/       create.ts (zustand-compatible) + os.ts (window manager + shell state)
  data/        profile.ts, projects.ts — all portfolio content
  lib/ hooks/ components/   utilities, search index, sound, UI primitives
public/wallpapers/  original WebP wallpapers (~15–20 KB each) + thumbnails
```
