import { webContributions } from '../../server/ai/web.mjs';
export default (req) => webContributions(req);
export const config = { path: '/api/github/contributions' };
