import { webChat } from '../../server/ai/web.mjs';
export default (req, context) => webChat(req, context?.ip ?? 'unknown');
export const config = { path: '/api/ai/chat' };
