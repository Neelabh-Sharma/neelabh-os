/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_CONTACT_ENDPOINT?: string;
  readonly VITE_RESUME_PATH?: string;
  readonly VITE_RESUME_AVAILABLE?: string;
  readonly VITE_GITHUB_USERNAME?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_SANDBOXED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
