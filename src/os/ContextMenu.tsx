import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as RKeyboardEvent } from 'react';
import { LuCheck } from 'react-icons/lu';
import { useOS } from '../store/os';
import { cn } from '../lib/utils';

export function ContextMenu() {
  const menu = useOS((s) => s.context);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    if (!menu || !ref.current) return setPos(null);
    const { width, height } = ref.current.getBoundingClientRect();
    const x = Math.min(menu.x, window.innerWidth - width - 6);
    const y = menu.y + height > window.innerHeight - 6 ? Math.max(6, menu.y - height) : menu.y;
    setPos({ x: Math.max(6, x), y });
    ref.current.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) useOS.getState().closeContext();
    };
    const onScroll = () => useOS.getState().closeContext();
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [menu]);

  if (!menu) return null;

  const onKeyDown = (e: RKeyboardEvent) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Escape') {
      useOS.getState().closeContext();
    }
  };

  return (
    <div
      ref={ref}
      role="menu"
      className="fixed z-[9900] min-w-[220px] max-w-[320px] acrylic-strong rounded-lg p-1 text-[13px]"
      style={{ left: pos?.x ?? menu.x, top: pos?.y ?? menu.y, visibility: pos ? 'visible' : 'hidden', boxShadow: 'var(--shadow-flyout)', animation: 'pop 0.14s cubic-bezier(0.1,0.9,0.2,1)' }}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      {menu.items.map((it, i) =>
        it.divider ? (
          <div key={i} className="h-px bg-line-strong my-1 mx-1" role="separator" />
        ) : it.heading ? (
          <div key={i} className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-fg-3">
            {it.label}
          </div>
        ) : (
          <button
            key={i}
            type="button"
            role={it.checked !== undefined ? 'menuitemradio' : 'menuitem'}
            aria-checked={it.checked}
            disabled={it.disabled}
            className={cn('w-full flex items-center gap-3 h-8 px-2.5 rounded-[5px] text-left outline-none', it.disabled ? 'text-fg-3 text-[12px] h-auto py-1.5 leading-snug' : 'hover:bg-subtle-2 focus:bg-subtle-2', it.danger && 'text-bad')}
            onClick={() => {
              useOS.getState().closeContext();
              it.onSelect?.();
            }}
          >
            {it.checked !== undefined ? (
              <span className="w-4 grid place-items-center text-accent">{it.checked ? <LuCheck size={15} /> : null}</span>
            ) : (
              it.icon !== undefined && <span className="w-4 grid place-items-center text-fg-2 [&>svg]:w-4 [&>svg]:h-4">{it.icon}</span>
            )}
            <span className="flex-1 truncate">{it.label}</span>
            {it.hint && <span className="text-[11.5px] text-fg-3">{it.hint}</span>}
          </button>
        ),
      )}
    </div>
  );
}
