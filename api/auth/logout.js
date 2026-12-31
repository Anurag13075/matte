import { makeCookieHeader, sendJson } from '../_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  return sendJson(res, 200, { ok: true }, { 'Set-Cookie': makeCookieHeader(req, '', 0) });
}
