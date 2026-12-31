import assert from 'node:assert/strict';

process.env.VERCEL = '1';
process.env.SESSION_SECRET = 'test-secret-key-at-least-32-chars-long-xyz';
process.env.RESEND_API_KEY = ''; // verified separately below

const {
  consumeMagicToken,
  createSessionToken,
  getSessionEmail,
  issueMagicToken,
} = await import('../api/_lib.js');

const meHandler = (await import('../api/auth/me.js')).default;
const verifyHandler = (await import('../api/auth/verify.js')).default;
const logoutHandler = (await import('../api/auth/logout.js')).default;
const libHandler = (await import('../api/user/library.js')).default;
const dlHandler = (await import('../api/metrics/download.js')).default;
const statsHandler = (await import('../api/stats.js')).default;
const reqHandler = (await import('../api/auth/request.js')).default;

function mockRes() {
  const headers = {};
  let body = '';
  return {
    statusCode: 200,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    getHeader(k) { return headers[k.toLowerCase()]; },
    end(chunk) { body += chunk ? String(chunk) : ''; },
    json() { return JSON.parse(body); },
    headers,
  };
}

// 1. Missing RESEND_API_KEY on Vercel returns honest 503 (never fakes "email sent")
{
  const res = mockRes();
  await reqHandler({ method: 'POST', headers: { host: 'matte.vercel.app' }, body: { email: 'user@example.com' } }, res);
  assert.equal(res.statusCode, 503);
}

// 2. Invalid email returns 400
{
  const res = mockRes();
  await reqHandler({ method: 'POST', headers: { host: 'matte.vercel.app' }, body: { email: 'bad' } }, res);
  assert.equal(res.statusCode, 400);
}

// 3. HMAC magic-link token verifies cleanly & rejects replay
const email = 'vercel-test@example.com';
const token = await issueMagicToken(email);
{
  const res = mockRes();
  await verifyHandler({
    method: 'GET',
    url: `/api/auth/verify?token=${encodeURIComponent(token)}`,
    headers: { accept: 'application/json', 'x-forwarded-proto': 'https' },
  }, res);
  assert.equal(res.statusCode, 200);
  const ck = String(res.headers['set-cookie'] || '');
  assert.ok(ck.includes('matte_session='), 'Expected session cookie');
  assert.ok(ck.includes('HttpOnly'), 'Expected HttpOnly');
  assert.ok(ck.includes('Secure'), 'Expected Secure on Vercel HTTPS');

  // Replay rejected
  const replay = await consumeMagicToken(token);
  assert.equal(replay, null, 'Reused token must be rejected');

  const cookieHeader = ck.split(';')[0];
  assert.equal(getSessionEmail({ headers: { cookie: cookieHeader } }), email);

  // 4. /api/auth/me returns signed-in user
  const meRes = mockRes();
  await meHandler({ method: 'GET', headers: { cookie: cookieHeader } }, meRes);
  assert.equal(meRes.json().authenticated, true);
  assert.equal(meRes.json().user.email, email);

  // 5. /api/user/library rejects unauth (401) & saves auth (200)
  const badLib = mockRes();
  await libHandler({ method: 'PUT', headers: {}, body: { favorites: ['a'] } }, badLib);
  assert.equal(badLib.statusCode, 401);

  const okLib = mockRes();
  await libHandler({ method: 'PUT', headers: { cookie: cookieHeader }, body: { favorites: ['obsidian-bloom'], myScreens: ['mbp-14'] } }, okLib);
  assert.equal(okLib.statusCode, 200);
  assert.deepEqual(okLib.json().favorites, ['obsidian-bloom']);

  // 6. /api/metrics/download rejects unauth (401) & increments auth (200)
  const badDl = mockRes();
  await dlHandler({ method: 'POST', headers: {}, body: { itemId: 'obsidian-bloom' } }, badDl);
  assert.equal(badDl.statusCode, 401);

  const okDl = mockRes();
  await dlHandler({ method: 'POST', headers: { cookie: cookieHeader }, body: { itemId: 'obsidian-bloom', kind: 'exact', dims: '3840x2160' } }, okDl);
  assert.equal(okDl.statusCode, 200);
  assert.equal(okDl.json().userDownloads, 1);

  // 7. /api/stats reflects real count
  const stRes = mockRes();
  await statsHandler({ method: 'GET', headers: {} }, stRes);
  assert.ok(stRes.json().registeredUsers >= 1);
  assert.ok(stRes.json().totalDownloads >= 1);

  // 8. Logout clears cookie
  const outRes = mockRes();
  await logoutHandler({ method: 'POST', headers: {} }, outRes);
  assert.ok(String(outRes.headers['set-cookie']).includes('Max-Age=0'));
}

// 9. Forged session token rejected
assert.equal(getSessionEmail({ headers: { cookie: 'matte_session=forged.sig' } }), null);
assert.equal(typeof createSessionToken(email), 'string');

console.log('VERCEL_API_CHECKS_PASSED (9/9): HMAC magic token, Secure+HttpOnly cookie, replay block, me, library, download gate, stats, logout, forgery block.');
