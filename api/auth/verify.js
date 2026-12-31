import {
  consumeMagicToken,
  createSessionToken,
  makeCookieHeader,
  sendJson,
  SESSION_TTL_SEC,
  upsertUserOnSignIn,
} from '../_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const rawToken = reqUrl.searchParams.get('token') || '';
    const wantsJson = String(req.headers.accept || '').includes('application/json');

    const email = await consumeMagicToken(rawToken);
    if (!email) {
      if (wantsJson) {
        return sendJson(res, 400, { error: 'This magic link is invalid, expired, or has already been used.' });
      }
      res.statusCode = 302;
      res.setHeader('Location', '/?auth=invalid');
      return res.end();
    }

    const user = await upsertUserOnSignIn(email);
    const sessionToken = createSessionToken(email);
    const cookie = makeCookieHeader(req, sessionToken, SESSION_TTL_SEC);

    if (wantsJson) {
      return sendJson(res, 200, { ok: true, user }, { 'Set-Cookie': cookie });
    }
    res.statusCode = 302;
    res.setHeader('Set-Cookie', cookie);
    res.setHeader('Location', '/?auth=success');
    return res.end();
  } catch (err) {
    console.error('[MATTE API /auth/verify]', err);
    return sendJson(res, 500, { error: 'Verification failed.' });
  }
}
