const env = import.meta.env;

const clean = (v: string | undefined) => (v ?? '').trim();

/** Runtime configuration. Every value comes from VITE_* env vars (see .env.example). */
export const config = {
  contactEmail: clean(env.VITE_CONTACT_EMAIL),
  contactEndpoint: clean(env.VITE_CONTACT_ENDPOINT),
  resumePath: clean(env.VITE_RESUME_PATH) || 'resume/Neelabh_Sharma_Resume.pdf',
  /** Set automatically at build time by checking whether the PDF exists in /public. */
  resumeAvailable: clean(env.VITE_RESUME_AVAILABLE) === 'true',
  githubUser: clean(env.VITE_GITHUB_USERNAME) || 'NeelabhSharma',
  baseUrl: env.BASE_URL || './',
  isDev: Boolean(env.DEV),
  /** True when built for a sandboxed host where print dialogs and downloads are blocked. */
  sandboxed: clean(env.VITE_SANDBOXED) === 'true',
};

/** Resolve a file from /public relative to the deployment base. */
export const asset = (path: string) => `${config.baseUrl.replace(/\/?$/, '/')}${path.replace(/^\//, '')}`;
