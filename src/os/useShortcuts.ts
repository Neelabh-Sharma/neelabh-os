import { useEffect } from 'react';
import { useOS } from '../store/os';
import { play } from '../lib/sound';

/** Windows ids most-recently-used first (by z-order), excluding windows that are closing. */
export function mruWindows() {
  const s = useOS.getState();
  return Object.values(s.windows)
    .filter((w) => !!w && w.status === 'open')
    .sort((a, b) => b!.z - a!.z)
    .map((w) => w!.id);
}

/**
 * Global keyboard shortcuts.
 *  Ctrl/⌘+K            search
 *  Ctrl+Shift+T / G / A Terminal, Game Center, AI Studio (Ctrl+Alt+… works where the browser keeps a combo)
 *  Esc                  close the active menu / flyout
 *  Alt+Tab / Alt+`      window switcher (browsers usually keep Alt+Tab for the OS)
 *  Win / ⌘ (alone)      Start menu
 */
export function useShortcuts() {
  useEffect(() => {
    let metaAlone = false;

    const onKeyDown = (e: KeyboardEvent) => {
      const s = useOS.getState();
      if (s.phase !== 'desktop') return;
      if (e.key !== 'Meta' && e.key !== 'OS') metaAlone = false;

      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && key === 'k') {
        e.preventDefault();
        s.togglePanel('search');
        return;
      }
      // App launchers: Ctrl+Shift+<key>, with Ctrl+Alt+<key> as a fallback for keys the browser keeps.
      const launcher = { t: 'terminal', g: 'games', a: 'ai' } as const;
      if (e.ctrlKey && (e.shiftKey || e.altKey) && key in launcher) {
        e.preventDefault();
        play('open');
        s.openApp(launcher[key as keyof typeof launcher]);
        return;
      }
      if (e.key === 'Meta' || e.key === 'OS') {
        metaAlone = true;
        return;
      }
      if (e.altKey && (e.key === 'Tab' || e.code === 'Backquote')) {
        const ids = mruWindows();
        if (!ids.length) return;
        e.preventDefault();
        const dir = e.shiftKey ? -1 : 1;
        if (!s.switcher.open) s.setSwitcher({ open: true, index: ids.length > 1 ? (dir === 1 ? 1 : ids.length - 1) : 0 });
        else s.setSwitcher({ index: (s.switcher.index + dir + ids.length) % ids.length });
        return;
      }
      if (e.key === 'Escape') {
        if (s.switcher.open) s.setSwitcher({ open: false });
        else if (s.context) s.closeContext();
        else if (s.panel) s.setPanel(null);
        return;
      }
      if (e.key === 'F5' && !(e.target as HTMLElement).closest('input, textarea')) {
        // A "refresh" that keeps the desktop session instead of reloading the page.
        e.preventDefault();
        s.selectIcons([]);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const s = useOS.getState();
      if ((e.key === 'Meta' || e.key === 'OS') && metaAlone && s.phase === 'desktop') {
        metaAlone = false;
        s.togglePanel('start');
        return;
      }
      if (e.key === 'Alt' && s.switcher.open) {
        const ids = mruWindows();
        const target = ids[s.switcher.index];
        s.setSwitcher({ open: false, index: 0 });
        if (target) s.focus(target);
      }
    };

    const onBlur = () => {
      metaAlone = false;
      const s = useOS.getState();
      if (s.switcher.open) s.setSwitcher({ open: false, index: 0 });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
}
