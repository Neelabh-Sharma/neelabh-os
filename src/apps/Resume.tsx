import { useRef, useState } from 'react';
import { LuDownload, LuPrinter, LuExternalLink, LuFileText, LuLinkedin, LuInfo } from 'react-icons/lu';
import type { AppProps } from './registry';
import { useResume } from '../lib/resume';
import { profile, education, experience, skills, achievements } from '../data/profile';
import { projects } from '../data/projects';
import { config } from '../config';
import { PdfViewer } from '../components/PdfViewer';
import { Button, LinkButton, Segmented, Spinner } from '../components/ui';

/** A web resume generated from the same data as the rest of the site — clearly labelled, never presented as the PDF. */
function WebResume() {
  return (
    <article className="resume-doc bg-white text-[#1b1b1b] max-w-[800px] mx-auto shadow-[0_4px_24px_rgb(0_0_0/0.25)] rounded-sm px-5 py-6 @[640px]:px-10 @[640px]:py-9 text-[12.5px] leading-[1.5]">
      <header className="border-b-2 border-[#1b1b1b] pb-3">
        <h1 className="text-[26px] font-bold tracking-tight leading-tight">{profile.name}</h1>
        <div className="text-[13px] font-medium text-[#334]">{profile.title}</div>
        <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1.5 text-[11.5px] text-[#445]">
          {config.contactEmail && <span>{config.contactEmail}</span>}
          <span>linkedin.com/in/-neelabh-sharma</span>
          <span>github.com/Neelabh-Sharma</span>
          <span>neelabhsharma20.netlify.app</span>
        </div>
      </header>
      <section className="mt-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#0b4fa8] mb-1.5">Summary</h2>
        <p>{profile.intro}</p>
      </section>
      <section className="mt-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#0b4fa8] mb-1.5">Education</h2>
        {education.map((e) => (
          <div key={e.degree} className="flex justify-between gap-4">
            <div>
              <div className="font-semibold">{e.degree}</div>
              <div>{e.school}</div>
            </div>
            <div className="text-right whitespace-nowrap">{e.period}</div>
          </div>
        ))}
        {achievements.map((a) => (
          <div key={a.title} className="mt-1">
            • {a.title} — {a.detail}
          </div>
        ))}
      </section>
      <section className="mt-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#0b4fa8] mb-1.5">Experience</h2>
        {experience.map((x) => (
          <div key={x.company}>
            <div className="flex justify-between gap-4">
              <div className="font-semibold">
                {x.role} — {x.company}
              </div>
              <div className="whitespace-nowrap">{x.period}</div>
            </div>
            <ul className="list-disc pl-5 mt-1">
              {x.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section className="mt-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#0b4fa8] mb-1.5">Projects</h2>
        {projects.map((p) => (
          <div key={p.id} className="mb-1.5">
            <span className="font-semibold">{p.name}</span> — {p.tagline}. <span className="text-[#445]">{p.tech.join(', ')}</span>
            {p.metric ? ` (${p.metric.value} ${p.metric.label.toLowerCase()})` : ''}
          </div>
        ))}
      </section>
      <section className="mt-4">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#0b4fa8] mb-1.5">Skills</h2>
        {skills.map((g) => (
          <div key={g.id}>
            <span className="font-semibold">{g.label}:</span> {g.items.join(', ')}
          </div>
        ))}
      </section>
    </article>
  );
}

function printWebResume(node: HTMLElement | null) {
  if (!node) return;
  const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map((n) => n.outerHTML)
    .join('\n');
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) return frame.remove();
  doc.open();
  doc.write(`<!doctype html><html><head><title>${profile.name} — Resume</title>${styles}<style>@page{margin:14mm}body{background:#fff!important;overflow:visible!important}.resume-doc{box-shadow:none!important;padding:0!important;max-width:none!important}</style></head><body>${node.outerHTML}</body></html>`);
  doc.close();
  const go = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } finally {
      window.setTimeout(() => frame.remove(), 1500);
    }
  };
  window.setTimeout(go, 350);
}

export default function Resume(_: AppProps) {
  const { status, url, fileName } = useResume();
  const [view, setView] = useState<'pdf' | 'web'>('pdf');
  const webRef = useRef<HTMLDivElement>(null);
  const showing = status === 'available' ? view : 'web';

  const print = () => {
    if (showing === 'pdf') {
      // Print the original PDF through the browser's own viewer in a hidden frame.
      const f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
      f.src = url;
      f.onload = () => {
        try {
          f.contentWindow?.focus();
          f.contentWindow?.print();
        } catch {
          window.open(url, '_blank', 'noopener');
        }
        window.setTimeout(() => f.remove(), 60_000);
      };
      document.body.appendChild(f);
    } else printWebResume(webRef.current?.firstElementChild as HTMLElement | null);
  };

  return (
    <div className="h-full flex flex-col @container">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-line">
        <LuFileText size={16} className="text-fg-2 ml-1" />
        <span className="text-[12.5px] font-medium mr-1 truncate">{showing === 'pdf' ? fileName : 'Resume — web summary'}</span>
        {status === 'available' && (
          <Segmented
            value={view}
            onChange={setView}
            label="Resume view"
            options={[
              { value: 'pdf', label: 'PDF' },
              { value: 'web', label: 'Web summary' },
            ]}
          />
        )}
        <div className="flex gap-1.5 ml-auto">
          {status === 'available' && (
            <>
              {config.sandboxed ? (
                <LinkButton href={url} variant="accent">
                  <LuExternalLink size={15} /> Open PDF
                </LinkButton>
              ) : (
                <>
                  <a href={url} download={fileName} className="btn btn-accent">
                    <LuDownload size={15} /> Download
                  </a>
                  <LinkButton href={url} variant="ghost">
                    <LuExternalLink size={15} /> <span className="hidden @[560px]:inline">Open</span>
                  </LinkButton>
                </>
              )}
            </>
          )}
          {!config.sandboxed && (
            <Button onClick={print} disabled={status === 'checking'}>
              <LuPrinter size={15} /> Print
            </Button>
          )}
        </div>
      </div>

      {status === 'missing' && (
        <div className="mx-3 mt-3 card px-4 py-3 flex gap-3 items-start text-[12.5px]" role="note">
          <LuInfo size={16} className="text-accent shrink-0 mt-0.5" />
          <div className="flex-1">
            The PDF resume hasn’t been uploaded to this site yet, so below is a web summary built from the same portfolio data. For the latest resume, reach out on LinkedIn.
            {config.isDev && <div className="text-fg-3 mt-1">Developer note: add the file at public/{config.resumePath}</div>}
          </div>
          <LinkButton href={profile.links.linkedin} className="shrink-0">
            <LuLinkedin size={14} /> LinkedIn
          </LinkButton>
        </div>
      )}

      <div className="flex-1 min-h-0 relative bg-pane mt-0">
        {status === 'checking' ? (
          <div className="h-full grid place-items-center">
            <Spinner />
          </div>
        ) : showing === 'pdf' ? (
          <PdfViewer url={url} title={`${profile.name} resume`} />
        ) : (
          <div ref={webRef} className="h-full scroll-area p-4 @[640px]:p-8">
            <WebResume />
          </div>
        )}
      </div>
    </div>
  );
}
