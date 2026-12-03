import { useEffect, useRef } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { useOS } from '../store/os';
import { useClock } from '../hooks/useClock';
import { Wallpaper } from './Desktop';
import { Avatar } from '../components/ui';
import { profile } from '../data/profile';

export function LockScreen() {
  const now = useClock();
  const btn = useRef<HTMLButtonElement>(null);
  const unlock = () => useOS.getState().setPhase('desktop');

  useEffect(() => {
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') unlock();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] text-white" style={{ animation: 'fade 0.35s' }}>
      <Wallpaper blur />
      <div className="absolute inset-0 bg-black/25" />
      <div className="relative h-full flex flex-col items-center">
        <div className="mt-[10vh] text-center drop-shadow-[0_2px_12px_rgb(0_0_0/0.4)]">
          <div className="text-[clamp(64px,11vw,112px)] font-semibold leading-none tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
            {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '')}
          </div>
          <div className="text-[clamp(16px,2.2vw,22px)] mt-3 font-medium">{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        </div>
        <div className="mt-auto mb-[14vh] flex flex-col items-center gap-4">
          <Avatar size={96} />
          <div className="text-[20px] font-semibold">{profile.name}</div>
          <button ref={btn} type="button" onClick={unlock} className="h-9 px-5 rounded-md bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-md inline-flex items-center gap-2 text-[13px]">
            Sign in <LuArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
