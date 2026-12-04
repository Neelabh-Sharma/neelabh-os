import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const resumePath = (env.VITE_RESUME_PATH || 'resume/Neelabh_Sharma_Resume.pdf').replace(/^\//, '');
  const resumeAvailable = existsSync(resolve(process.cwd(), 'public', resumePath));

  return {
    // Relative base so the build works from any path (root domain, subfolder, preview links).
    base: './',
    plugins: [react(), tailwindcss()],
    server: {
      // `npm run server` runs the API on :8787; the dev server forwards /api to it.
      proxy: { '/api': { target: env.VITE_DEV_API_TARGET || 'http://localhost:8787', changeOrigin: true } },
    },
    define: {
      // The Resume app enables preview/download/print only when the PDF is actually shipped.
      'import.meta.env.VITE_RESUME_AVAILABLE': JSON.stringify(resumeAvailable ? 'true' : ''),
    },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks: { react: ['react', 'react-dom'], markdown: ['marked', 'dompurify', 'highlight.js/lib/core'] },
        },
      },
    },
  };
});
