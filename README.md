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

## Verify

```bash
npm run build
npm run test:auth
```

## Launch Film

Built with [`SiddDevZ/launch-video-skill`](https://github.com/SiddDevZ/launch-video-skill) — `launch-film/out/film.mp4` (`1920×1080`, `60 fps`, `14.07 s`).
