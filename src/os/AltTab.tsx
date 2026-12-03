import { useOS } from '../store/os';
import { APP_META } from '../apps/meta';
import { AppIcon } from './AppIcon';
import { mruWindows } from './useShortcuts';
import { cn } from '../lib/utils';

export function AltTab() {
  const sw = useOS((s) => s.switcher);
  useOS((s) => s.zTop);
  if (!sw.open) return null;
  const ids = mruWindows();
  return (
    <div className="fixed inset-0 z-[9950] grid place-items-center pointer-events-none" style={{ animation: 'fade 0.1s' }}>
      <div className="acrylic-strong rounded-xl p-3 flex gap-2 flex-wrap justify-center max-w-[90vw]" style={{ boxShadow: 'var(--shadow-flyout)' }} role="listbox" aria-label="Switch windows">
        {ids.map((id, i) => (
          <div key={id} role="option" aria-selected={i === sw.index} className={cn('w-36 h-32 rounded-lg flex flex-col items-center justify-center gap-3 border-2', i === sw.index ? 'border-accent bg-subtle-2' : 'border-transparent')}>
            <AppIcon id={id} size={44} />
            <span className="text-[12.5px] truncate max-w-[120px]">{APP_META[id].title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
