import { asset, config } from '../config';

export type ResumeStatus = 'checking' | 'available' | 'missing';

/**
 * Whether the resume PDF exists is decided at build time (vite.config.ts checks /public),
 * so the site never requests a file that isn't there.
 */
export function useResume() {
  const status: ResumeStatus = config.resumeAvailable ? 'available' : 'missing';
  const url = asset(config.resumePath);
  const fileName = config.resumePath.split('/').pop() || 'Neelabh_Sharma_Resume.pdf';
  return { status, url, fileName };
}
