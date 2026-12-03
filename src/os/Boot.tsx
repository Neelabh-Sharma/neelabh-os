import { useEffect } from 'react';
import { useOS } from '../store/os';
import { OSLogo } from './AppIcon';
import { storage } from '../lib/storage';
import { play } from '../lib/sound';

/** Boot splash. Shorter on repeat visits in the same session; click or any key skips it. */
export function Boot() {
  useEffect(() => {
    const seen = storage.session.get<boolean>('neelabh-os:booted');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ms = reduce ? 400 : seen ? 900 : 2100;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      storage.session.set('neelabh-os:booted', true);
      useOS.getState().setPhase('desktop');
      play('startup');
    };
    const t = window.setTimeout(finish, ms);
    window.addEventListener('keydown', finish);
    window.addEventListener('pointerdown', finish);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', finish);
      window.removeEventListener('pointerdown', finish);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center text-white" style={{ animation: 'fade 0.3s' }} role="status" aria-label="Starting up">
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <OSLogo size={88} />
        <div className="text-center">
          <div className="text-[22px] font-semibold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
            Neelabh Sharma
          </div>
          <div className="text-[13px] text-white/55 mt-1">Full Stack · AI/ML · Systems Engineering</div>
        </div>
      </div>
      <div className="pb-[14vh] flex flex-col items-center gap-5">
        <div className="boot-ring">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="text-[11px] text-white/35">Click or press any key to skip</span>
      </div>
    </div>
  );
}
