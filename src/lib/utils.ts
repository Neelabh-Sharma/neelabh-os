export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

export function openExternal(url: string) {
  const w = window.open(url, '_blank', 'noopener,noreferrer');
  // Some sandboxes block window.open; fall back to an anchor click.
  if (!w) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export function timeAgo(t: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 45) return 'Just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  return new Date(t).toLocaleDateString();
}

export function formatDuration(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}h ${m}m ${sec}s`;
  if (m) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

export function parseUA() {
  const ua = navigator.userAgent;
  const os = /Windows NT 10/.test(ua)
    ? 'Windows 10/11'
    : /Windows/.test(ua)
      ? 'Windows'
      : /Android/.test(ua)
        ? 'Android'
        : /iPhone|iPad|iPod/.test(ua)
          ? 'iOS / iPadOS'
          : /Mac OS X/.test(ua)
            ? 'macOS'
            : /CrOS/.test(ua)
              ? 'ChromeOS'
              : /Linux/.test(ua)
                ? 'Linux'
                : 'Unknown OS';
  const m =
    ua.match(/Edg\/([\d.]+)/) ? ['Edge', ua.match(/Edg\/([\d]+)/)![1]] :
    ua.match(/OPR\/([\d]+)/) ? ['Opera', ua.match(/OPR\/([\d]+)/)![1]] :
    ua.match(/Firefox\/([\d]+)/) ? ['Firefox', ua.match(/Firefox\/([\d]+)/)![1]] :
    ua.match(/Chrome\/([\d]+)/) ? ['Chrome', ua.match(/Chrome\/([\d]+)/)![1]] :
    ua.match(/Version\/([\d]+).*Safari/) ? ['Safari', ua.match(/Version\/([\d]+)/)![1]] :
    ['Browser', ''];
  return { os, browser: m[0], version: m[1] };
}
