import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4190);
const HOST = process.env.HOST || '127.0.0.1';
const IS_PROD = process.env.NODE_ENV === 'production';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.MATTE_FROM_EMAIL || 'MATTE <auth@matte.local>';

const DIST_DIR = path.join(__dirname, 'dist');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'auth.json');
const SECRET_FILE = path.join(DATA_DIR, '.session-secret');

const MAGIC_TTL_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const COOKIE_NAME = 'matte_session';

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (fs.existsSync(SECRET_FILE)) return fs.readFileSync(SECRET_FILE, 'utf8').trim();
  const s = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, s, { mode: 0o600 });
  return s;
}
const SESSION_SECRET = loadSecret();

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return {
        tokens: parsed.tokens && typeof parsed.tokens === 'object' ? parsed.tokens : {},
        users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
        downloads: Array.isArray(parsed.downloads) ? parsed.downloads : [],
      };
    }
  } catch {}
  return { tokens: {}, users: {}, downloads: [] };
}

let db = loadDb();

function saveDb() {
  // Prune expired tokens before persisting
  const now = Date.now();
  for (const [hash, rec] of Object.entries(db.tokens)) {
    if (!rec || rec.expiresAt < now - 60_000) delete db.tokens[hash];
  }
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, DB_FILE);
}

// Simple sliding-window rate limiter (IP + email)
const rateBuckets = new Map();
function allowRate(key, limit, windowMs) {
  const now = Date.now();
  const arr = (rateBuckets.get(key) || []).filter((t) => t > now - windowMs);
  if (arr.length >= limit) {
    rateBuckets.set(key, arr);
    return false;
  }
  arr.push(now);
  rateBuckets.set(key, arr);
  return true;
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}

function sign(payload) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

function createSessionToken(email) {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data?.email || typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    return data.email;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  });
  return out;
}

function getSessionEmail(req) {
  const cookies = parseCookies(req);
  const email = verifySessionToken(cookies[COOKIE_NAME]);
  if (!email || !db.users[email]) return null;
  return email;
}

function isValidEmail(raw) {
  if (typeof raw !== 'string') return false;
  const clean = raw.trim().toLowerCase();
  if (clean.length < 5 || clean.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

function sanitizeIdList(arr, max = 500) {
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

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(payload);
}

function isLoopbackRequest(req) {
  const host = String(req.headers.host || '').split(':')[0];
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function getBaseUrl(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() || 'http';
  const host = req.headers.host || `localhost:${PORT}`;
  return process.env.PUBLIC_ORIGIN || `${proto}://${host}`;
}

function makeCookieHeader(req, value, maxAgeSec) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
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

async function sendMagicEmail(toEmail, link) {
  if (!RESEND_API_KEY) {
    console.log(`[MATTE AUTH - LOCAL DEV] Magic link for ${toEmail}:\n  ${link}\n`);
    return { delivered: false, mode: 'local-preview' };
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
        <p style="font-size:15px;font-weight:600;margin:0 0 12px">Matte Archive</p>
        <p style="font-size:14px;line-height:1.55;color:#55555c;margin:0 0 24px">Click below to sign in with your one-time magic link. This link expires in 15 minutes and can only be used once.</p>
        <a href="${link}" style="display:inline-block;padding:11px 22px;border-radius:999px;background:#141416;color:#ffffff;text-decoration:none;font-size:13px;font-weight:500">Sign in to Matte Archive</a>
        <p style="font-size:11px;color:#8a8a92;margin:28px 0 0">If you did not request this email, you can ignore it.</p>
      </div>`,
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Email provider error (${resp.status}): ${errText.slice(0, 120)}`);
  }
  return { delivered: true, mode: 'email' };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function serveStatic(req, res, pathname) {
  const safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.(\/|\\|$))+/, '');
  let target = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

  if (!target.startsWith(DIST_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(DIST_DIR, 'index.html');
  }
  if (!fs.existsSync(target)) {
    res.writeHead(404);
    return res.end('Build not found. Run npm run build first.');
  }

  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
  });
  fs.createReadStream(target)
    .on('error', () => {
      if (!res.headersSent) res.writeHead(404);
      res.end();
    })
    .pipe(res);
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = reqUrl;
  const method = req.method || 'GET';
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();

  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  try {
    // 1. Request magic link email
    if (method === 'POST' && pathname === '/api/auth/request') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      if (!isValidEmail(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' });
      }
      if (!allowRate(`ip:${ip}`, 12, 15 * 60_000) || !allowRate(`email:${email}`, 5, 15 * 60_000)) {
        return sendJson(res, 429, { error: 'Too many sign-in links requested. Please wait a few minutes.' });
      }

      const rawToken = crypto.randomBytes(32).toString('base64url');
      const tokenHash = sha256(rawToken);
      db.tokens[tokenHash] = {
        email,
        createdAt: Date.now(),
        expiresAt: Date.now() + MAGIC_TTL_MS,
        used: false,
      };
      saveDb();

      const magicLink = `${getBaseUrl(req)}/api/auth/verify?token=${encodeURIComponent(rawToken)}`;
      const delivery = await sendMagicEmail(email, magicLink);

      const response = {
        ok: true,
        email,
        mode: delivery.mode,
        expiresInMinutes: 15,
      };
      // Expose preview link ONLY in non-production loopback mode when no email provider is configured
      if (!RESEND_API_KEY && !IS_PROD && isLoopbackRequest(req)) {
        response.devMagicLink = magicLink;
      }
      return sendJson(res, 200, response);
    }

    // 2. Verify magic link token (single-use, SHA-256 hash lookup, sets HttpOnly cookie)
    if (method === 'GET' && pathname === '/api/auth/verify') {
      const rawToken = reqUrl.searchParams.get('token') || '';
      const wantsJson = String(req.headers.accept || '').includes('application/json');
      const tokenHash = sha256(rawToken);
      const record = db.tokens[tokenHash];

      if (!rawToken || !record || record.used || record.expiresAt < Date.now()) {
        if (wantsJson) {
          return sendJson(res, 400, { error: 'This magic link is invalid, expired, or has already been used.' });
        }
        res.writeHead(302, { Location: '/?auth=invalid' });
        return res.end();
      }

      // Single-use invalidation BEFORE issuing session cookie
      record.used = true;
      record.usedAt = Date.now();
      const email = record.email;
      if (!db.users[email]) {
        db.users[email] = {
          email,
          createdAt: Date.now(),
          lastSignInAt: Date.now(),
          favorites: [],
          myScreens: [],
          downloadCount: 0,
        };
      } else {
        db.users[email].lastSignInAt = Date.now();
      }
      saveDb();

      const sessionToken = createSessionToken(email);
      const cookie = makeCookieHeader(req, sessionToken, Math.floor(SESSION_TTL_MS / 1000));

      if (wantsJson) {
        return sendJson(
          res,
          200,
          { ok: true, user: db.users[email] },
          { 'Set-Cookie': cookie }
        );
      }
      res.writeHead(302, {
        'Set-Cookie': cookie,
        Location: '/?auth=success',
      });
      return res.end();
    }

    // 3. Get current authenticated session + synced library
    if (method === 'GET' && pathname === '/api/auth/me') {
      const email = getSessionEmail(req);
      if (!email) {
        return sendJson(res, 200, {
          authenticated: false,
          emailConfigured: Boolean(RESEND_API_KEY),
          user: null,
        });
      }
      const user = db.users[email];
      return sendJson(res, 200, {
        authenticated: true,
        emailConfigured: Boolean(RESEND_API_KEY),
        user: {
          email: user.email,
          createdAt: user.createdAt,
          favorites: user.favorites || [],
          myScreens: user.myScreens || [],
          downloadCount: user.downloadCount || 0,
        },
        stats: {
          registeredUsers: Object.keys(db.users).length,
          totalDownloads: db.downloads.length,
        },
      });
    }

    // 3b. Real public usage metrics (honest server-backed counts — zero fake numbers!)
    if (method === 'GET' && pathname === '/api/stats') {
      return sendJson(res, 200, {
        registeredUsers: Object.keys(db.users).length,
        totalDownloads: db.downloads.length,
      });
    }

    // 3c. Log authenticated download event (for tracking real active users & downloads)
    if (method === 'POST' && pathname === '/api/metrics/download') {
      const email = getSessionEmail(req);
      if (!email) {
        return sendJson(res, 401, { error: 'Sign in required to download.' });
      }
      const body = await readJsonBody(req);
      const itemId = String(body.itemId || 'unknown').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 80);
      const kind = String(body.kind || 'single').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      const dims = String(body.dims || '').replace(/[^0-9x]/g, '').slice(0, 24);
      db.downloads.push({
        email,
        itemId,
        kind,
        dims,
        at: Date.now(),
      });
      if (db.downloads.length > 10000) db.downloads = db.downloads.slice(-10000);
      db.users[email].downloadCount = (db.users[email].downloadCount || 0) + 1;
      db.users[email].lastDownloadAt = Date.now();
      saveDb();
      return sendJson(res, 200, {
        ok: true,
        userDownloads: db.users[email].downloadCount,
        totalDownloads: db.downloads.length,
        registeredUsers: Object.keys(db.users).length,
      });
    }

    // 4. Sync authenticated user's Saved wallpapers & My Screens
    if (method === 'PUT' && pathname === '/api/user/library') {
      const email = getSessionEmail(req);
      if (!email) {
        return sendJson(res, 401, { error: 'Not signed in.' });
      }
      const body = await readJsonBody(req);
      const user = db.users[email];
      if (body.favorites !== undefined) user.favorites = sanitizeIdList(body.favorites, 1620);
      if (body.myScreens !== undefined) user.myScreens = sanitizeIdList(body.myScreens, 32);
      user.updatedAt = Date.now();
      saveDb();
      return sendJson(res, 200, {
        ok: true,
        favorites: user.favorites,
        myScreens: user.myScreens,
      });
    }

    // 5. Logout
    if (method === 'POST' && pathname === '/api/auth/logout') {
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': makeCookieHeader(req, '', 0) }
      );
    }

    // Unknown API route
    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'API route not found.' });
    }

    // Static SPA + assets
    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error('[MATTE SERVER ERROR]', err);
    return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`MATTE server running at http://${HOST}:${PORT}`);
  console.log(
    RESEND_API_KEY
      ? `Magic-link email delivery: ENABLED via Resend (${FROM_EMAIL})`
      : 'Magic-link email delivery: LOCAL PREVIEW MODE (set RESEND_API_KEY for real inbox delivery)'
  );
});
