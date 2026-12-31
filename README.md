# Matte Archive

> Curated *light* for every screen — **1,612** ad-free, watermark-free wallpapers fitted to exact device pixels.

- **12 Flagship Raster Masters** + **1,600 True-Native Procedural Editions** (`20` distinct Canvas engines × `20` curated color harmonies × `4` aspect ratios: `16:9` Desktop 4K, `9:16` Phone, `21:9` Ultrawide, `4:3` Tablet).
- **Interactive Preview & Exact Fit:** Desktop, Lock Screen, Home Screen, and Dual Span mockups with draggable crop focus, brightness/blur controls, honest native-vs-upscaled notices, `My Screens (.zip)`, and `1600×900` Share My Setup X card export.
- **20×20 Procedural 4K Studio:** Generate deterministic native `4K` / `5K` / `21:9` / `4:3` / `iPhone` / `Pixel` PNGs directly from seed.
- **Free to Browse, Magic-Link Sign-In to Download:** Passwordless email magic-link auth (`server.mjs`) with SHA-256 hashed single-use tokens, `HttpOnly` signed session cookies, library sync, and real user/download tracking (`GET /api/stats`).

## Run locally

```bash
npm install
npm run build
npm start        # serves app + auth API at http://127.0.0.1:4190
```

For real inbox email delivery in production, set:

```bash
NODE_ENV=production
RESEND_API_KEY=re_xxxxxxxxx
MATTE_FROM_EMAIL="Matte Archive <auth@yourdomain.com>"
PUBLIC_ORIGIN=https://yourdomain.com
SESSION_SECRET=<random-32-byte-hex>
```

## Deploy on Vercel (Magic-Link Auth + Download Tracking)

This repo includes native Vercel Serverless Functions inside `api/` and `vercel.json` routing.

In **Vercel → Project → Settings → Environment Variables**, add:

| Variable | Required | Value |
|---|---|---|
| `RESEND_API_KEY` | Yes | Your Resend API key (`re_...`) for real magic-link emails |
| `MATTE_FROM_EMAIL` | Recommended | Verified sender, e.g. `Matte Archive <auth@yourdomain.com>` (defaults to `onboarding@resend.dev` for testing your own email) |
| `SESSION_SECRET` | Yes | Random 32+ character hex string for signing session & magic-link tokens |
| `UPSTASH_REDIS_REST_URL` | Recommended | From Vercel Marketplace → Upstash Redis (free tier) for persistent users, downloads & cross-device sync |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | Token paired with `UPSTASH_REDIS_REST_URL` |

> **Important:** Without a verified domain on Resend, Resend's default `onboarding@resend.dev` sender can only deliver to your own Resend account email. Verify a domain in Resend to send magic links to any user.

## Verify

```bash
npm run build
npm run test:auth
node scripts/verify-vercel-api.mjs
```

## Launch Film

Built with [`SiddDevZ/launch-video-skill`](https://github.com/SiddDevZ/launch-video-skill) — `launch-film/out/film.mp4` (`1920×1080`, `60 fps`, `14.07 s`).
