import type { ReactNode } from 'react';
import { create } from './create';
import { APP_META, type AppId } from '../apps/meta';
import { storage } from '../lib/storage';

export const TASKBAR_H = 48;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Snap = 'left' | 'right' | null;

export interface WindowState extends Rect {
  id: AppId;
  z: number;
  minimized: boolean;
  maximized: boolean;
  snap: Snap;
  status: 'open' | 'closing';
  params: Record<string, string>;
  /** Increments whenever params are pushed so apps can react even to identical params. */
  nonce: number;
}

export interface MenuItem {
  label?: string;
  icon?: ReactNode;
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
  /** Shows a check mark (radio-style options such as icon size). */
  checked?: boolean;
  /** Non-interactive group heading. */
  heading?: boolean;
  onSelect?: () => void;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  app?: AppId;
  params?: Record<string, string>;
  time: number;
  read: boolean;
}

export type Panel = 'start' | 'search' | 'notifications' | 'quick' | null;
export type Phase = 'boot' | 'desktop' | 'locked';
export type IconSize = 'small' | 'medium' | 'large';

export const ACCENTS = {
  blue: { label: 'Blue', dark: '#4cc2ff', light: '#005fb8' },
  teal: { label: 'Teal', dark: '#3fd6c6', light: '#007a70' },
  violet: { label: 'Violet', dark: '#b4a0ff', light: '#5b45c9' },
  rose: { label: 'Rose', dark: '#ff8fa8', light: '#b4234a' },
  amber: { label: 'Amber', dark: '#ffc26b', light: '#9a5b00' },
  emerald: { label: 'Emerald', dark: '#4ade9b', light: '#0b7a4b' },
} as const;
export type AccentId = keyof typeof ACCENTS;

export const WALLPAPERS = [
  { id: 'midnight', label: 'Midnight', theme: 'dark' },
  { id: 'aurora', label: 'Aurora', theme: 'dark' },
  { id: 'bloom', label: 'Bloom', theme: 'dark' },
  { id: 'tide', label: 'Tide', theme: 'dark' },
  { id: 'dusk', label: 'Dusk', theme: 'dark' },
  { id: 'daylight', label: 'Daylight', theme: 'light' },
  { id: 'sand', label: 'Sand', theme: 'light' },
] as const;
export type WallpaperId = (typeof WALLPAPERS)[number]['id'];

interface OSState {
  phase: Phase;
  bootedAt: number;
  windows: Partial<Record<AppId, WindowState>>;
  /** Launch order — drives taskbar order for unpinned apps and Alt+Tab. */
  order: AppId[];
  zTop: number;
  focused: AppId | null;
  panel: Panel;
  context: { x: number; y: number; items: MenuItem[] } | null;
  snapPreview: Snap | 'max' | null;
  theme: 'dark' | 'light';
  accent: AccentId;
  wallpaper: WallpaperId;
  sound: boolean;
  volume: number;
  notices: Notice[];
  toasts: string[];
  selectedIcons: AppId[];
  switcher: { open: boolean; index: number };
  iconSize: IconSize;
  /** Do not disturb: notifications go to the center without a toast. */
  dnd: boolean;
  /** Text to pre-fill when a panel opens (e.g. typing in Start opens Search). */
  panelSeed: string;

  setPhase: (p: Phase) => void;
  openApp: (id: AppId, params?: Record<string, string>) => void;
  closeApp: (id: AppId) => void;
  focus: (id: AppId) => void;
  minimize: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  setRect: (id: AppId, r: Partial<Rect> & { maximized?: boolean; snap?: Snap }) => void;
  taskbarActivate: (id: AppId) => void;
  showDesktop: () => void;
  setPanel: (p: Panel, seed?: string) => void;
  setIconSize: (s: IconSize) => void;
  setDnd: (on: boolean) => void;
  togglePanel: (p: Exclude<Panel, null>) => void;
  openContext: (x: number, y: number, items: MenuItem[]) => void;
  closeContext: () => void;
  setSnapPreview: (s: OSState['snapPreview']) => void;
  setTheme: (t: 'dark' | 'light') => void;
  setAccent: (a: AccentId) => void;
  setWallpaper: (w: WallpaperId) => void;
  cycleWallpaper: () => void;
  setSound: (on: boolean) => void;
  setVolume: (v: number) => void;
  notify: (n: Omit<Notice, 'id' | 'time' | 'read'>) => void;
  dismissToast: (id: string) => void;
  markAllRead: () => void;
  clearNotices: () => void;
  removeNotice: (id: string) => void;
  selectIcons: (ids: AppId[]) => void;
  setSwitcher: (s: Partial<OSState['switcher']>) => void;
}

export function desktopSize() {
  if (typeof window === 'undefined') return { w: 1280, h: 800 - TASKBAR_H };
  return { w: window.innerWidth, h: window.innerHeight - TASKBAR_H };
}

/** Default geometry for a new window: centred, cascaded, and clamped to the viewport. */
function initialRect(id: AppId, openCount: number): Rect {
  const { w: vw, h: vh } = desktopSize();
  const meta = APP_META[id];
  const w = Math.min(meta.size[0], vw - 24);
  const h = Math.min(meta.size[1], vh - 24);
  const offset = (openCount % 6) * 28;
  const x = Math.max(12, Math.round((vw - w) / 2) - 70 + offset);
  const y = Math.max(8, Math.round((vh - h) / 2) - 30 + offset);
  return { x: Math.min(x, vw - w - 8), y: Math.min(y, vh - h - 8), w, h };
}

const saved = storage.get<{ theme?: 'dark' | 'light'; accent?: AccentId; wallpaper?: WallpaperId; sound?: boolean; volume?: number; iconSize?: IconSize; dnd?: boolean }>('neelabh-os:prefs', {});

let noticeSeq = 0;
const closeTimers = new Map<AppId, number>();

export const useOS = create<OSState>((set, get) => {
  const persist = () => {
    const { theme, accent, wallpaper, sound, volume, iconSize, dnd } = get();
    storage.set('neelabh-os:prefs', { theme, accent, wallpaper, sound, volume, iconSize, dnd });
  };

  const topVisible = (exclude?: AppId): AppId | null => {
    const ws = Object.values(get().windows).filter((w): w is WindowState => !!w && !w.minimized && w.status === 'open' && w.id !== exclude);
    ws.sort((a, b) => b.z - a.z);
    return ws[0]?.id ?? null;
  };

  return {
    phase: 'boot',
    bootedAt: Date.now(),
    windows: {},
    order: [],
    zTop: 10,
    focused: null,
    panel: null,
    context: null,
    snapPreview: null,
    theme: saved.theme ?? 'dark',
    accent: saved.accent && saved.accent in ACCENTS ? saved.accent : 'blue',
    wallpaper: saved.wallpaper && WALLPAPERS.some((w) => w.id === saved.wallpaper) ? saved.wallpaper : 'midnight',
    sound: saved.sound ?? false,
    volume: saved.volume ?? 0.5,
    notices: [],
    toasts: [],
    selectedIcons: [],
    switcher: { open: false, index: 0 },
    iconSize: saved.iconSize ?? 'medium',
    dnd: saved.dnd ?? false,
    panelSeed: '',

    setPhase: (phase) => set({ phase, panel: null, context: null, ...(phase === 'boot' ? { bootedAt: Date.now() } : {}) }),

    openApp: (id, params) => {
      const s = get();
      const existing = s.windows[id];
      const z = s.zTop + 1;
      const t = closeTimers.get(id);
      if (t) {
        clearTimeout(t);
        closeTimers.delete(id);
      }
      if (existing) {
        set({
          windows: {
            ...s.windows,
            [id]: {
              ...existing,
              status: 'open',
              minimized: false,
              z,
              params: params ?? existing.params,
              nonce: params ? existing.nonce + 1 : existing.nonce,
            },
          },
          zTop: z,
          focused: id,
          panel: null,
          context: null,
        });
        return;
      }
      const openCount = Object.keys(s.windows).length;
      const win: WindowState = {
        id,
        ...initialRect(id, openCount),
        z,
        minimized: false,
        maximized: false,
        snap: null,
        status: 'open',
        params: params ?? {},
        nonce: 0,
      };
      set({ windows: { ...s.windows, [id]: win }, order: [...s.order.filter((o) => o !== id), id], zTop: z, focused: id, panel: null, context: null });
    },

    closeApp: (id) => {
      const s = get();
      const w = s.windows[id];
      if (!w) return;
      set({ windows: { ...s.windows, [id]: { ...w, status: 'closing' } }, focused: s.focused === id ? topVisible(id) : s.focused });
      const timer = window.setTimeout(() => {
        closeTimers.delete(id);
        const cur = get();
        if (cur.windows[id]?.status !== 'closing') return;
        const next = { ...cur.windows };
        delete next[id];
        set({ windows: next, order: cur.order.filter((o) => o !== id) });
      }, 170);
      closeTimers.set(id, timer);
    },

    focus: (id) => {
      const s = get();
      const w = s.windows[id];
      if (!w) return;
      if (s.focused === id && w.z === s.zTop && !w.minimized) return;
      const z = s.zTop + 1;
      set({ windows: { ...s.windows, [id]: { ...w, z, minimized: false } }, zTop: z, focused: id });
    },

    minimize: (id) => {
      const s = get();
      const w = s.windows[id];
      if (!w) return;
      set({ windows: { ...s.windows, [id]: { ...w, minimized: true } }, focused: s.focused === id ? topVisible(id) : s.focused });
    },

    toggleMaximize: (id) => {
      const s = get();
      const w = s.windows[id];
      if (!w) return;
      const maximized = !(w.maximized || w.snap);
      set({ windows: { ...s.windows, [id]: { ...w, maximized, snap: null } } });
      get().focus(id);
    },

    setRect: (id, r) => {
      const s = get();
      const w = s.windows[id];
      if (!w) return;
      set({ windows: { ...s.windows, [id]: { ...w, ...r } } });
    },

    taskbarActivate: (id) => {
      const s = get();
      const w = s.windows[id];
      if (!w || w.status === 'closing') return s.openApp(id);
      if (w.minimized) return s.focus(id);
      if (s.focused === id) return s.minimize(id);
      s.focus(id);
    },

    showDesktop: () => {
      const s = get();
      const open = Object.values(s.windows).filter((w): w is WindowState => !!w && w.status === 'open');
      const anyVisible = open.some((w) => !w.minimized);
      const next = { ...s.windows };
      open.forEach((w) => (next[w.id] = { ...w, minimized: anyVisible }));
      set({ windows: next, focused: anyVisible ? null : topVisible(), panel: null });
      if (!anyVisible) set({ focused: topVisible() });
    },

    setPanel: (panel, seed = '') => set({ panel, context: null, panelSeed: seed }),
    togglePanel: (p) => set({ panel: get().panel === p ? null : p, context: null, panelSeed: '' }),
    setIconSize: (iconSize) => {
      set({ iconSize });
      persist();
    },
    setDnd: (dnd) => {
      set({ dnd });
      persist();
    },
    openContext: (x, y, items) => set({ context: { x, y, items }, panel: null }),
    closeContext: () => set({ context: null }),
    setSnapPreview: (snapPreview) => {
      if (get().snapPreview !== snapPreview) set({ snapPreview });
    },

    setTheme: (theme) => {
      set({ theme });
      persist();
    },
    setAccent: (accent) => {
      set({ accent });
      persist();
    },
    setWallpaper: (wallpaper) => {
      set({ wallpaper });
      persist();
    },
    cycleWallpaper: () => {
      const i = WALLPAPERS.findIndex((w) => w.id === get().wallpaper);
      const next = WALLPAPERS[(i + 1) % WALLPAPERS.length];
      set({ wallpaper: next.id, theme: next.theme });
      persist();
    },
    setSound: (sound) => {
      set({ sound });
      persist();
    },
    setVolume: (volume) => {
      set({ volume });
      persist();
    },

    notify: (n) => {
      const id = `n${++noticeSeq}`;
      const notice: Notice = { ...n, id, time: Date.now(), read: false };
      if (get().dnd) {
        set({ notices: [notice, ...get().notices].slice(0, 30) });
        return;
      }
      set({ notices: [notice, ...get().notices].slice(0, 30), toasts: [...get().toasts, id] });
      window.setTimeout(() => get().dismissToast(id), 6500);
    },
    dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t !== id) }),
    markAllRead: () => set({ notices: get().notices.map((n) => ({ ...n, read: true })) }),
    clearNotices: () => set({ notices: [], toasts: [] }),
    removeNotice: (id) => set({ notices: get().notices.filter((n) => n.id !== id), toasts: get().toasts.filter((t) => t !== id) }),
    selectIcons: (selectedIcons) => {
      const cur = get().selectedIcons;
      if (cur.length === selectedIcons.length && cur.every((c, i) => c === selectedIcons[i])) return;
      set({ selectedIcons });
    },
    setSwitcher: (sw) => set({ switcher: { ...get().switcher, ...sw } }),
  };
});

/** Open windows in launch order (excluding windows mid-close). */
export const selectOpenIds = (s: OSState) => s.order.filter((id) => s.windows[id] && s.windows[id]!.status === 'open');
