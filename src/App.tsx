import { lazy, Suspense, useEffect, useRef } from 'react';
import { useOS, ACCENTS } from './store/os';
import { useFormFactor } from './hooks/useViewport';
import { Desktop } from './os/Desktop';
import { Boot } from './os/Boot';
import { LockScreen } from './os/LockScreen';

const MobileShell = lazy(() => import('./os/MobileShell'));

function useThemeSync() {
  const theme = useOS((s) => s.theme);
  const accent = useOS((s) => s.accent);
  useEffect(() => {
    const root = document.documentElement;
    // A dedicated attribute so host pages that set data-theme can't fight the OS theme.
    root.dataset.osTheme = theme;
    root.style.setProperty('--accent', ACCENTS[accent][theme]);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b1226' : '#e8eef8');
  }, [theme, accent]);
}

function useWelcome() {
  const phase = useOS((s) => s.phase);
  const welcomed = useRef(false);
  useEffect(() => {
    if (phase !== 'desktop' || welcomed.current) return;
    welcomed.current = true;
    const t = window.setTimeout(() => {
      useOS.getState().notify({
        title: 'Welcome to Neelabh’s desktop',
        body: 'Double-click an icon, press Ctrl+K to search, or open the Terminal and type “help”.',
        app: 'about',
      });
    }, 900);
    return () => clearTimeout(t);
  }, [phase]);
}

export default function App() {
  const phase = useOS((s) => s.phase);
  const form = useFormFactor();
  useThemeSync();
  useWelcome();

  return (
    <>
      {form === 'mobile' ? (
        <Suspense fallback={<div className="fixed inset-0 bg-[#05070d]" />}>
          <MobileShell />
        </Suspense>
      ) : (
        <Desktop />
      )}
      {phase === 'boot' && <Boot />}
      {phase === 'locked' && <LockScreen />}
    </>
  );
}
