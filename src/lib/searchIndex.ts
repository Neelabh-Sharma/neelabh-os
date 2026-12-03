import { APP_META, START_APPS, type AppId } from '../apps/meta';
import { projects } from '../data/projects';
import { skills } from '../data/profile';

export type EntryKind = 'App' | 'Project' | 'Section' | 'Skill';

export interface SearchEntry {
  key: string;
  kind: EntryKind;
  title: string;
  subtitle: string;
  app: AppId;
  params?: Record<string, string>;
  haystack: string;
}

const sections: Omit<SearchEntry, 'key' | 'kind' | 'haystack'>[] = [
  { title: 'Professional overview', subtitle: 'This PC', app: 'thispc', params: { view: 'home' } },
  { title: 'Education — M.Tech, NIT Jalandhar', subtitle: 'This PC › Education', app: 'thispc', params: { view: 'education' } },
  { title: 'Experience — Software Developer, Eduspheria', subtitle: 'This PC › Experience', app: 'thispc', params: { view: 'experience' } },
  { title: 'Core specializations', subtitle: 'This PC › Specializations', app: 'thispc', params: { view: 'specializations' } },
  { title: 'Career interests', subtitle: 'This PC › Interests', app: 'thispc', params: { view: 'interests' } },
  { title: 'Technical skills', subtitle: 'About Me › Skills', app: 'about', params: { tab: 'skills' } },
  { title: 'Career timeline', subtitle: 'About Me › Journey', app: 'about', params: { tab: 'journey' } },
  { title: 'GATE 2025 Qualified (CS)', subtitle: 'About Me › Journey', app: 'about', params: { tab: 'journey' } },
  { title: 'Engineering philosophy', subtitle: 'About Me › Philosophy', app: 'about', params: { tab: 'philosophy' } },
  { title: 'Professional summary', subtitle: 'About Me', app: 'about', params: { tab: 'summary' } },
  { title: 'Send a message', subtitle: 'Contact', app: 'contact' },
  { title: 'Download resume', subtitle: 'Resume', app: 'resume' },
  { title: 'Change wallpaper or theme', subtitle: 'Settings › Personalization', app: 'settings' },
];

let cache: SearchEntry[] | null = null;

export function searchIndex(): SearchEntry[] {
  if (cache) return cache;
  const out: SearchEntry[] = [];
  START_APPS.forEach((id) => {
    const m = APP_META[id];
    out.push({ key: `app:${id}`, kind: 'App', title: m.title, subtitle: m.description, app: id, haystack: [m.title, m.description, ...m.keywords].join(' ').toLowerCase() });
  });
  projects.forEach((p) =>
    out.push({
      key: `project:${p.id}`,
      kind: 'Project',
      title: p.name,
      subtitle: p.tagline,
      app: 'projects',
      params: { project: p.id },
      haystack: [p.name, p.tagline, p.description, ...p.tech, ...p.categories].join(' ').toLowerCase(),
    }),
  );
  sections.forEach((s, i) => out.push({ ...s, key: `section:${i}`, kind: 'Section', haystack: `${s.title} ${s.subtitle}`.toLowerCase() }));
  const seen = new Set<string>();
  skills.forEach((g) =>
    g.items.forEach((item) => {
      if (seen.has(item)) return;
      seen.add(item);
      out.push({ key: `skill:${item}`, kind: 'Skill', title: item, subtitle: `Skill · ${g.label}`, app: 'about', params: { tab: 'skills', q: item }, haystack: `${item} ${g.label}`.toLowerCase() });
    }),
  );
  cache = out;
  return out;
}

export function search(query: string, limit = 24): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of searchIndex()) {
    const title = e.title.toLowerCase();
    if (!terms.every((t) => e.haystack.includes(t) || title.includes(t))) continue;
    let score = 0;
    if (title === q) score += 100;
    if (title.startsWith(q)) score += 50;
    if (title.split(/[\s—/·-]+/).some((w) => w.startsWith(terms[0]))) score += 25;
    if (title.includes(q)) score += 15;
    score += { App: 12, Project: 10, Section: 6, Skill: 4 }[e.kind];
    scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.e);
}
