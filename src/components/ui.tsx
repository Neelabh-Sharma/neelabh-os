import { useState, type ButtonHTMLAttributes, type ReactNode, type AnchorHTMLAttributes } from 'react';
import { LuCheck, LuCopy, LuArrowUpRight, LuCircleAlert, LuRefreshCw } from 'react-icons/lu';
import { cn, copyText } from '../lib/utils';
import { AppIcon } from '../os/AppIcon';
import type { AppId } from '../apps/meta';

type Variant = 'default' | 'accent' | 'ghost';

export function Button({ variant = 'default', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button type="button" className={cn('btn', variant === 'accent' && 'btn-accent', variant === 'ghost' && 'btn-ghost', className)} {...rest}>
      {children}
    </button>
  );
}

/** External link that always opens in a new browser tab. */
export function ExtLink({ href, children, className, icon = true, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { icon?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn('inline-flex items-center gap-1.5', className)} {...rest}>
      {children}
      {icon && <LuArrowUpRight className="shrink-0 opacity-70" size={14} />}
    </a>
  );
}

export function LinkButton({ href, children, variant = 'default', className, external = true }: { href: string; children: ReactNode; variant?: Variant; className?: string; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn('btn', variant === 'accent' && 'btn-accent', variant === 'ghost' && 'btn-ghost', className)}
    >
      {children}
    </a>
  );
}

export function CopyButton({ text, label = 'Copy', className }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  return (
    <button
      type="button"
      className={cn('btn btn-ghost h-8 px-2', className)}
      aria-label={`${label}: ${text}`}
      title={state === 'ok' ? 'Copied' : state === 'fail' ? 'Copy failed' : label}
      onClick={async () => {
        const ok = await copyText(text);
        setState(ok ? 'ok' : 'fail');
        window.setTimeout(() => setState('idle'), 1600);
      }}
    >
      {state === 'ok' ? <LuCheck className="text-ok" size={15} /> : <LuCopy size={15} />}
    </button>
  );
}

export function Tag({ children, className, color }: { children: ReactNode; className?: string; color?: string }) {
  return (
    <span className={cn('chip', className)} style={color ? { color, borderColor: `color-mix(in srgb, ${color} 35%, transparent)`, background: `color-mix(in srgb, ${color} 12%, transparent)` } : undefined}>
      {children}
    </span>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; icon?: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex p-[3px] gap-[3px] rounded-md bg-subtle border border-line overflow-x-auto max-w-full">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-7 px-3 rounded-[4px] text-[12.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors',
            value === o.value ? 'bg-card-2 text-fg shadow-[0_1px_2px_rgb(0_0_0/0.18)] border border-line' : 'text-fg-2 hover:text-fg border border-transparent',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="toggle" onClick={() => onChange(!checked)} />;
}

export function Spinner({ className }: { className?: string }) {
  return <div className={cn('spinner', className)} role="status" aria-label="Loading" />;
}

/** Window-content loading state: the app's own icon breathing over an indeterminate bar. */
export function AppLoading({ id }: { id?: AppId }) {
  return (
    <div className="h-full grid place-items-center" role="status" aria-label="Loading">
      <div className="flex flex-col items-center gap-4 w-40">
        {id ? <AppIcon id={id} size={44} className="app-loading-icon" /> : <Spinner />}
        <div className="progress-indeterminate w-full" />
      </div>
    </div>
  );
}

export function ErrorState({ title, body, onRetry, children }: { title: string; body?: string; onRetry?: () => void; children?: ReactNode }) {
  return (
    <div className="h-full grid place-items-center p-8">
      <div className="max-w-sm text-center flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full grid place-items-center bg-subtle text-warn">
          <LuCircleAlert size={24} />
        </div>
        <div className="text-[15px] font-semibold">{title}</div>
        {body && <p className="text-fg-2 text-[13px]">{body}</p>}
        <div className="flex flex-wrap gap-2 justify-center">
          {onRetry && (
            <Button onClick={onRetry}>
              <LuRefreshCw size={14} /> Try again
            </Button>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-2.5">
      <h3 className="text-[13px] font-semibold text-fg tracking-wide">{children}</h3>
      {aside}
    </div>
  );
}

export function Avatar({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cn('rounded-full grid place-items-center font-semibold text-white shrink-0 select-none', className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: 'linear-gradient(135deg, #5aa9ff 0%, #3b5bdb 55%, #7048e8 100%)',
        boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.25), 0 6px 18px rgb(40 80 200 / 0.35)',
        fontFamily: 'var(--font-display)',
        letterSpacing: '0.02em',
      }}
      aria-hidden="true"
    >
      NS
    </div>
  );
}
