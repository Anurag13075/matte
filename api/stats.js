import { getStats, sendJson } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  try {
    return sendJson(res, 200, await getStats());
  } catch (err) {
    console.error('[MATTE API /stats]', err);
    return sendJson(res, 500, { error: 'Failed to load stats.' });
  }
}
