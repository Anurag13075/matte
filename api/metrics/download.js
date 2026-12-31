import { getSessionEmail, readBody, recordDownload, sendJson } from '../_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  const email = getSessionEmail(req);
  if (!email) {
    return sendJson(res, 401, { error: 'Sign in required to download.' });
  }
  try {
    const body = await readBody(req);
    const result = await recordDownload(email, {
      itemId: body.itemId,
      kind: body.kind,
      dims: body.dims,
    });
    return sendJson(res, 200, { ok: true, ...result });
  } catch (err) {
    console.error('[MATTE API /metrics/download]', err);
    return sendJson(res, 500, { error: 'Failed to log download.' });
  }
}
