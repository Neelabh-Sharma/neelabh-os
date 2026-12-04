import { useEffect, useRef, useState } from 'react';
import { LuZoomIn, LuZoomOut, LuScanLine, LuCircleAlert, LuExternalLink } from 'react-icons/lu';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { cn } from '../lib/utils';

/**
 * Renders a PDF with PDF.js onto canvases.
 * Unlike an <iframe>, this works in sandboxed frames and on mobile browsers,
 * which won't display PDFs inline.
 */

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;
function loadPdfjs() {
  pdfjsPromise ??= import('pdfjs-dist').then((m) => {
    m.GlobalWorkerOptions.workerSrc = new URL(workerUrl, document.baseURI).href;
    return m;
  });
  return pdfjsPromise;
}

function Page({ doc, n, width }: { doc: PDFDocumentProxy; n: number; width: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(1.294); // A4/Letter until measured
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    (async () => {
      const page = await doc.getPage(n);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      setRatio(base.height / base.width);
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const vp = page.getViewport({ scale: (width / base.width) * dpr });
      const c = canvas.current;
      if (!c) return;
      c.width = Math.floor(vp.width);
      c.height = Math.floor(vp.height);
      task = page.render({ canvas: c, viewport: vp });
      try {
        await task.promise;
        if (!cancelled) setReady(true);
      } catch {
        /* cancelled by a newer render */
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, n, width]);

  return (
    <div className="relative bg-white shadow-[0_2px_4px_rgb(0_0_0/0.12),0_12px_32px_rgb(0_0_0/0.22)] rounded-[2px] overflow-hidden" style={{ width, height: width * ratio }}>
      {!ready && <div className="absolute inset-0 skeleton !rounded-none opacity-40" />}
      <canvas ref={canvas} className="block w-full h-full" aria-label={`Page ${n}`} role="img" />
    </div>
  );
}

export function PdfViewer({ url, title }: { url: string; title: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avail, setAvail] = useState(800);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let alive = true;
    // Destroying the loading task (not the document) is how PDF.js v5+ releases a document and its worker.
    let task: { destroy: () => Promise<void> } | null = null;
    setDoc(null);
    setError(null);
    loadPdfjs()
      .then((pdfjs) => {
        const t = pdfjs.getDocument({ url, isEvalSupported: false });
        task = t;
        if (!alive) void t.destroy();
        return t.promise;
      })
      .then((d) => alive && setDoc(d))
      .catch((e: unknown) => alive && setError(e instanceof Error ? e.message : 'Could not load the PDF.'));
    return () => {
      alive = false;
      void task?.destroy().catch(() => {});
    };
  }, [url]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setAvail(Math.max(240, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = Math.min(avail - 32, 860);
  const width = Math.round(fit * zoom);
  const pages = doc ? Array.from({ length: doc.numPages }, (_, i) => i + 1) : [];

  return (
    <div className="h-full flex flex-col">
      <div ref={wrap} className="flex-1 min-h-0 scroll-area bg-pane" aria-label={title} role="document">
        {error ? (
          <div className="h-full grid place-items-center p-8 text-center">
            <div className="flex flex-col items-center gap-3 max-w-sm">
              <LuCircleAlert size={26} className="text-warn" />
              <div className="text-[14px] font-semibold">The PDF couldn’t be displayed</div>
              <p className="text-[12.5px] text-fg-2">{error}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="btn">
                <LuExternalLink size={15} /> Open the PDF instead
              </a>
            </div>
          </div>
        ) : !doc ? (
          <div className="py-6 flex justify-center">
            <div className="skeleton" style={{ width: fit, height: fit * 1.294 }} aria-label="Loading PDF" role="status" />
          </div>
        ) : (
          <div className={cn('py-6 flex flex-col gap-4', width > avail - 32 ? 'items-start px-4' : 'items-center')}>
            {pages.map((n) => (
              <Page key={n} doc={doc} n={n} width={width} />
            ))}
          </div>
        )}
      </div>
      {doc && (
        <div className="h-10 shrink-0 border-t border-line flex items-center justify-center gap-1 text-[12px] text-fg-2">
          <button type="button" className="tb-btn h-8 min-w-8" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}>
            <LuZoomOut size={15} />
          </button>
          <span className="w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" className="tb-btn h-8 min-w-8" aria-label="Zoom in" disabled={zoom >= 2.5} onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}>
            <LuZoomIn size={15} />
          </button>
          <button type="button" className="tb-btn h-8 px-2 gap-1.5 !flex items-center" aria-label="Fit to width" onClick={() => setZoom(1)}>
            <LuScanLine size={15} /> Fit
          </button>
          <span className="ml-3 text-fg-3">
            {doc.numPages} page{doc.numPages === 1 ? '' : 's'}
          </span>
        </div>
      )}
    </div>
  );
}
