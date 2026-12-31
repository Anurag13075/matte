import {
  allowRate,
  getBaseUrl,
  isValidEmail,
  issueMagicToken,
  readBody,
  RESEND_API_KEY,
  sendJson,
  sendMagicEmail,
} from '../_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  try {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }

    const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
    const okIp = await allowRate(`ip:${ip}`, 12, 900);
    const okEmail = await allowRate(`email:${email}`, 5, 900);
    if (!okIp || !okEmail) {
      return sendJson(res, 429, { error: 'Too many sign-in links requested. Please wait a few minutes.' });
    }

    if (!RESEND_API_KEY) {
      return sendJson(res, 503, {
        error: 'Email delivery is not configured yet. Add RESEND_API_KEY in Vercel Environment Variables to send magic links.',
      });
    }

    const token = await issueMagicToken(email);
    const magicLink = `${getBaseUrl(req)}/api/auth/verify?token=${encodeURIComponent(token)}`;
    await sendMagicEmail(email, magicLink);

    return sendJson(res, 200, {
      ok: true,
      email,
      mode: 'email',
      expiresInMinutes: 15,
    });
  } catch (err) {
    console.error('[MATTE API /auth/request]', err);
    return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Failed to send sign-in link.' });
  }
}
