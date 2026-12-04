import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { LuMail, LuLinkedin, LuGithub, LuGlobe, LuSend, LuCircleCheck, LuCircleAlert, LuInfo, LuRotateCcw, LuArrowUpRight } from 'react-icons/lu';
import type { AppProps } from './registry';
import { config } from '../config';
import { profile } from '../data/profile';
import { Button, CopyButton, Spinner } from '../components/ui';
import { useOS } from '../store/os';
import { cn } from '../lib/utils';
import { play } from '../lib/sound';

interface Form {
  name: string;
  email: string;
  subject: string;
  message: string;
}
type Errors = Partial<Record<keyof Form, string>>;
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'mailto' } | { kind: 'error'; message: string };

const EMPTY: Form = { name: '', email: '', subject: '', message: '' };
const MAX_MESSAGE = 2000;

function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  else if (f.name.length > 80) e.name = 'Name is too long.';
  if (!f.email.trim()) e.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'That email address doesn’t look right.';
  if (f.subject.length > 120) e.subject = 'Keep the subject under 120 characters.';
  if (f.message.trim().length < 20) e.message = 'Please write at least 20 characters.';
  else if (f.message.length > MAX_MESSAGE) e.message = `Please keep it under ${MAX_MESSAGE} characters.`;
  return e;
}

function Field({ id, label, error, children, hint }: { id: string; label: string; error?: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[12.5px] font-medium">
          {label}
        </label>
        {hint}
      </div>
      {children}
      {error && (
        <span id={`${id}-err`} className="text-[12px] text-bad flex items-center gap-1.5" role="alert">
          <LuCircleAlert size={13} /> {error}
        </span>
      )}
    </div>
  );
}

export default function Contact(_: AppProps) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const gotcha = useRef<HTMLInputElement>(null);

  const errors = validate(form);
  const show = (k: keyof Form) => (submitted || touched[k] ? errors[k] : undefined);
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const blur = (k: keyof Form) => () => setTouched((t) => ({ ...t, [k]: true }));

  const endpoint = config.contactEndpoint;
  const email = config.contactEmail;
  const mode: 'endpoint' | 'mailto' | 'none' = endpoint ? 'endpoint' : email ? 'mailto' : 'none';

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) {
      play('error');
      const first = (['name', 'email', 'subject', 'message'] as const).find((k) => errors[k]);
      if (first) document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    if (mode === 'mailto') {
      const subject = form.subject.trim() || `Portfolio message from ${form.name.trim()}`;
      const body = `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`;
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus({ kind: 'mailto' });
      return;
    }
    if (mode !== 'endpoint') return;

    setStatus({ kind: 'sending' });
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), subject: form.subject.trim(), message: form.message.trim(), _gotcha: gotcha.current?.value ?? '' }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        let msg = `The message service responded with an error (${res.status}).`;
        try {
          const j = (await res.json()) as { error?: string; errors?: { message: string }[] };
          msg = j.errors?.map((x) => x.message).join(' ') || j.error || msg;
        } catch {
          /* non-JSON error body */
        }
        throw new Error(msg);
      }
      setStatus({ kind: 'sent' });
      play('notify');
      useOS.getState().notify({ title: 'Message sent', body: `Thanks, ${form.name.trim().split(' ')[0]} — your message was delivered.`, app: 'contact' });
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setStatus({ kind: 'error', message: aborted ? 'The request timed out. Check your connection and try again.' : err instanceof Error && err.message !== 'Failed to fetch' ? err.message : 'Couldn’t reach the message service. Check your connection and try again.' });
      play('error');
    } finally {
      clearTimeout(timer);
    }
  };

  const reset = () => {
    setForm(EMPTY);
    setTouched({});
    setSubmitted(false);
    setStatus({ kind: 'idle' });
  };

  const channels = [
    ...(email ? [{ icon: <LuMail size={18} />, label: 'Email', value: email, href: `mailto:${email}`, copy: email, color: '#0f6cbd' }] : []),
    { icon: <LuLinkedin size={18} />, label: 'LinkedIn', value: 'in/-neelabh-sharma', href: profile.links.linkedin, copy: profile.links.linkedin, color: '#0a66c2' },
    { icon: <LuGithub size={18} />, label: 'GitHub', value: 'Neelabh-Sharma', href: profile.links.github, copy: profile.links.github, color: '#6e7681' },
    { icon: <LuGlobe size={18} />, label: 'Portfolio', value: 'neelabhsharma20.netlify.app', href: profile.links.portfolio, copy: profile.links.portfolio, color: '#0e7490' },
  ];

  return (
    <div className="h-full @container">
    <div className="h-full flex flex-col @[700px]:flex-row overflow-auto @[700px]:overflow-hidden">
      <aside className="@[700px]:w-72 shrink-0 bg-pane/60 @[700px]:border-r border-b @[700px]:border-b-0 border-line p-5 @[700px]:scroll-area">
        <h2 className="text-[16px] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          Let’s talk
        </h2>
        <p className="text-[12.5px] text-fg-2 mt-1">Open to conversations about full-stack, AI/ML and systems engineering roles and collaborations.</p>
        <div className="grid gap-1.5 mt-4">
          {channels.map((c) => (
            <div key={c.label} className="flex items-center gap-1 group">
              <a href={c.href} target={c.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className="flex-1 min-w-0 flex items-center gap-3 p-2 rounded-md hover:bg-subtle-2">
                <span className="w-9 h-9 rounded-lg grid place-items-center text-white shrink-0" style={{ background: c.color }}>
                  {c.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium">{c.label}</span>
                  <span className="block text-[11.5px] text-fg-2 truncate">{c.value}</span>
                </span>
                <LuArrowUpRight size={13} className="ml-auto text-fg-3 shrink-0" />
              </a>
              <CopyButton text={c.copy} label={`Copy ${c.label}`} className="opacity-50 group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </aside>

      <main className="flex-1 min-w-0 @[700px]:scroll-area p-5 @[700px]:p-7">
        {status.kind === 'sent' ? (
          <div className="h-full grid place-items-center text-center" role="status">
            <div className="flex flex-col items-center gap-3 max-w-sm">
              <div className="w-14 h-14 rounded-full grid place-items-center bg-ok/15 text-ok">
                <LuCircleCheck size={30} />
              </div>
              <h2 className="text-[18px] font-semibold">Message sent</h2>
              <p className="text-[13px] text-fg-2">Thanks for reaching out — I’ll reply to {form.email.trim()} as soon as I can.</p>
              <Button onClick={reset}>
                <LuRotateCcw size={14} /> Write another message
              </Button>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="grid gap-4 max-w-[560px]" aria-describedby="contact-mode">
            <div>
              <h2 className="text-[16px] font-semibold">New message</h2>
              <p id="contact-mode" className="text-[12.5px] text-fg-2 mt-0.5">
                {mode === 'endpoint' && 'Your message is delivered straight to my inbox.'}
                {mode === 'mailto' && 'This opens your email app with the message ready to send.'}
                {mode === 'none' && 'Direct messaging isn’t set up on this site yet.'}
              </p>
            </div>

            {mode !== 'endpoint' && (
              <div className="card px-4 py-3 flex gap-3 text-[12.5px]" role="note">
                <LuInfo size={16} className="text-accent shrink-0 mt-0.5" />
                {mode === 'mailto' ? (
                  <span>No message service is connected, so nothing is sent from this page — your email app does the sending.</span>
                ) : (
                  <span>
                    No message service or email address is configured, so this form can’t send. Please reach out on{' '}
                    <a className="text-accent underline" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
                      LinkedIn
                    </a>
                    .
                  </span>
                )}
              </div>
            )}

            <div className="grid @[520px]:grid-cols-2 gap-4">
              <Field id="contact-name" label="Name" error={show('name')}>
                <input id="contact-name" className="field" value={form.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" aria-invalid={!!show('name')} aria-describedby={show('name') ? 'contact-name-err' : undefined} />
              </Field>
              <Field id="contact-email" label="Email" error={show('email')}>
                <input id="contact-email" type="email" className="field" value={form.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" inputMode="email" aria-invalid={!!show('email')} aria-describedby={show('email') ? 'contact-email-err' : undefined} />
              </Field>
            </div>
            <Field id="contact-subject" label="Subject (optional)" error={show('subject')}>
              <input id="contact-subject" className="field" value={form.subject} onChange={set('subject')} onBlur={blur('subject')} aria-invalid={!!show('subject')} />
            </Field>
            <Field
              id="contact-message"
              label="Message"
              error={show('message')}
              hint={<span className={cn('text-[11.5px] tabular-nums', form.message.length > MAX_MESSAGE ? 'text-bad' : 'text-fg-3')}>{form.message.length}/{MAX_MESSAGE}</span>}
            >
              <textarea id="contact-message" rows={7} className="field" value={form.message} onChange={set('message')} onBlur={blur('message')} aria-invalid={!!show('message')} aria-describedby={show('message') ? 'contact-message-err' : undefined} />
            </Field>
            <input ref={gotcha} type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

            {status.kind === 'error' && (
              <div className="card border-bad/40 bg-bad/10 px-4 py-3 text-[12.5px] flex gap-3" role="alert">
                <LuCircleAlert size={16} className="text-bad shrink-0 mt-0.5" />
                <span>
                  <b className="font-semibold">Message not sent.</b> {status.message} Your text is kept below.
                </span>
              </div>
            )}
            {status.kind === 'mailto' && (
              <div className="card px-4 py-3 text-[12.5px] flex gap-3" role="status">
                <LuMail size={16} className="text-accent shrink-0 mt-0.5" />
                <span>Your email app should have opened with this message. Send it from there — nothing has been sent from this page.</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" variant="accent" disabled={mode === 'none' || status.kind === 'sending'}>
                {status.kind === 'sending' ? (
                  <>
                    <Spinner className="!w-4 !h-4 !border-2" /> Sending…
                  </>
                ) : mode === 'mailto' ? (
                  <>
                    <LuMail size={15} /> Open in email app
                  </>
                ) : (
                  <>
                    <LuSend size={15} /> {status.kind === 'error' ? 'Try again' : 'Send message'}
                  </>
                )}
              </Button>
              {(form.name || form.email || form.subject || form.message) && status.kind !== 'sending' && (
                <Button variant="ghost" onClick={reset}>
                  Discard
                </Button>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
    </div>
  );
}
