const env = import.meta.env;

const clean = (v: string | undefined) => (v ?? '').trim();

/** Runtime configuration. Every value comes from VITE_* env vars (see .env.example). */
export const config = {
  // Public contact details. Env vars override; set VITE_CONTACT_ENDPOINT=off to disable the form service.
  contactEmail: clean(env.VITE_CONTACT_EMAIL) || 'neelabhsharma2002@gmail.com',
  contactEndpoint: clean(env.VITE_CONTACT_ENDPOINT).toLowerCase() === 'off' ? '' : clean(env.VITE_CONTACT_ENDPOINT) || 'https://formspree.io/f/xgaywnny',
  /** Base URL of the backend (AI + GitHub helpers). Defaults to same-origin /api. */
  apiBase: (clean(env.VITE_API_BASE_URL) || '/api').replace(/\/$/, ''),
  /** VITE_API_BASE_URL=off builds a static-only site that never calls a backend (AI Studio starts in demo mode). */
  backendEnabled: !['off', 'none', 'false'].includes(clean(env.VITE_API_BASE_URL).toLowerCase()),
  resumePath: clean(env.VITE_RESUME_PATH) || 'resume/Neelabh_Sharma_Resume.pdf',
  /** Set automatically at build time by checking whether the PDF exists in /public. */
  resumeAvailable: clean(env.VITE_RESUME_AVAILABLE) === 'true',
  githubUser: clean(env.VITE_GITHUB_USERNAME) || 'Neelabh-Sharma',
  baseUrl: env.BASE_URL || './',
  isDev: Boolean(env.DEV),
  /** True when built for a sandboxed host where print dialogs and downloads are blocked. */
  sandboxed: clean(env.VITE_SANDBOXED) === 'true',
};

/** Resolve a file from /public relative to the deployment base. */
export const asset = (path: string) => `${config.baseUrl.replace(/\/?$/, '/')}${path.replace(/^\//, '')}`;
