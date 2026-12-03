import { LuX } from 'react-icons/lu';
import { useOS } from '../store/os';
import { AppIcon } from './AppIcon';

export function Toasts() {
  const toasts = useOS((s) => s.toasts);
  const notices = useOS((s) => s.notices);
  const panel = useOS((s) => s.panel);
  const { dismissToast, openApp } = useOS.getState();
  if (panel === 'notifications') return null;
  const items = toasts.map((id) => notices.find((n) => n.id === id)).filter((n): n is NonNullable<typeof n> => !!n);
  if (!items.length) return null;

  return (
    <div className="absolute right-3 bottom-[60px] z-[9400] flex flex-col gap-2 w-[min(364px,calc(100vw-24px))]" aria-live="polite">
      {items.map((n) => (
        <div key={n.id} className="acrylic-strong rounded-lg flyout-right relative" style={{ boxShadow: 'var(--shadow-flyout)' }} role="status">
          <button
            type="button"
            className="w-full text-left p-4 pr-10 flex gap-3"
            onClick={() => {
              dismissToast(n.id);
              if (n.app) openApp(n.app, n.params);
            }}
          >
            {n.app && <AppIcon id={n.app} size={22} />}
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold">{n.title}</span>
              <span className="block text-[12.5px] text-fg-2 mt-0.5">{n.body}</span>
            </span>
          </button>
          <button type="button" aria-label="Dismiss" className="absolute top-2.5 right-2.5 w-7 h-7 grid place-items-center rounded-md text-fg-2 hover:bg-subtle-2" onClick={() => dismissToast(n.id)}>
            <LuX size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
