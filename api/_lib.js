import crypto from 'node:crypto';

export const COOKIE_NAME = 'matte_session';
export const MAGIC_TTL_SEC = 15 * 60; // 15 minutes
export const SESSION_TTL_SEC = 30 * 24 * 60 * 60; // 30 days

const IS_PROD = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const HAS_REDIS = Boolean(REDIS_URL && REDIS_TOKEN);

export const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
export const FROM_EMAIL = process.env.MATTE_FROM_EMAIL || 'Matte Archive <onboarding@resend.dev>';

function deriveSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (RESEND_API_KEY) {
    return crypto.createHash('sha256').update(`matte-v1:${RESEND_API_KEY}`).digest('hex');
  }
  // Last-resort process secret (local dev only)
  return globalThis.__matteFallbackSecret || (globalThis.__matteFallbackSecret = crypto.randomBytes(32).toString('hex'));
}

export function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}

function hmac(str) {
  return crypto.createHmac('sha256', deriveSecret()).update(str).digest('base64url');
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

// ---------- Storage (Upstash Redis / Vercel KV REST API + in-memory fallback) ----------
const mem = globalThis.__matteMemStore || (globalThis.__matteMemStore = {
  tokens: new Map(),
  usedNonces: new Set(),
  users: new Map(),
  downloads: [],
  rates: new Map(),
});

export function getStorageMode() {
  return HAS_REDIS ? 'redis' : 'stateless';
}

async function redisCmd(cmd) {
  const resp = await fetch(REDIS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cmd),
  });
  if (!resp.ok) {
    throw new Error(`Redis error (${resp.status})`);
  }
  const data = await resp.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

export async function allowRate(key, limit, windowSec = 900) {
  if (HAS_REDIS) {
    try {
      const rKey = `matte:rate:${sha256(key).slice(0, 24)}`;
      const count = await redisCmd(['INCR', rKey]);
      if (Number(count) === 1) await redisCmd(['EXPIRE', rKey, String(windowSec)]);
      return Number(count) <= limit;
    } catch {
      return true;
    }
  }
  const now = Date.now();
  const arr = (mem.rates.get(key) || []).filter((t) => t > now - windowSec * 1000);
  if (arr.length >= limit) {
    mem.rates.set(key, arr);
    return false;
  }
  arr.push(now);
  mem.rates.set(key, arr);
  return true;
}

// Magic-link tokens are HMAC-signed so verification works across serverless cold starts even without Redis;
// when Redis IS configured, we ALSO enforce strict single-use nonce consumption in Redis!
export async function issueMagicToken(email) {
  const nonce = crypto.randomBytes(18).toString('base64url');
  const exp = Date.now() + MAGIC_TTL_SEC * 1000;
  const payload = Buffer.from(JSON.stringify({ email, exp, nonce })).toString('base64url');
  const token = `${payload}.${hmac(`ml:${payload}`)}`;

  if (HAS_REDIS) {
    await redisCmd(['SET', `matte:ml:${sha256(token)}`, email, 'EX', String(MAGIC_TTL_SEC)]);
  } else {
    mem.tokens.set(sha256(token), { email, exp, used: false });
  }
  return token;
}

export async function consumeMagicToken(rawToken) {
  if (!rawToken || !rawToken.includes('.')) return null;
  const [payload, sig] = rawToken.split('.');
  if (!payload || !sig) return null;
  if (!safeEqual(sig, hmac(`ml:${payload}`))) return null;

  let data;
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!data?.email || typeof data.exp !== 'number' || data.exp < Date.now()) return null;

  const hash = sha256(rawToken);
  if (HAS_REDIS) {
    // Atomic single-use delete check in Redis
    const exists = await redisCmd(['GETDEL', `matte:ml:${hash}`]);
    if (!exists) return null;
    return data.email;
  }

  // Warm-instance replay block when running without Redis
  if (mem.usedNonces.has(data.nonce)) return null;
  mem.usedNonces.add(data.nonce);
  if (mem.usedNonces.size > 5000) {
    const first = mem.usedNonces.values().next().value;
    if (first) mem.usedNonces.delete(first);
  }
  return data.email;
}

export async function upsertUserOnSignIn(email) {
  const now = Date.now();
  if (HAS_REDIS) {
    const raw = await redisCmd(['GET', `matte:user:${email}`]);
    const user = raw
      ? JSON.parse(raw)
      : { email, createdAt: now, favorites: [], myScreens: [], downloadCount: 0 };
    user.lastSignInAt = now;
    await redisCmd(['SET', `matte:user:${email}`, JSON.stringify(user)]);
    await redisCmd(['SADD', 'matte:users', email]);
    return user;
  }
  const existing = mem.users.get(email);
  const user = existing
    ? { ...existing, lastSignInAt: now }
    : { email, createdAt: now, lastSignInAt: now, favorites: [], myScreens: [], downloadCount: 0 };
  mem.users.set(email, user);
  return user;
}

export async function getUser(email) {
  if (!email) return null;
  if (HAS_REDIS) {
    const raw = await redisCmd(['GET', `matte:user:${email}`]);
    return raw ? JSON.parse(raw) : { email, createdAt: Date.now(), favorites: [], myScreens: [], downloadCount: 0 };
  }
  return mem.users.get(email) || { email, createdAt: Date.now(), favorites: [], myScreens: [], downloadCount: 0 };
}

export async function saveUserLibrary(email, { favorites, myScreens }) {
  const user = await getUser(email);
  if (favorites !== undefined) user.favorites = sanitizeIdList(favorites, 1620);
  if (myScreens !== undefined) user.myScreens = sanitizeIdList(myScreens, 32);
  user.updatedAt = Date.now();
  if (HAS_REDIS) {
    await redisCmd(['SET', `matte:user:${email}`, JSON.stringify(user)]);
    await redisCmd(['SADD', 'matte:users', email]);
    return { user, persisted: true };
  }
  mem.users.set(email, user);
  return { user, persisted: false };
}

export async function recordDownload(email, { itemId, kind, dims }) {
  const user = await getUser(email);
  user.downloadCount = (user.downloadCount || 0) + 1;
  user.lastDownloadAt = Date.now();
  const entry = JSON.stringify({
    email,
    itemId: String(itemId || 'unknown').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80),
    kind: String(kind || 'single').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32),
    dims: String(dims || '').replace(/[^0-9x]/g, '').slice(0, 24),
    at: Date.now(),
  });
  if (HAS_REDIS) {
    await redisCmd(['SET', `matte:user:${email}`, JSON.stringify(user)]);
    await redisCmd(['SADD', 'matte:users', email]);
    const total = await redisCmd(['INCR', 'matte:downloads:total']);
    await redisCmd(['LPUSH', 'matte:downloads:recent', entry]);
    await redisCmd(['LTRIM', 'matte:downloads:recent', '0', '499']);
    const registeredUsers = Number(await redisCmd(['SCARD', 'matte:users']));
    return { userDownloads: user.downloadCount, totalDownloads: Number(total), registeredUsers };
  }
  mem.users.set(email, user);
  mem.downloads.push(entry);
  return { userDownloads: user.downloadCount, totalDownloads: mem.downloads.length, registeredUsers: mem.users.size };
}

export async function getStats() {
  if (HAS_REDIS) {
    const [u, d] = await Promise.all([
      redisCmd(['SCARD', 'matte:users']),
      redisCmd(['GET', 'matte:downloads:total']),
    ]);
    return {
      registeredUsers: Number(u || 0),
      totalDownloads: Number(d || 0),
      storageMode: 'redis',
    };
  }
  return {
    registeredUsers: mem.users.size,
    totalDownloads: mem.downloads.length,
    storageMode: 'stateless',
  };
}

// ---------- Session cookies ----------
export function createSessionToken(email) {
  const exp = Date.now() + SESSION_TTL_SEC * 1000;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString('base64url');
  return `${payload}.${hmac(`sess:${payload}`)}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  if (!safeEqual(sig, hmac(`sess:${payload}`))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.email || typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    return data.email;
  } catch {
    return null;
  }
}

export function parseCookies(req) {
  const raw = req.headers?.cookie || '';
  const out = {};
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  });
  return out;
}

export function getSessionEmail(req) {
  return verifySessionToken(parseCookies(req)[COOKIE_NAME]);
}

export function makeCookieHeader(req, value, maxAgeSec) {
  const proto = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim();
  const secure = IS_PROD || proto === 'https';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function getBaseUrl(req) {
  if (process.env.PUBLIC_ORIGIN) return process.env.PUBLIC_ORIGIN.replace(/\/+$/, '');
  const proto = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim() || (IS_PROD ? 'https' : 'http');
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host || 'localhost:4190';
  return `${proto}://${host}`;
}

export function isValidEmail(raw) {
  if (typeof raw !== 'string') return false;
  const clean = raw.trim().toLowerCase();
  return clean.length >= 5 && clean.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

export function sanitizeIdList(arr, max = 500) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (typeof item !== 'string') continue;
    const clean = item.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

export function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body)); } catch { return Promise.resolve({}); }
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > 64 * 1024) { reject(new Error('Body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

export function sendJson(res, status, data, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

export async function sendMagicEmail(toEmail, link) {
  if (!RESEND_API_KEY) {
    return { delivered: false, mode: 'missing-key' };
  }
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [toEmail],
      subject: 'Your sign-in link for Matte Archive',
      text: `Sign in to Matte Archive with this one-time link (expires in 15 minutes):\n\n${link}\n\nIf you didn't request this, you can safely ignore this email.`,
      html: `<div style="font-family:-apple-system,Inter,sans-serif;max-width:460px;margin:0 auto;padding:32px;color:#141416">
        <p style="font-size:15px;font-weight:600;letter-spacing:-0.02em;margin:0 0 12px">Matte Archive</p>
        <p style="font-size:14px;line-height:1.55;color:#55555c;margin:0 0 24px">Click below to sign in with your one-time magic link. It expires in 15 minutes and unlocks full 4K &amp; mobile downloads plus archive sync.</p>
        <a href="${link}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#141416;color:#ffffff;text-decoration:none;font-size:13px;font-weight:500">Sign in to Matte Archive</a>
        <p style="font-size:11px;color:#8a8a92;margin:28px 0 0">If you did not request this email, you can safely ignore it.</p>
      </div>`,
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Resend error (${resp.status}): ${errText.slice(0, 160)}`);
  }
  return { delivered: true, mode: 'email' };
}
