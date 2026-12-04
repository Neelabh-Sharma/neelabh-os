import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { AppId } from './meta';

export interface AppProps {
  params: Record<string, string>;
  nonce: number;
  /** True when rendered inside the mobile shell. */
  mobile?: boolean;
}

/** Each application is code-split and only loaded when first opened. */
export const APP_COMPONENTS: Record<AppId, LazyExoticComponent<ComponentType<AppProps>>> = {
  thispc: lazy(() => import('./ThisPC')),
  about: lazy(() => import('./About')),
  projects: lazy(() => import('./Projects')),
  ai: lazy(() => import('./ai/AIStudio')),
  games: lazy(() => import('./games/GameCenter')),
  terminal: lazy(() => import('./Terminal')),
  browser: lazy(() => import('./Browser')),
  github: lazy(() => import('./GitHub')),
  resume: lazy(() => import('./Resume')),
  contact: lazy(() => import('./Contact')),
  sysinfo: lazy(() => import('./SystemInfo')),
  settings: lazy(() => import('./Settings')),
};
