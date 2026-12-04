#!/usr/bin/env node
/**
 * Builds a single-file version of the site (dist-standalone/index.html + public assets)
 * using esbuild and the Tailwind compiler directly — no Vite required.
 * Useful for hosts that only accept static files, and for offline/CI environments.
 *
 *   npm run build:standalone
 *
 * Set TOOLS_NODE_MODULES to an extra node_modules directory if esbuild/tailwindcss/react
 * aren't installed in this project.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, process.env.OUT_DIR || 'dist-standalone');
const extra = (process.env.TOOLS_NODE_MODULES || '').split(path.delimiter).filter(Boolean);
const nodePaths = [path.join(root, 'node_modules'), ...extra];
const req = createRequire(path.join(root, 'package.json'));

function load(name) {
  for (const base of [null, ...extra]) {
    try {
      return base ? req(path.join(base, name)) : req(name);
    } catch {
      /* try next */
    }
  }
  throw new Error(`Cannot find "${name}". Run npm install, or set TOOLS_NODE_MODULES.`);
}

const esbuild = load('esbuild');
let tailwind;
try {
  tailwind = load('tailwindcss');
} catch {
  tailwind = load('tailwindcss/dist/lib.js');
}

// ── env (VITE_* from process.env and .env files) ───────────────────────────────
const env = { MODE: 'production', DEV: false, PROD: true, BASE_URL: './' };
for (const f of ['.env', '.env.production', '.env.local', '.env.production.local']) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*(VITE_[A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
for (const [k, v] of Object.entries(process.env)) if (k.startsWith('VITE_')) env[k] = v;
const resumePath = (env.VITE_RESUME_PATH || 'resume/Neelabh_Sharma_Resume.pdf').replace(/^\//, '');
env.VITE_RESUME_AVAILABLE = fs.existsSync(path.join(root, 'public', resumePath)) ? 'true' : '';

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// ── JS ─────────────────────────────────────────────────────────────────────────
const t0 = Date.now();
const js = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.tsx')],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020', 'chrome100', 'safari15', 'firefox100'],
  minify: true,
  jsx: 'automatic',
  nodePaths,
  legalComments: 'none',
  define: { 'import.meta.env': JSON.stringify(env), 'process.env.NODE_ENV': '"production"' },
  plugins: [
    {
      // Vite-style `import x from 'file?url'`: copy the file to assets/ and export its relative URL.
      name: 'asset-url',
      setup(b) {
        b.onResolve({ filter: /\?url$/ }, async (args) => {
          const r = await b.resolve(args.path.replace(/\?url$/, ''), { resolveDir: args.resolveDir, kind: 'import-statement' });
          return { path: r.path, namespace: 'asset-url' };
        });
        b.onLoad({ filter: /.*/, namespace: 'asset-url' }, (args) => {
          const name = path.basename(args.path);
          fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
          if (/\.m?js$/.test(name)) {
            // Re-emit JS assets as pure ASCII (escapes raw control bytes some hosts reject).
            let code = esbuild.transformSync(fs.readFileSync(args.path, 'utf8'), { loader: 'js', format: 'esm', charset: 'ascii', minify: true, legalComments: 'none' }).code;
            // Raw control bytes can survive inside template literals; \xNN is equivalent there (no String.raw use).
            // eslint-disable-next-line no-control-regex
            code = code.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`);
            fs.writeFileSync(path.join(out, 'assets', name), code);
          } else fs.copyFileSync(args.path, path.join(out, 'assets', name));
          return { contents: `export default ${JSON.stringify(`./assets/${name}`)};`, loader: 'js' };
        });
      },
    },
    {
      name: 'css-noop',
      setup(b) {
        b.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
      },
    },
  ],
  logLevel: 'warning',
});
const jsCode = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

// ── CSS (Tailwind v4 compiler + candidate scan) ───────────────────────────────
const twDir = nodePaths.map((b) => path.join(b, 'tailwindcss')).find((d) => fs.existsSync(path.join(d, 'index.css')));
if (!twDir) throw new Error('Cannot find tailwindcss/index.css');
const cssSrc = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
const compiler = await tailwind.compile(cssSrc, {
  base: path.join(root, 'src'),
  loadStylesheet: async (id) => {
    const file = id === 'tailwindcss' ? 'index.css' : id.replace(/^tailwindcss\//, '');
    const p = path.join(twDir, file);
    return { path: p, base: twDir, content: fs.readFileSync(p, 'utf8') };
  },
});
const candidates = new Set();
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx?|html)$/.test(e.name)) for (const tok of fs.readFileSync(p, 'utf8').split(/[\s"'`{}<>;]+/)) if (tok) candidates.add(tok);
  });
walk(path.join(root, 'src'));
const css = (await esbuild.transform(compiler.build([...candidates]), { loader: 'css', minify: true, target: ['chrome100', 'safari15', 'firefox100'] })).code;

// ── HTML ───────────────────────────────────────────────────────────────────────
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/\s*<script type="module" src="\/src\/main.tsx"><\/script>/, '');
// Function replacers: the bundle may contain `$&`-style sequences that string replacement would expand.
html = html.replace('</head>', () => `<style>${css}</style>\n</head>`);
html = html.replace('</body>', () => `<script>${jsCode}</script>\n</body>`);

fs.cpSync(path.join(root, 'public'), out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`✓ dist-standalone/index.html  JS ${kb(jsCode.length)} · CSS ${kb(css.length)} · ${Date.now() - t0} ms`);
