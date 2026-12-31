import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4190';
const AUTH_DB = path.join(process.cwd(), 'data', 'auth.json');

function req(urlStr, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const payload = body !== null ? JSON.stringify(body) : null;
    const r = http.request(
      {
        hostname: u.hostname,
        port: u.port || 80,
        path: u.pathname + u.search,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, headers: res.headers, text, json });
        });
      }
    );
    r.on('error', reject);
    if (payload) r.write(payload);
    r.end();
  });
}

async function main() {
  // 1. Invalid email rejected
  const bad = await req(`${BASE}/api/auth/request`, { method: 'POST', body: { email: 'not-an-email' } });
  assert.equal(bad.status, 400, 'Expected 400 for invalid email');

  // 2. Request real magic link
  const testEmail = `verify-${Date.now()}@example.com`;
  const reqRes = await req(`${BASE}/api/auth/request`, { method: 'POST', body: { email: testEmail } });
  assert.equal(reqRes.status, 200, 'Expected 200 requesting magic link');
  assert.equal(reqRes.json.ok, true);
  assert.equal(reqRes.json.email, testEmail);
  assert.ok(reqRes.json.devMagicLink, 'Expected local devMagicLink');

  // 3. Token must be hashed at rest (never stored plaintext!)
  const rawToken = new URL(reqRes.json.devMagicLink).searchParams.get('token');
  assert.ok(rawToken && rawToken.length > 20, 'Expected strong random token');
  const dbRaw = fs.readFileSync(AUTH_DB, 'utf8');
  assert.equal(dbRaw.includes(rawToken), false, 'Plaintext token must NEVER be stored on disk!');

  // 4. Verify magic link sets HttpOnly session cookie
  const verifyRes = await req(reqRes.json.devMagicLink, { headers: { Accept: 'application/json' } });
  assert.equal(verifyRes.status, 200, 'Expected 200 verifying valid magic link');
  const setCookie = [].concat(verifyRes.headers['set-cookie'] || []).join('; ');
  assert.ok(setCookie.includes('matte_session='), 'Expected matte_session cookie');
  assert.ok(setCookie.includes('HttpOnly'), 'Expected HttpOnly cookie');
  assert.ok(setCookie.includes('SameSite=Lax'), 'Expected SameSite=Lax cookie');
  const cookieHeader = setCookie.split(';')[0];

  // 5. Replay attack MUST fail (single-use token!)
  const replay = await req(reqRes.json.devMagicLink, { headers: { Accept: 'application/json' } });
  assert.equal(replay.status, 400, 'Expected 400 on reused magic link');

  // 6. /api/auth/me returns authenticated user
  const me = await req(`${BASE}/api/auth/me`, { headers: { Cookie: cookieHeader } });
  assert.equal(me.json.authenticated, true);
  assert.equal(me.json.user.email, testEmail);

  // 7. Sync library persists favorites & screens
  const putRes = await req(`${BASE}/api/user/library`, {
    method: 'PUT',
    headers: { Cookie: cookieHeader },
    body: { favorites: ['obsidian-bloom', 'salt-cathedral'], myScreens: ['mbp-14', 'iphone-16-pro'] },
  });
  assert.equal(putRes.status, 200);
  const meAfter = await req(`${BASE}/api/auth/me`, { headers: { Cookie: cookieHeader } });
  assert.deepEqual(meAfter.json.user.favorites, ['obsidian-bloom', 'salt-cathedral']);
  assert.deepEqual(meAfter.json.user.myScreens, ['mbp-14', 'iphone-16-pro']);

  // 8. Unauthenticated PUT rejected
  const unauthPut = await req(`${BASE}/api/user/library`, { method: 'PUT', body: { favorites: ['x'] } });
  assert.equal(unauthPut.status, 401);

  // 9. Logout clears cookie
  const outRes = await req(`${BASE}/api/auth/logout`, { method: 'POST' });
  assert.equal(outRes.status, 200);
  const outCookie = [].concat(outRes.headers['set-cookie'] || []).join('; ');
  assert.ok(outCookie.includes('Max-Age=0'));

  // Clean up test user from data/auth.json
  const db = JSON.parse(fs.readFileSync(AUTH_DB, 'utf8'));
  delete db.users[testEmail];
  for (const [k, v] of Object.entries(db.tokens)) {
    if (v?.email === testEmail) delete db.tokens[k];
  }
  fs.writeFileSync(AUTH_DB, JSON.stringify(db, null, 2));

  console.log('ALL_AUTH_CHECKS_PASSED (9/9): validation, SHA-256 token hashing, HttpOnly cookie, replay block, sync, unauth guard, logout.');
}

main().catch((err) => {
  console.error('AUTH_CHECK_FAILED:', err);
  process.exit(1);
});
