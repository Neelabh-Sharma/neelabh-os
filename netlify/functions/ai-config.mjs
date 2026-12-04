import { webConfig } from '../../server/ai/web.mjs';
export default (req) => webConfig(req);
export const config = { path: '/api/ai/config' };
