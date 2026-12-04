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
| Neelabh AI Studio | Streaming chat with hosted LLMs (Groq, Gemini, any OpenAI-compatible API) through a secure backend: sessions, search, rename, Markdown + highlighted code, copy, regenerate, stop, clear, model picker, temperature, light/dark chat theme, labelled demo mode |
| Game Center | Dashboard with original cover art and local records; Snake, 2048 (swipe + undo), Tic-Tac-Toe (2-player or CPU easy/medium/unbeatable hard), Memory (3 difficulties, timer, moves) |
| This PC | Explorer-style overview: intro, specializations as drives, Education / Experience / Interests folders, working back/forward/up history, contact pane, resume button |
| About Me | Summary, filterable skills, career timeline, engineering philosophy & interests |
| Projects | 6 case studies (overview, problem, motivation, architecture diagrams, features, implementation, contribution, challenges/solutions, results), 6 category filters, search, grid/list |
| Terminal | 20+ commands (`help`, `neofetch`, `projects 2`, `open github`, `theme light`, `cat about.txt`…), syntax highlighting, history (↑/↓), Tab completion, Ctrl+L / Ctrl+C, typo suggestions |
| Browser | Start page with web search, quick links (Portfolio, GitHub, LinkedIn, Email), opens sites in a real tab |
| GitHub | Live REST API for `Neelabh-Sharma`: profile, stat tiles, languages, repos (search/sort/filter); real contribution calendar when the backend has `GITHUB_TOKEN`, otherwise a labelled public-events heatmap; caching, skeletons, rate-limit errors |
| Resume | PDF preview / download / print when the PDF is shipped; otherwise a clearly labelled, printable web summary |
| Contact | Validated form, sending/success/error states; never claims to send without a configured service |
| System Info | Live device info, FPS graph, uptime, page-load timing, shortcuts |
| Settings | Wallpaper, light/dark, accent color, sound |

**Mobile (< 640px)** — not a shrunken desktop: home launcher with profile card, full-screen app sheets with back/close, bottom navigation (Home, Search, Projects, Terminal, Apps switcher), touch-friendly terminal command chips.
**Tablet** — full desktop with windows sized to the viewport and tap-to-open icons.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · marked + highlight.js + DOMPurify (AI Studio) · Node.js + Express backend · Lucide icons (via `react-icons/lu`) + custom SVG app icons · a zustand-compatible store (`src/store/create.ts`, same `create()` API — swap the import for `zustand` if you prefer).

Animations are CSS (keyframes + transitions), which keeps the bundle small and respects `prefers-reduced-motion`. The site works without a backend; the backend adds live AI and the contribution calendar.

## Setup

```bash
npm install
cp .env.example .env      # add GROQ_API_KEY and/or GEMINI_API_KEY for live AI
npm run dev:full          # API on :8787 + Vite on :5173 (Vite proxies /api)
npm run build             # type-check + production build → dist/
npm start                 # Express serves dist/ and /api together on :8787
```

Frontend only: `npm run dev` (AI Studio runs in demo mode).

## AI architecture

```
AI Studio (React)  ──GET /api/ai/config──▶  enabled providers & models (no secrets)
                   ──POST /api/ai/chat──▶   validate · rate-limit · add system prompt
                   ◀── Server-Sent Events ── provider adapter ──▶ Groq / Gemini / OpenAI-compatible
```

- `server/ai/core.mjs` — system prompt, provider config from env, validation, streaming parser, rate limiter.
- `server/ai/node.mjs` — `(req, res)` handlers used by **Express** (`server/index.mjs`) and **Vercel** (`api/`).
- `server/ai/web.mjs` — `Request → Response` handlers used by **Netlify Functions** (`netlify/functions/`).
- Keys live only in server env vars. The browser never sees them. Model output is sanitised with DOMPurify.
- With no provider key, AI Studio shows **Demo mode**: messages get a notice instead of an answer, and the sidebar examples are labelled as pre-written.

## Environment variables

Full list with comments in `.env.example`.

| Variable | Where | Purpose |
|---|---|---|
| `GROQ_API_KEY` / `GROQ_MODELS` | server | Enables Groq. Default models: `llama-3.3-70b-versatile`, `openai/gpt-oss-120b`, `llama-3.1-8b-instant` |
| `GEMINI_API_KEY` / `GEMINI_MODELS` | server | Enables Gemini (OpenAI-compatible endpoint). Default `gemini-3.8-flash` |
| `OPENAI_API_KEY` + `OPENAI_MODELS` (+ `OPENAI_BASE_URL`, `OPENAI_LABEL`) | server | Any OpenAI-compatible API |
| `AI_DEFAULT_PROVIDER`, `AI_DEFAULT_MODEL`, `AI_RATE_LIMIT` | server | Defaults and per-IP requests/minute (default 20) |
| `GITHUB_TOKEN`, `GITHUB_USERNAME` | server | Real contribution calendar (public data, no scopes) |
| `ALLOWED_ORIGINS`, `PORT` | server | CORS for a separate backend; Express port |
| `VITE_API_BASE_URL` | build | Backend URL (default `/api`); `off` = static-only build |
| `VITE_CONTACT_EMAIL`, `VITE_CONTACT_ENDPOINT` | build | Contact app |
| `VITE_RESUME_PATH`, `VITE_GITHUB_USERNAME` | build | Resume PDF path; GitHub account (`Neelabh-Sharma`) |

Model IDs change over time. Check your provider's model list and override `*_MODELS` if a default is retired.

## Content you should add / review

1. **Resume PDF** → `public/resume/Neelabh_Sharma_Resume.pdf`, then rebuild.
2. **Contact email + form endpoint** → set the two env vars in Netlify/Vercel.
3. **Exact repo / demo links** → `src/data/projects.ts` (`repo`, `demo`). Until set, project buttons search the GitHub profile.
5. **Case-study narrative** — problem, motivation, contribution and challenge/solution text in `src/data/projects.ts` was written from the stack and features you provided. Check it matches what you actually did, and remove the "Manuscript under review" status if that's not accurate.
4. **Philosophy & interests** text in `src/data/profile.ts` was written from the brief — edit to your own voice.

All portfolio content lives in `src/data/`.

## Deploy

**Vercel:** import the repo → add env vars (e.g. `GROQ_API_KEY`) → deploy. `api/` becomes the serverless backend automatically.
**Netlify:** import the repo → add env vars → deploy. `netlify/functions/` serve `/api/*` with streaming.
**Render / Railway / any Node host:** build `npm install && npm run build`, start `npm start`.
**Static host only:** build with `VITE_API_BASE_URL=off` and upload `dist/` (AI Studio stays in demo mode), or point `VITE_API_BASE_URL` at a backend deployed elsewhere and set `ALLOWED_ORIGINS` there.

## Keyboard shortcuts

| Action | Keys |
|---|---|
| Search | Ctrl/⌘ + K |
| Terminal | Ctrl + Shift + T (or Ctrl + Alt + T) |
| Game Center | Ctrl + Shift + G (or Ctrl + Alt + G) |
| AI Studio | Ctrl + Shift + A (or Ctrl + Alt + A) |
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
