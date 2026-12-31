# MATTE — DESIGN.md

## Three Distinct Directions Explored
1. **Obsidian Exhibition Gallery *(Selected)*:** Deep neutral charcoal-black ground (`#09090A`), elevated matte plate (`#121214`), whisper 1px hairlines (`rgba(255,255,255,0.09)`), crisp warm ivory ink (`#F5F3EE`), and zero distracting neon. Makes **every wallpaper — true-black AMOLED, warm sandstone dawn, indigo watercolor, spectral paper — radiate like backlit transparency film on a museum wall.**
2. **Archival White Print Room *(Included as 1-click Light Gallery toggle)*:** Warm museum paper (`#F5F3EE`) with `#171715` graphite ink.
3. **Neon Synth Directory (Rejected):** Competes visually with the artwork itself.

## Typography
- **Editorial Title Serif:** `Instrument Serif` (restrained gallery titles on Daily Pick / Detail view)
- **Clean UI Sans:** `Inter` (`13px–14px` neutral chrome)
- **Spec / Resolution Mono:** `IBM Plex Mono` (`tabular-nums`: `1672 × 941`, `1206 × 2622`, `SEED 4219`, `#0C0C0D`)

## Core Experience Principles
- **The homepage IS the gallery** — zero giant SaaS marketing hero hiding the artwork.
- **Original aspect ratios respected** — desktop 16:9 and mobile 9:16 artworks sit cleanly in a balanced responsive masonry/editorial exhibition without harsh cropping.
- **Honest resolution badges** — explicitly distinguish **Native** pixel renders from **Upscaled** adaptations when exporting above a raster master's native size.
- **Zero ads, zero watermarks, zero mandatory login.**


---

## Live `vibrant.design` Visual Inspection — v2 Elevation (2026-12-31)

Captured live via headless Chromium CDP against `https://vibrant.design/` (`vib-01-top.png`, `vib-02-scroll.png`, `vib-03-deep.png`):

### Concrete Signals Observed
- **Surface:** Ultra-clean cool alabaster `#F7F7F8` (zero noise, zero glowing orbs, zero fake glass clutter).
- **Header:** Single ultra-slim `52px` sticky bar, crisp `1px` bottom hairline (`rgba(0,0,0,0.06)`), brand mark left, understated text nav links (`Websites  Best of X  Launch Videos  OG Images  Favourites`), right-aligned pill search with `Ctrl K` keycap hint, tiny circular icon buttons, single solid primary pill action.
- **Sub-bar:** Single horizontal non-wrapping pill strip (`Home`, category pills, subtle sliders/filter button & sort chip right-aligned).
- **Hero Integration (Key Breakthrough):** Column 1 top slot *inside* the 4-column masonry contains the calm `22px` title (`Design inspiration from the best of the internet`), 1 short subtitle, and 2 compact buttons (`Surprise me` + primary action). Result: **3.5 columns of artwork appear immediately above the fold at `y ≈ 108px`!**
- **Masonry Tiles:** Dense 4-column grid (`12px–14px` gutter, `10px–12px` radius, whisper `1px` hairline border). Zero heavy card footers competing with artwork! Subtle corner dot/badge + hover-only actions.
- **Deep Scroll Utility:** Floating bottom-left circular scroll-to-top button + subtle bottom frosted vignette.

### v2 Architecture — 332 Genuine Wallpapers
- **12 Flagship Raster Masters** (pinned prominently; honest native sizes `1672×941` / `941×1672` / `1376×768` / `1280×800`).
- **320 True Native 4K/5K Procedural Editions** = `10 genuinely distinct fine-art Canvas engines` × `16 curated color harmonies` × `2 orientations (desktop 16:9 & mobile 9:16)`.
  - Engines: `Noir Prism`, `Paper Folds`, `Ink Tide`, `Monolith Arch`, `Voronoi Glass`, `Topo Contour`, `Dune Horizon`, `Phyllotaxis`, `Orbital Halo`, `Silk Mesh`.
  - Every single edition lazily paints crisp thumbnails via `IntersectionObserver` + in-memory LRU cache (`ProceduralThumb.tsx`), AND exports **directly at exact native `3840×2160` / `5120×2880` / `1206×2622` / custom dimensions** with zero upscaling.
- Default exhibition theme switches to **Vibrant Light (`#F7F7F8`)** with instant toggle to **Obsidian OLED (`#09090A`)**.
