export type ProceduralStyle =
  | 'noir-prism'
  | 'paper-folds'
  | 'ink-tide'
  | 'monolith-arch'
  | 'voronoi-glass'
  | 'topo-contour'
  | 'dune-horizon'
  | 'botanical-spiral'
  | 'orbital-halo'
  | 'silk-mesh'
  | 'alpine-mist'
  | 'starfield-drift'
  | 'bauhaus-grid'
  | 'horizon-glow'
  | 'ocean-caustics'
  | 'rain-bokeh'
  | 'botanical-frond'
  | 'wave-interference'
  | 'nordic-forest'
  | 'synth-grid';

export type FieldId =
  | 'abstract'
  | 'nature'
  | 'space'
  | 'architecture'
  | 'minimal'
  | 'photography';

export interface ProceduralEngineMeta {
  id: ProceduralStyle;
  label: string;
  shortLabel: string;
  field: FieldId;
  collection: 'midnight' | 'dream-atlas' | 'chromatic' | 'soft-worlds' | 'sculptural' | 'natural' | 'cosmic' | 'quiet-geometry';
  collectionLabel: string;
  description: string;
  tags: string[];
}

export const PROCEDURAL_ENGINES: ProceduralEngineMeta[] = [
  { id: 'noir-prism', label: 'Noir Prism', shortLabel: 'Prism', field: 'abstract', collection: 'midnight', collectionLabel: 'Midnight', description: 'Sculptural translucent glass waves with hairline specular edges floating across deep matte tone.', tags: ['glass', 'ribbon', 'wave', 'specular', 'minimal', 'abstract'] },
  { id: 'paper-folds', label: 'Paper Folds', shortLabel: 'Paper', field: 'abstract', collection: 'chromatic', collectionLabel: 'Chromatic Studies', description: 'Layered curved cotton-paper sheets casting soft directional contact shadows with subtle fiber texture.', tags: ['paper', 'folds', 'layered', 'tactile', 'shadow', 'craft'] },
  { id: 'ink-tide', label: 'Ink Tide', shortLabel: 'Ink', field: 'nature', collection: 'natural', collectionLabel: 'Natural Forms', description: 'Translucent watercolor wash tides blooming horizontally with a delicate gilded fractal shoreline edge.', tags: ['watercolor', 'ink', 'ocean', 'gold-leaf', 'wash', 'art'] },
  { id: 'monolith-arch', label: 'Monolith Arch', shortLabel: 'Arch', field: 'architecture', collection: 'dream-atlas', collectionLabel: 'Dream Atlas', description: 'Brutalist carved architectural arches framed against misty horizon light with calm mirror water reflections.', tags: ['architecture', 'arch', 'monolith', 'reflection', 'horizon'] },
  { id: 'voronoi-glass', label: 'Voronoi Glass', shortLabel: 'Glass', field: 'abstract', collection: 'sculptural', collectionLabel: 'Sculptural', description: 'Anti-aliased stained architectural crystal facets catching directional prism light along leaded seams.', tags: ['crystal', 'mosaic', 'voronoi', 'refracted', 'prism', 'stained'] },
  { id: 'topo-contour', label: 'Topo Contour', shortLabel: 'Contour', field: 'minimal', collection: 'quiet-geometry', collectionLabel: 'Quiet Geometry', description: 'Swiss cartographic elevation isolines derived from harmonic terrain fields with corner crosshairs.', tags: ['topographic', 'lines', 'map', 'swiss', 'minimal', 'grid'] },
  { id: 'dune-horizon', label: 'Dune Horizon', shortLabel: 'Dunes', field: 'nature', collection: 'dream-atlas', collectionLabel: 'Dream Atlas', description: 'Atmospheric dusk ridges stacked behind a quiet sun halo with soft optical depth scattering.', tags: ['dunes', 'desert', 'horizon', 'landscape', 'dawn', 'calm'] },
  { id: 'botanical-spiral', label: 'Phyllotaxis', shortLabel: 'Spiral', field: 'nature', collection: 'quiet-geometry', collectionLabel: 'Quiet Geometry', description: 'Golden-angle Fibonacci petal distribution printed cleanly with fine botanical symmetry.', tags: ['fibonacci', 'botanical', 'spiral', 'math', 'print', 'flower'] },
  { id: 'orbital-halo', label: 'Orbital Halo', shortLabel: 'Orbit', field: 'space', collection: 'cosmic', collectionLabel: 'Cosmic', description: 'Minimalist eclipse disc encircled by crisp elliptical hairline orbits and luminous atmospheric bloom.', tags: ['eclipse', 'orbit', 'cosmos', 'ring', 'planet', 'space'] },
  { id: 'silk-mesh', label: 'Silk Mesh', shortLabel: 'Silk', field: 'minimal', collection: 'chromatic', collectionLabel: 'Chromatic Studies', description: 'Multi-lobe optical pigment dispersion blended with translucent folds for clean icon readability.', tags: ['silk', 'soft', 'color', 'gradient', 'ambient', 'smooth'] },
  // 10 Brand-New Diverse Engines spanning Nature, Space, Architecture, Photography, Minimal & Optical Fields
  { id: 'alpine-mist', label: 'Alpine Mist', shortLabel: 'Alpine', field: 'nature', collection: 'natural', collectionLabel: 'Natural Forms', description: 'Layered jagged mountain peaks dissolving into pale morning valley fog beneath a calm sky.', tags: ['mountain', 'alpine', 'landscape', 'mist', 'fog', 'peaks', 'nature'] },
  { id: 'starfield-drift', label: 'Starfield Drift', shortLabel: 'Stars', field: 'space', collection: 'cosmic', collectionLabel: 'Cosmic', description: 'Deep-space star cluster with luminous Milky Way dust band, tiny constellations, and meteor streaks.', tags: ['stars', 'galaxy', 'nebula', 'night', 'astronomy', 'space', 'sky'] },
  { id: 'bauhaus-grid', label: 'Bauhaus Study', shortLabel: 'Bauhaus', field: 'architecture', collection: 'quiet-geometry', collectionLabel: 'Quiet Geometry', description: 'Balanced modernist geometric composition of quarter-arcs, blocks, and archival drafting rules.', tags: ['bauhaus', 'swiss', 'poster', 'graphic', 'modernist', 'architecture', 'design'] },
  { id: 'horizon-glow', label: 'Rothko Horizon', shortLabel: 'Horizon', field: 'minimal', collection: 'chromatic', collectionLabel: 'Chromatic Studies', description: 'Ultra-calm painterly atmospheric horizon bands with soft optical diffusion tailored for lock screens.', tags: ['rothko', 'minimal', 'horizon', 'calm', 'gradient', 'glow', 'clean'] },
  { id: 'ocean-caustics', label: 'Ocean Caustics', shortLabel: 'Caustics', field: 'nature', collection: 'natural', collectionLabel: 'Natural Forms', description: 'Refracted sunlight caustic ribbons rippling across translucent coastal water depths.', tags: ['water', 'ocean', 'caustics', 'pool', 'light', 'texture', 'sea'] },
  { id: 'rain-bokeh', label: 'Rain Bokeh', shortLabel: 'Bokeh', field: 'photography', collection: 'midnight', collectionLabel: 'Midnight', description: 'Cinematic shallow-depth-of-field city light orbs softened behind vertical rain-streaked glass.', tags: ['bokeh', 'rain', 'city', 'night', 'blur', 'lens', 'photography', 'lights'] },
  { id: 'botanical-frond', label: 'Botanical Frond', shortLabel: 'Frond', field: 'nature', collection: 'soft-worlds', collectionLabel: 'Soft Worlds', description: 'Delicate curved fern and leaf silhouettes casting quiet botanical shadows across textured paper.', tags: ['leaf', 'fern', 'plant', 'botanical', 'shadow', 'japanese', 'organic'] },
  { id: 'wave-interference', label: 'Moiré Ripples', shortLabel: 'Moiré', field: 'minimal', collection: 'sculptural', collectionLabel: 'Sculptural', description: 'Dual-node concentric harmonic interference rings creating hypnotic precision optical curves.', tags: ['moire', 'optical', 'ripples', 'rings', 'physics', 'wave', 'minimal'] },
  { id: 'nordic-forest', label: 'Nordic Pines', shortLabel: 'Pines', field: 'nature', collection: 'soft-worlds', collectionLabel: 'Soft Worlds', description: 'Receding atmospheric conifer treeline ridges layered in misty Scandinavian twilight.', tags: ['forest', 'trees', 'pine', 'nordic', 'mist', 'twilight', 'landscape'] },
  { id: 'synth-grid', label: 'Solar Grid', shortLabel: 'Solar', field: 'architecture', collection: 'cosmic', collectionLabel: 'Cosmic', description: 'Refined architectural perspective plane vanishing toward a sliced twilight geometric sun.', tags: ['grid', 'perspective', 'retro', 'horizon', 'sun', 'geometry', 'minimal'] },
];

export interface ProceduralPalette {
  id: string;
  name: string;
  bg: string;
  colors: [string, string, string, string];
  isDark: boolean;
  isAmoled?: boolean;
  colorFamily: string[];
}

export const PROC_PALETTES: ProceduralPalette[] = [
  { id: 'obsidian-amber', name: 'Obsidian Amber', bg: '#040405', colors: ['#d48d3a', '#4a5a78', '#f2cb8a', '#261d17'], isDark: true, isAmoled: true, colorFamily: ['black', 'amber'] },
  { id: 'spectral-plum', name: 'Spectral Plum', bg: '#220918', colors: ['#d93e5c', '#e67e22', '#c8cf32', '#6b2c70'], isDark: true, colorFamily: ['magenta', 'amber', 'violet'] },
  { id: 'salt-dawn', name: 'Salt Dawn', bg: '#efe2dc', colors: ['#c29ab8', '#e5a780', '#7c88a1', '#faf2ec'], isDark: false, colorFamily: ['ivory', 'amber'] },
  { id: 'indigo-paper', name: 'Indigo Paper', bg: '#f4eee2', colors: ['#0e3b82', '#3588aa', '#d4b46c', '#1c2b4a'], isDark: false, colorFamily: ['indigo', 'ivory'] },
  { id: 'forest-noir', name: 'Forest Noir', bg: '#070e0b', colors: ['#4a8262', '#d8ef4e', '#1d4034', '#cbe8c8'], isDark: true, isAmoled: true, colorFamily: ['black', 'sage'] },
  { id: 'cobalt-night', name: 'Cobalt Night', bg: '#050814', colors: ['#2955b8', '#9ec8ff', '#e0a96d', '#142147'], isDark: true, isAmoled: true, colorFamily: ['indigo', 'black'] },
  { id: 'sakura-dusk', name: 'Sakura Dusk', bg: '#241825', colors: ['#e7a3b7', '#9c78a8', '#f5d4c8', '#523454'], isDark: true, colorFamily: ['violet', 'magenta'] },
  { id: 'celadon-mist', name: 'Celadon Mist', bg: '#e6ece8', colors: ['#6f9086', '#a8bcae', '#3f5b55', '#f3f6f2'], isDark: false, colorFamily: ['sage', 'ivory'] },
  { id: 'ginkgo-gold', name: 'Ginkgo Gold', bg: '#f4ebd4', colors: ['#c89122', '#7a5a26', '#ebd17c', '#3d3326'], isDark: false, colorFamily: ['amber', 'ivory'] },
  { id: 'basalt-slate', name: 'Basalt Slate', bg: '#101215', colors: ['#525864', '#9aa2af', '#2d3138', '#d5dae2'], isDark: true, isAmoled: true, colorFamily: ['black'] },
  { id: 'terracotta-clay', name: 'Terracotta Clay', bg: '#eee3d8', colors: ['#b85e43', '#d99573', '#6b473a', '#f7ede3'], isDark: false, colorFamily: ['amber', 'ivory'] },
  { id: 'moss-cotton', name: 'Moss Cotton', bg: '#f1efe6', colors: ['#5d7244', '#9eb078', '#2f3a24', '#d8d5c2'], isDark: false, colorFamily: ['sage', 'ivory'] },
  { id: 'silver-fog', name: 'Silver Fog', bg: '#eceef1', colors: ['#7d8796', '#b7c0cc', '#3f4652', '#ffffff'], isDark: false, colorFamily: ['ivory'] },
  { id: 'espresso-bone', name: 'Espresso Bone', bg: '#17110e', colors: ['#c5a98e', '#7a523c', '#ede4d8', '#3c2a20'], isDark: true, colorFamily: ['black', 'amber'] },
  { id: 'fjord-ice', name: 'Fjord Ice', bg: '#dde7ee', colors: ['#356585', '#7ba7c2', '#1d3c52', '#f2f7fa'], isDark: false, colorFamily: ['indigo', 'ivory'] },
  { id: 'vermilion-silk', name: 'Vermilion Silk', bg: '#1a0909', colors: ['#d63a2f', '#f0894a', '#f4d3b0', '#591616'], isDark: true, colorFamily: ['magenta', 'amber'] },
  // 4 New Curated Harmonies (20 total!)
  { id: 'kyoto-matcha', name: 'Kyoto Matcha', bg: '#efede4', colors: ['#5c6f46', '#9caf7f', '#2d3126', '#d9cfba'], isDark: false, colorFamily: ['sage', 'ivory'] },
  { id: 'aurora-borealis', name: 'Aurora Void', bg: '#050b0e', colors: ['#2dd4bf', '#6ee7b7', '#818cf8', '#0f303c'], isDark: true, isAmoled: true, colorFamily: ['sage', 'indigo', 'black'] },
  { id: 'sandstone-dusk', name: 'Sandstone Dusk', bg: '#21181c', colors: ['#e09f7d', '#c46f6b', '#5e4f66', '#f4dcc9'], isDark: true, colorFamily: ['amber', 'magenta', 'violet'] },
  { id: 'blueprint-draft', name: 'Blueprint Cyan', bg: '#0b2545', colors: ['#e6f0fa', '#6ca4d9', '#1e4b82', '#9ec9f5'], isDark: true, colorFamily: ['indigo'] },
];

export interface ProceduralConfig {
  style: ProceduralStyle;
  paletteId: string;
  seed: number;
  grain: number; // 0..1
  density: number; // 0.3..1.5
  minimal: boolean;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function fieldValue(
  nx: number,
  ny: number,
  waves: Array<{ fx: number; fy: number; ph: number; amp: number }>
): number {
  let sum = 0;
  for (let i = 0; i < waves.length; i++) {
    const wv = waves[i];
    sum += Math.sin(nx * wv.fx + ny * wv.fy + wv.ph) * wv.amp;
  }
  return sum;
}

/**
 * Renders TRUE NATIVE pixel-perfect artwork directly onto a Canvas at ANY requested size
 * (up to 5120×2880 / 3840×2160 / 3440×1440 / 2732×2048 / 1206×2622) — zero upscaling!
 */
export function renderProceduralWallpaper(
  canvas: HTMLCanvasElement,
  cfg: ProceduralConfig
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const pal = PROC_PALETTES.find((p) => p.id === cfg.paletteId) ?? PROC_PALETTES[0];
  const rand = mulberry32(cfg.seed);
  const minD = Math.min(w, h);

  ctx.save();
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);

  if (cfg.style === 'silk-mesh') {
    const lobes = cfg.minimal ? 5 : Math.round(7 + cfg.density * 5);
    for (let i = 0; i < lobes; i++) {
      const cx = w * (0.06 + rand() * 0.88);
      const cy = h * (0.06 + rand() * 0.88);
      const rad = Math.max(w, h) * (0.36 + rand() * 0.44);
      const g = ctx.createRadialGradient(cx, cy, rad * 0.03, cx, cy, rad);
      const c = pal.colors[i % pal.colors.length];
      g.addColorStop(0, hexToRgba(c, pal.isDark ? 0.86 : 0.82));
      g.addColorStop(0.45, hexToRgba(c, pal.isDark ? 0.36 : 0.42));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.globalCompositeOperation = pal.isDark ? 'screen' : 'multiply';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalCompositeOperation = 'source-over';
    const foldCount = cfg.minimal ? 1 : 2;
    for (let f = 0; f < foldCount; f++) {
      const y0 = h * (0.28 + rand() * 0.42);
      const y1 = h * (0.22 + rand() * 0.54);
      const c = pal.colors[(f + 2) % pal.colors.length];
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, y0);
      ctx.bezierCurveTo(w * 0.32, y0 - h * 0.18, w * 0.68, y1 + h * 0.18, w, y1);
      ctx.lineTo(w, h);
      ctx.closePath();
      const vg = ctx.createLinearGradient(0, Math.min(y0, y1) - h * 0.15, 0, h);
      vg.addColorStop(0, hexToRgba(c, pal.isDark ? 0.22 : 0.3));
      vg.addColorStop(1, hexToRgba(pal.bg, 0));
      ctx.fillStyle = vg;
      ctx.fill();
    }
  } else if (cfg.style === 'noir-prism') {
    const ribbonCount = cfg.minimal ? 4 : Math.round(6 + cfg.density * 5);
    for (let i = 0; i < ribbonCount; i++) {
      const baseY = h * (0.16 + (i / ribbonCount) * 0.72);
      const amp = h * (0.055 + rand() * 0.11);
      const freq = 1.2 + rand() * 2.1;
      const phase = rand() * Math.PI * 2;
      const col = pal.colors[i % pal.colors.length];
      ctx.beginPath();
      ctx.moveTo(-20, h + 20);
      const step = Math.max(6, Math.round(w / 110));
      for (let x = -20; x <= w + 20; x += step) {
        const t = x / w;
        const y = baseY + Math.sin(t * Math.PI * freq + phase) * amp + Math.cos(t * Math.PI * (freq * 1.9) - phase * 0.5) * amp * 0.24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 20, h + 20);
      ctx.closePath();
      const fillG = ctx.createLinearGradient(0, baseY - amp, 0, baseY + h * 0.38);
      fillG.addColorStop(0, hexToRgba(col, pal.isDark ? 0.32 : 0.36));
      fillG.addColorStop(0.24, hexToRgba(col, pal.isDark ? 0.08 : 0.12));
      fillG.addColorStop(1, pal.bg);
      ctx.fillStyle = fillG;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(col, pal.isDark ? 0.8 : 0.55);
      ctx.lineWidth = Math.max(0.9, w / 850);
      ctx.stroke();
    }
  } else if (cfg.style === 'paper-folds') {
    const sheetCount = cfg.minimal ? 4 : Math.round(5 + cfg.density * 5);
    const vertical = rand() > 0.42;
    for (let i = 0; i < sheetCount; i++) {
      const col = pal.colors[i % pal.colors.length];
      const frac = 0.14 + (i / sheetCount) * 0.78;
      const p1 = (rand() - 0.5) * 0.24;
      const p2 = (rand() - 0.5) * 0.24;
      const bend = (rand() - 0.5) * 0.3;
      ctx.save();
      ctx.shadowColor = pal.isDark ? 'rgba(0,0,0,0.58)' : 'rgba(18,16,14,0.18)';
      ctx.shadowBlur = minD * 0.08;
      ctx.shadowOffsetX = vertical ? minD * 0.014 : 0;
      ctx.shadowOffsetY = vertical ? 0 : -minD * 0.012;
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(w + 20, -20);
        ctx.lineTo(w * frac + w * p1, -20);
        ctx.bezierCurveTo(w * (frac + bend), h * 0.33, w * (frac - bend * 0.7), h * 0.68, w * frac + w * p2, h + 20);
        ctx.lineTo(w + 20, h + 20);
      } else {
        ctx.moveTo(-20, h + 20);
        ctx.lineTo(-20, h * frac + h * p1);
        ctx.bezierCurveTo(w * 0.33, h * (frac + bend), w * 0.67, h * (frac - bend * 0.7), w + 20, h * frac + h * p2);
        ctx.lineTo(w + 20, h + 20);
      }
      ctx.closePath();
      const g = vertical ? ctx.createLinearGradient(w * frac, 0, w, 0) : ctx.createLinearGradient(0, h * frac, 0, h);
      g.addColorStop(0, hexToRgba(col, pal.isDark ? 0.94 : 0.92));
      g.addColorStop(0.55, hexToRgba(col, pal.isDark ? 0.74 : 0.78));
      g.addColorStop(1, hexToRgba(pal.bg, 0.96));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = pal.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.58)';
      ctx.lineWidth = Math.max(0.8, minD / 720);
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(w * frac + w * p1, -10);
        ctx.bezierCurveTo(w * (frac + bend), h * 0.33, w * (frac - bend * 0.7), h * 0.68, w * frac + w * p2, h + 10);
      } else {
        ctx.moveTo(-10, h * frac + h * p1);
        ctx.bezierCurveTo(w * 0.33, h * (frac + bend), w * 0.67, h * (frac - bend * 0.7), w + 10, h * frac + h * p2);
      }
      ctx.stroke();
    }
  } else if (cfg.style === 'ink-tide') {
    const washCount = cfg.minimal ? 4 : Math.round(5 + cfg.density * 4);
    const freqA = 1.6 + rand() * 1.4;
    const freqB = 3.2 + rand() * 2.2;
    const phBase = rand() * Math.PI * 2;
    const steps = 110;
    for (let i = 0; i < washCount; i++) {
      const col = pal.colors[i % pal.colors.length];
      const level = 0.24 + (i / washCount) * 0.66;
      const amp = h * (0.045 + rand() * 0.055);
      const ph = phBase + i * 0.55;
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        ctx.moveTo(-20, h + 20);
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = t * (w + 40) - 20;
          const y = h * level + Math.sin(t * Math.PI * freqA + ph) * amp + Math.cos(t * Math.PI * freqB + ph * 1.3) * amp * 0.35 + Math.sin(t * Math.PI * 11 + ph * 2.1) * amp * 0.08 - pass * (minD * 0.006);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w + 20, h + 20);
        ctx.closePath();
        if (pass === 0) {
          ctx.fillStyle = hexToRgba(col, 0.22);
          ctx.fill();
        } else {
          const grad = ctx.createLinearGradient(0, h * level - amp, 0, h * Math.min(1, level + 0.32));
          grad.addColorStop(0, hexToRgba(col, pal.isDark ? 0.85 : 0.78));
          grad.addColorStop(0.7, hexToRgba(col, pal.isDark ? 0.52 : 0.42));
          grad.addColorStop(1, hexToRgba(col, 0.14));
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = i === 1 || i === Math.floor(washCount * 0.65) ? hexToRgba(pal.colors[2], 0.82) : hexToRgba(col, 0.35);
          ctx.lineWidth = i === 1 || i === Math.floor(washCount * 0.65) ? Math.max(1.2, minD / 420) : Math.max(0.7, minD / 800);
          ctx.stroke();
        }
      }
    }
  } else if (cfg.style === 'monolith-arch') {
    const horizonY = h * (0.58 + (rand() - 0.5) * 0.08);
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, pal.colors[2]);
    sky.addColorStop(0.55, pal.colors[1]);
    sky.addColorStop(1, pal.bg);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 2);
    const sunX = w * (0.28 + rand() * 0.44);
    const sunY = horizonY * (0.36 + rand() * 0.25);
    const sunR = minD * 0.085;
    const sg = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR * 2.5);
    sg.addColorStop(0, pal.isDark ? hexToRgba(pal.colors[2], 0.92) : 'rgba(255,252,244,0.96)');
    sg.addColorStop(0.45, hexToRgba(pal.colors[0], 0.32));
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
    ctx.fill();
    const archCenterX = w * (0.38 + rand() * 0.24);
    const archW = minD * (0.44 + rand() * 0.14);
    const archH = horizonY * (0.76 + rand() * 0.12);
    const innerR = archW * 0.28;
    const sideChoice = rand() > 0.5;
    const drawMonolith = (flip: number) => {
      ctx.save();
      ctx.translate(archCenterX, horizonY);
      ctx.scale(1, flip);
      const pillarGrad = ctx.createLinearGradient(-archW / 2, -archH, archW / 2, 0);
      pillarGrad.addColorStop(0, pal.colors[3]);
      pillarGrad.addColorStop(0.58, pal.colors[0]);
      pillarGrad.addColorStop(1, pal.colors[1]);
      ctx.fillStyle = pillarGrad;
      ctx.beginPath();
      ctx.rect(-archW / 2, -archH, archW, archH);
      ctx.moveTo(innerR, 0);
      ctx.lineTo(innerR, -archH * 0.44);
      ctx.arc(0, -archH * 0.44, innerR, 0, Math.PI, true);
      ctx.lineTo(-innerR, 0);
      ctx.closePath();
      ctx.fill('evenodd');
      ctx.fillStyle = hexToRgba(pal.colors[3], 0.72);
      ctx.fillRect(sideChoice ? archW * 0.52 : -archW * 0.92, -archH * 0.58, archW * 0.36, archH * 0.58);
      ctx.strokeStyle = hexToRgba(pal.colors[2], 0.28);
      ctx.lineWidth = Math.max(1, minD / 600);
      ctx.strokeRect(-archW / 2, -archH, archW, archH);
      ctx.restore();
    };
    drawMonolith(1);
    const water = ctx.createLinearGradient(0, horizonY, 0, h);
    water.addColorStop(0, hexToRgba(pal.colors[1], 0.46));
    water.addColorStop(0.5, hexToRgba(pal.bg, 0.72));
    water.addColorStop(1, pal.bg);
    ctx.fillStyle = water;
    ctx.fillRect(0, horizonY, w, h - horizonY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, w, h - horizonY);
    ctx.clip();
    ctx.globalAlpha = 0.42;
    drawMonolith(-0.72);
    ctx.restore();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = pal.isDark ? '#ffffff' : pal.colors[3];
    const rippleCount = Math.round(14 + cfg.density * 14);
    for (let r = 0; r < rippleCount; r++) {
      const ry = horizonY + ((r + 1) / rippleCount) * (h - horizonY);
      const len = w * (0.14 + rand() * 0.36);
      const rx = rand() * (w - len);
      ctx.lineWidth = Math.max(0.6, (r / rippleCount) * (minD / 420));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + len, ry);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (cfg.style === 'voronoi-glass') {
    const cellCount = cfg.minimal ? 11 : Math.round(14 + cfg.density * 12);
    const pts: Array<{ x: number; y: number; color: string; shade: number }> = [];
    for (let i = 0; i < cellCount; i++) {
      pts.push({ x: rand(), y: rand(), color: pal.colors[i % pal.colors.length], shade: 0.7 + rand() * 0.45 });
    }
    const gw = Math.min(540, Math.max(280, Math.round(w * 0.75)));
    const gh = Math.max(220, Math.round((gw * h) / w));
    const off = document.createElement('canvas');
    off.width = gw;
    off.height = gh;
    const octx = off.getContext('2d')!;
    const img = octx.createImageData(gw, gh);
    const data = img.data;
    const rgbs = pts.map((p) => {
      const n = parseInt(p.color.replace('#', ''), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    });
    const bn = parseInt(pal.bg.replace('#', ''), 16);
    const brgb = [(bn >> 16) & 255, (bn >> 8) & 255, bn & 255];
    const seamRgb = pal.isDark
      ? [Math.min(255, brgb[0] + 68), Math.min(255, brgb[1] + 68), Math.min(255, brgb[2] + 76)]
      : [Math.max(0, brgb[0] - 12), Math.max(0, brgb[1] - 10), Math.max(0, brgb[2] - 8)];
    const aspect = w / Math.max(1, h);
    const seamHalf = 0.0052;
    const aaSpan = 0.0045;
    for (let py = 0; py < gh; py++) {
      const ny = py / gh;
      for (let px = 0; px < gw; px++) {
        const nx = (px / gw) * aspect;
        let d1 = 999, d2 = 999, best = 0;
        for (let i = 0; i < pts.length; i++) {
          const dx = nx - pts[i].x * aspect;
          const dy = ny - pts[i].y;
          const d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; d1 = d; best = i; }
          else if (d < d2) { d2 = d; }
        }
        const sd1 = Math.sqrt(d1);
        const edge = Math.sqrt(d2) - sd1;
        const t = Math.max(0, Math.min(1, (edge - seamHalf) / aaSpan));
        const smooth = t * t * (3 - 2 * t);
        const innerGlow = Math.max(0, 1 - sd1 * 2.1);
        const mix = 0.28 + pts[best].shade * 0.44 + innerGlow * 0.22;
        const col = rgbs[best];
        const idx = (py * gw + px) * 4;
        data[idx] = Math.round(seamRgb[0] * (1 - smooth) + (brgb[0] * (1 - mix) + col[0] * mix) * smooth);
        data[idx + 1] = Math.round(seamRgb[1] * (1 - smooth) + (brgb[1] * (1 - mix) + col[1] * mix) * smooth);
        data[idx + 2] = Math.round(seamRgb[2] * (1 - smooth) + (brgb[2] * (1 - mix) + col[2] * mix) * smooth);
        data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, 0, 0, w, h);
    const sheen = ctx.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, pal.isDark ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.08)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
  } else if (cfg.style === 'topo-contour') {
    const waves = Array.from({ length: 5 }, () => ({ fx: 2.2 + rand() * 5.2, fy: 2.2 + rand() * 5.2, ph: rand() * Math.PI * 2, amp: 0.35 + rand() * 0.75 }));
    const cols = 100;
    const rows = Math.max(58, Math.round((cols * h) / w));
    const grid = new Float32Array((cols + 1) * (rows + 1));
    let minV = Infinity, maxV = -Infinity;
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const v = fieldValue(c / cols, r / rows, waves);
        grid[r * (cols + 1) + c] = v;
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
    }
    const levels = cfg.minimal ? 8 : Math.round(10 + cfg.density * 10);
    const dx = w / cols, dy = h / rows;
    const interp = (a: number, b: number, iso: number) => (iso - a) / (b - a || 1e-6);
    for (let lv = 1; lv < levels; lv++) {
      const iso = minV + (lv / levels) * (maxV - minV);
      const isMajor = lv % 4 === 0;
      ctx.beginPath();
      ctx.strokeStyle = isMajor ? pal.colors[0] : pal.colors[1];
      ctx.globalAlpha = isMajor ? 0.88 : 0.42;
      ctx.lineWidth = isMajor ? Math.max(1.3, minD / 420) : Math.max(0.7, minD / 820);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tl = grid[r * (cols + 1) + c], tr = grid[r * (cols + 1) + c + 1];
          const br = grid[(r + 1) * (cols + 1) + c + 1], bl = grid[(r + 1) * (cols + 1) + c];
          const pts: Array<[number, number]> = [];
          if ((tl < iso) !== (tr < iso)) pts.push([(c + interp(tl, tr, iso)) * dx, r * dy]);
          if ((tr < iso) !== (br < iso)) pts.push([(c + 1) * dx, (r + interp(tr, br, iso)) * dy]);
          if ((br < iso) !== (bl < iso)) pts.push([(c + interp(bl, br, iso)) * dx, (r + 1) * dy]);
          if ((bl < iso) !== (tl < iso)) pts.push([c * dx, (r + interp(tl, bl, iso)) * dy]);
          if (pts.length >= 2) {
            ctx.moveTo(pts[0][0], pts[0][1]);
            ctx.lineTo(pts[1][0], pts[1][1]);
            if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
          }
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = hexToRgba(pal.colors[0], 0.35);
    ctx.lineWidth = Math.max(0.8, minD / 720);
    const pad = minD * 0.06, arm = minD * 0.025;
    [[pad, pad], [w - pad, pad], [pad, h - pad], [w - pad, h - pad]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.moveTo(cx - arm, cy); ctx.lineTo(cx + arm, cy); ctx.moveTo(cx, cy - arm); ctx.lineTo(cx, cy + arm); ctx.stroke();
    });
  } else if (cfg.style === 'dune-horizon') {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    sky.addColorStop(0, pal.colors[2]); sky.addColorStop(0.55, pal.colors[1]); sky.addColorStop(1, pal.colors[0]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const sx = w * (0.28 + rand() * 0.44), sy = h * (0.26 + rand() * 0.16), sr = minD * 0.11;
    const sunG = ctx.createRadialGradient(sx, sy, sr * 0.1, sx, sy, sr * 2.5);
    sunG.addColorStop(0, '#fffaf0'); sunG.addColorStop(0.45, hexToRgba(pal.colors[2], 0.42)); sunG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(sx, sy, sr * 2.5, 0, Math.PI * 2); ctx.fill();
    const layers = cfg.minimal ? 3 : 6;
    for (let l = 0; l < layers; l++) {
      const yBase = h * (0.43 + (l / layers) * 0.44), amp = h * (0.04 + (layers - l) * 0.015), phase = rand() * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += Math.max(8, Math.round(w / 100))) {
        ctx.lineTo(x, yBase + Math.sin((x / w) * Math.PI * (1.8 + l * 0.3) + phase) * amp + Math.cos((x / w) * Math.PI * 4.2 + phase) * amp * 0.25);
      }
      ctx.lineTo(w, h); ctx.closePath();
      ctx.fillStyle = l === layers - 1 ? pal.bg : pal.colors[l % pal.colors.length];
      ctx.globalAlpha = 0.24 + (l / layers) * 0.72;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (cfg.style === 'botanical-spiral') {
    const cx = w / 2, cy = h / 2, count = cfg.minimal ? 220 : Math.round(440 * cfg.density);
    const angleStep = ((137.508 + (rand() - 0.5) * 1.4) * Math.PI) / 180;
    const spread = minD * 0.02;
    for (let i = 0; i < count; i++) {
      const a = i * angleStep, r = spread * Math.sqrt(i);
      const sz = (minD / 640) * (2.6 + (i / count) * 11.5);
      ctx.fillStyle = pal.colors[i % pal.colors.length];
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sz * 1.38, sz * 0.62, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (cfg.style === 'orbital-halo') {
    const cx = w * 0.5, cy = h * 0.5;
    const halo = ctx.createRadialGradient(cx, cy, minD * 0.14, cx, cy, minD * 0.54);
    halo.addColorStop(0, hexToRgba(pal.colors[0], 0.7)); halo.addColorStop(0.5, hexToRgba(pal.colors[1], 0.22)); halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, minD * 0.54, 0, Math.PI * 2); ctx.fill();
    const ringCount = cfg.minimal ? 2 : 5;
    for (let i = 0; i < ringCount; i++) {
      ctx.strokeStyle = pal.colors[i % pal.colors.length];
      ctx.globalAlpha = 0.42 - i * 0.055;
      ctx.lineWidth = Math.max(1, minD / 780);
      ctx.beginPath();
      ctx.ellipse(cx, cy, minD * (0.28 + i * 0.075), minD * (0.28 + i * 0.075) * (0.34 + (i % 2) * 0.28), i * 0.45 + rand() * 0.6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = pal.bg; ctx.beginPath(); ctx.arc(cx, cy, minD * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (cfg.style === 'alpine-mist') {
    // Layered jagged mountain ranges shrouded in glowing atmospheric valley mist
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    sky.addColorStop(0, pal.bg);
    sky.addColorStop(0.65, hexToRgba(pal.colors[1], pal.isDark ? 0.45 : 0.6));
    sky.addColorStop(1, hexToRgba(pal.colors[2], 0.75));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    // Moon or dawn sun disc
    const mx = w * (0.25 + rand() * 0.5), my = h * (0.22 + rand() * 0.14), mr = minD * 0.068;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.1, mx, my, mr * 2.8);
    mg.addColorStop(0, pal.isDark ? '#fff7e8' : '#ffffff');
    mg.addColorStop(0.32, hexToRgba(pal.colors[2], 0.45));
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2); ctx.fill();

    const rangeCount = cfg.minimal ? 4 : 6;
    for (let l = 0; l < rangeCount; l++) {
      const t = l / (rangeCount - 1);
      const base = h * (0.4 + t * 0.44);
      const segs = 14 + l * 4;
      const pts: Array<[number, number]> = [];
      let prev = base;
      const ph = rand() * Math.PI * 2;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const x = u * w;
        const envelope = Math.sin(u * Math.PI * (1.2 + l * 0.28) + ph) * 0.5 + 0.5;
        const ridge = Math.abs(Math.sin(u * Math.PI * (3 + l) + ph)) * 0.65 + rand() * 0.25;
        const peak = (envelope * 0.6 + ridge * 0.4) * h * (0.18 - t * 0.06);
        const y = base - peak + (prev - base) * 0.35;
        prev = y;
        pts.push([x, y]);
      }
      ctx.beginPath();
      ctx.moveTo(0, h);
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(w, h);
      ctx.closePath();
      const fillC = l === rangeCount - 1 ? (pal.isDark ? pal.bg : pal.colors[3]) : pal.colors[l % pal.colors.length];
      const mGrad = ctx.createLinearGradient(0, base - h * 0.16, 0, Math.min(h, base + h * 0.24));
      mGrad.addColorStop(0, hexToRgba(fillC, 0.56 + t * 0.42));
      mGrad.addColorStop(1, hexToRgba(pal.bg, 0.16 + t * 0.66));
      ctx.fillStyle = mGrad;
      ctx.fill();

      // Delicate sunlit rim along crest
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.strokeStyle = hexToRgba(pal.isDark ? pal.colors[2] : '#ffffff', 0.22 - t * 0.1);
      ctx.lineWidth = Math.max(0.8, minD / 680);
      ctx.stroke();

      // Soft valley mist veil
      const fog = ctx.createLinearGradient(0, base - h * 0.04, 0, base + h * 0.1);
      fog.addColorStop(0, 'rgba(255,255,255,0)');
      fog.addColorStop(0.5, pal.isDark ? hexToRgba(pal.colors[2], 0.12) : 'rgba(255,252,248,0.36)');
      fog.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, base - h * 0.04, w, h * 0.14);
    }
  } else if (cfg.style === 'starfield-drift') {
    // Deep-space Milky Way dust band + crisp star cluster + delicate shooting stars
    const nebulaAngle = (rand() - 0.5) * 0.9;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(nebulaAngle);
    for (let b = 0; b < 5; b++) {
      const gx = (rand() - 0.5) * w * 0.9;
      const gy = (rand() - 0.5) * h * 0.22;
      const gr = Math.max(w, h) * (0.28 + rand() * 0.24);
      const ng = ctx.createRadialGradient(gx, gy, gr * 0.05, gx, gy, gr);
      ng.addColorStop(0, hexToRgba(pal.colors[b % pal.colors.length], pal.isDark ? 0.34 : 0.26));
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ng;
      ctx.beginPath(); ctx.ellipse(gx, gy, gr * 1.4, gr * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const starCount = Math.round((cfg.minimal ? 160 : 380) * cfg.density);
    for (let i = 0; i < starCount; i++) {
      const sx = rand() * w;
      const sy = rand() * h;
      const sz = Math.pow(rand(), 3) * (minD / 160) + (minD / 900);
      const col = i % 9 === 0 ? pal.colors[2] : i % 7 === 0 ? pal.colors[1] : (pal.isDark ? '#ffffff' : pal.colors[3]);
      ctx.globalAlpha = 0.25 + Math.pow(rand(), 1.5) * 0.75;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(sx, sy, sz, 0, Math.PI * 2); ctx.fill();
      if (sz > minD / 290) {
        // Subtle 4-point diffraction sparkle on hero stars
        ctx.strokeStyle = hexToRgba(col, 0.55);
        ctx.lineWidth = Math.max(0.6, minD / 900);
        const len = sz * 4.5;
        ctx.beginPath();
        ctx.moveTo(sx - len, sy); ctx.lineTo(sx + len, sy);
        ctx.moveTo(sx, sy - len); ctx.lineTo(sx, sy + len);
        ctx.stroke();
      }
    }
    // Delicate meteor streaks
    ctx.globalAlpha = 1;
    const meteors = cfg.minimal ? 1 : 2;
    for (let m = 0; m < meteors; m++) {
      const x1 = w * (0.15 + rand() * 0.65);
      const y1 = h * (0.1 + rand() * 0.45);
      const dx = minD * (0.16 + rand() * 0.14);
      const dy = dx * (0.42 + rand() * 0.25);
      const mg = ctx.createLinearGradient(x1, y1, x1 - dx, y1 - dy);
      mg.addColorStop(0, pal.isDark ? 'rgba(255,255,255,0.9)' : hexToRgba(pal.colors[3], 0.8));
      mg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = mg;
      ctx.lineWidth = Math.max(1, minD / 620);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - dx, y1 - dy); ctx.stroke();
    }
  } else if (cfg.style === 'bauhaus-grid') {
    // Crisp modernist Swiss/Bauhaus composition
    const gCols = w > h ? 4 : 3;
    const gRows = w > h ? 3 : 5;
    const cw = w / gCols;
    const ch = h / gRows;
    const pad = Math.min(cw, ch) * 0.06;

    for (let r = 0; r < gRows; r++) {
      for (let c = 0; c < gCols; c++) {
        const x = c * cw, y = r * ch;
        const pick = Math.floor(rand() * 6);
        const colA = pal.colors[Math.floor(rand() * pal.colors.length)];
        const colB = pal.colors[Math.floor(rand() * pal.colors.length)];
        if (pick === 0) {
          ctx.fillStyle = hexToRgba(colA, 0.92);
          ctx.beginPath();
          ctx.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (pick === 1) {
          ctx.fillStyle = hexToRgba(colA, 0.9);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.arc(x, y, Math.min(cw, ch) * 0.9, 0, Math.PI / 2);
          ctx.closePath();
          ctx.fill();
        } else if (pick === 2) {
          ctx.fillStyle = hexToRgba(colA, 0.85);
          ctx.fillRect(x + pad, y + pad, cw - pad * 2, ch - pad * 2);
          ctx.fillStyle = hexToRgba(colB, 0.95);
          ctx.beginPath();
          ctx.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.24, 0, Math.PI * 2);
          ctx.fill();
        } else if (pick === 3) {
          ctx.fillStyle = hexToRgba(colA, 0.88);
          ctx.beginPath();
          ctx.moveTo(x + pad, y + ch - pad);
          ctx.lineTo(x + cw / 2, y + pad);
          ctx.lineTo(x + cw - pad, y + ch - pad);
          ctx.closePath();
          ctx.fill();
        } else if (pick === 4) {
          ctx.strokeStyle = hexToRgba(colA, 0.72);
          ctx.lineWidth = Math.max(1.5, minD / 220);
          const stripes = 5;
          for (let s = 1; s < stripes; s++) {
            const yy = y + (s / stripes) * ch;
            ctx.beginPath(); ctx.moveTo(x + pad, yy); ctx.lineTo(x + cw - pad, yy); ctx.stroke();
          }
        }
      }
    }
    // Delicate Swiss grid lines
    ctx.strokeStyle = pal.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
    ctx.lineWidth = Math.max(0.8, minD / 760);
    for (let c = 1; c < gCols; c++) { ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke(); }
    for (let r = 1; r < gRows; r++) { ctx.beginPath(); ctx.moveTo(0, r * ch); ctx.lineTo(w, r * ch); ctx.stroke(); }
  } else if (cfg.style === 'horizon-glow') {
    // Rothko-inspired painterly atmospheric bands — ultra-serene lock screens
    const split = 0.42 + rand() * 0.2;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal.colors[3]);
    g.addColorStop(Math.max(0.08, split - 0.16), pal.colors[1]);
    g.addColorStop(split, pal.colors[2]);
    g.addColorStop(Math.min(0.92, split + 0.18), pal.colors[0]);
    g.addColorStop(1, pal.bg);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Whisper soft horizontal bloom along horizon
    const band = ctx.createRadialGradient(w * (0.35 + rand() * 0.3), h * split, minD * 0.04, w * 0.5, h * split, Math.max(w, h) * 0.62);
    band.addColorStop(0, pal.isDark ? hexToRgba(pal.colors[2], 0.45) : 'rgba(255,255,255,0.52)');
    band.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, w, h);
  } else if (cfg.style === 'ocean-caustics') {
    // Shimmering sunlight caustic web across graded water depth
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, pal.colors[1]);
    base.addColorStop(0.55, pal.colors[0]);
    base.addColorStop(1, pal.bg);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    const nodes = 18;
    const pts = Array.from({ length: nodes }, () => ({ x: rand(), y: rand(), fx: 3.5 + rand() * 5, ph: rand() * Math.PI * 2 }));
    const gw = Math.min(440, Math.max(240, Math.round(w * 0.55)));
    const gh = Math.max(180, Math.round((gw * h) / w));
    const off = document.createElement('canvas');
    off.width = gw; off.height = gh;
    const octx = off.getContext('2d')!;
    const img = octx.createImageData(gw, gh);
    const data = img.data;
    const aspect = w / Math.max(1, h);
    const cn = parseInt(pal.colors[2].replace('#', ''), 16);
    const cr = (cn >> 16) & 255, cg = (cn >> 8) & 255, cb = cn & 255;

    for (let py = 0; py < gh; py++) {
      const ny = py / gh;
      for (let px = 0; px < gw; px++) {
        const nx = (px / gw) * aspect;
        let d1 = 999, d2 = 999;
        for (let i = 0; i < pts.length; i++) {
          const dx = nx - pts[i].x * aspect;
          const dy = ny - pts[i].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < d1) { d2 = d1; d1 = d; }
          else if (d < d2) { d2 = d; }
        }
        // Caustic filament ridge glows brightly where Voronoi boundaries converge!
        const ridge = Math.max(0, 1 - (d2 - d1) * 14);
        const glow = Math.pow(ridge, 2.4) * (pal.isDark ? 0.85 : 0.72);
        const idx = (py * gw + px) * 4;
        data[idx] = pal.isDark ? Math.min(255, cr) : 255;
        data[idx + 1] = pal.isDark ? Math.min(255, cg) : 255;
        data[idx + 2] = pal.isDark ? Math.min(255, cb) : 255;
        data[idx + 3] = Math.round(glow * 190);
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(off, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  } else if (cfg.style === 'rain-bokeh') {
    // Soft cinematic night bokeh orbs + delicate vertical rain glass trails
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, pal.bg);
    bg.addColorStop(1, hexToRgba(pal.colors[3], 0.88));
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    const orbCount = Math.round((cfg.minimal ? 16 : 36) * cfg.density);
    ctx.globalCompositeOperation = pal.isDark ? 'screen' : 'multiply';
    for (let i = 0; i < orbCount; i++) {
      const ox = rand() * w;
      const oy = h * (0.1 + rand() * 0.8);
      const r = minD * (0.03 + Math.pow(rand(), 1.6) * 0.14);
      const col = pal.colors[i % pal.colors.length];
      const og = ctx.createRadialGradient(ox, oy, r * 0.12, ox, oy, r);
      og.addColorStop(0, hexToRgba(col, pal.isDark ? 0.56 : 0.44));
      og.addColorStop(0.75, hexToRgba(col, pal.isDark ? 0.34 : 0.25));
      og.addColorStop(0.95, hexToRgba(col, 0.08));
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    // Subtle rain glass droplets & hairline trails
    const dropCount = cfg.minimal ? 18 : 42;
    for (let d = 0; d < dropCount; d++) {
      const rx = rand() * w;
      const ry = rand() * h;
      const len = minD * (0.04 + rand() * 0.16);
      ctx.strokeStyle = pal.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.34)';
      ctx.lineWidth = Math.max(0.7, minD / 760);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + len); ctx.stroke();
      ctx.fillStyle = pal.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.52)';
      ctx.beginPath(); ctx.arc(rx, ry + len, Math.max(1.2, minD / 360), 0, Math.PI * 2); ctx.fill();
    }
  } else if (cfg.style === 'botanical-frond') {
    // Minimalist Japanese-inspired curved frond stems & soft shadows
    const stemCount = cfg.minimal ? 2 : 4;
    for (let s = 0; s < stemCount; s++) {
      const startX = w * (s % 2 === 0 ? -0.05 + rand() * 0.45 : 0.55 + rand() * 0.5);
      const startY = h * (0.85 + rand() * 0.2);
      const ctrlX = w * (0.2 + rand() * 0.6);
      const ctrlY = h * (0.25 + rand() * 0.35);
      const endX = w * (0.2 + rand() * 0.6);
      const endY = h * (0.06 + rand() * 0.32);
      const col = pal.colors[s % pal.colors.length];

      ctx.save();
      ctx.shadowColor = pal.isDark ? 'rgba(0,0,0,0.4)' : 'rgba(20,24,18,0.12)';
      ctx.shadowBlur = minD * 0.04;
      ctx.shadowOffsetX = minD * 0.015;
      ctx.shadowOffsetY = minD * 0.02;

      ctx.strokeStyle = hexToRgba(col, 0.78);
      ctx.lineWidth = Math.max(1.5, minD / 320);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.stroke();

      const leaflets = 14 + Math.floor(rand() * 8);
      for (let i = 1; i < leaflets; i++) {
        const t = i / leaflets;
        const bx = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * ctrlX + t * t * endX;
        const by = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * ctrlY + t * t * endY;
        const tx = 2 * (1 - t) * (ctrlX - startX) + 2 * t * (endX - ctrlX);
        const ty = 2 * (1 - t) * (ctrlY - startY) + 2 * t * (endY - ctrlY);
        const ang = Math.atan2(ty, tx);
        const leafLen = minD * (0.055 + Math.sin(t * Math.PI) * 0.09);
        const leafW = leafLen * 0.24;
        for (const side of [-1, 1]) {
          ctx.fillStyle = hexToRgba(col, 0.42 + Math.sin(t * Math.PI) * 0.42);
          ctx.beginPath();
          ctx.ellipse(
            bx + Math.cos(ang + side * 0.92) * leafLen * 0.55,
            by + Math.sin(ang + side * 0.92) * leafLen * 0.55,
            leafLen * 0.58,
            leafW,
            ang + side * 0.92,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
      ctx.restore();
    }
  } else if (cfg.style === 'wave-interference') {
    // Precision concentric harmonic Moiré rings radiating from dual focal nodes
    const sep = minD * (0.14 + rand() * 0.22);
    const angle = rand() * Math.PI;
    const f1 = [w / 2 - Math.cos(angle) * sep, h / 2 - Math.sin(angle) * sep];
    const f2 = [w / 2 + Math.cos(angle) * sep, h / 2 + Math.sin(angle) * sep];
    const rings = cfg.minimal ? 18 : Math.round(28 + cfg.density * 18);
    const maxR = Math.hypot(w, h) * 0.68;
    ctx.lineWidth = Math.max(0.85, minD / 640);
    [f1, f2].forEach(([cx, cy], idx) => {
      ctx.strokeStyle = pal.colors[idx];
      for (let i = 1; i <= rings; i++) {
        ctx.globalAlpha = 0.14 + (1 - i / rings) * 0.52;
        ctx.beginPath();
        ctx.arc(cx, cy, (i / rings) * maxR, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  } else if (cfg.style === 'nordic-forest') {
    // Misty Scandinavian twilight conifer treeline layers
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    sky.addColorStop(0, pal.colors[1]);
    sky.addColorStop(0.55, pal.colors[2]);
    sky.addColorStop(1, pal.bg);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const layers = cfg.minimal ? 3 : 5;
    for (let l = 0; l < layers; l++) {
      const t = l / (layers - 1);
      const yLine = h * (0.48 + t * 0.42);
      const col = l === layers - 1 ? (pal.isDark ? pal.bg : pal.colors[3]) : pal.colors[l % pal.colors.length];
      ctx.fillStyle = hexToRgba(col, 0.38 + t * 0.6);
      ctx.fillRect(0, yLine, w, h - yLine);
      const treeCount = Math.round(28 + l * 8);
      for (let tr = 0; tr < treeCount; tr++) {
        const tx = (tr / treeCount) * w + (rand() - 0.5) * (w / treeCount) * 0.9;
        const th = h * (0.08 + rand() * 0.14) * (0.7 + t * 0.75);
        const tw = th * (0.28 + rand() * 0.12);
        ctx.beginPath();
        ctx.moveTo(tx, yLine - th);
        ctx.lineTo(tx - tw, yLine + 6);
        ctx.lineTo(tx + tw, yLine + 6);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else {
    // Solar Grid — architectural perspective horizon + sliced geometric twilight sun
    const hy = h * 0.54;
    const sky = ctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, pal.bg);
    sky.addColorStop(0.7, pal.colors[1]);
    sky.addColorStop(1, pal.colors[0]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hy);

    const sr = minD * 0.2;
    const sx = w * 0.5, sy = hy - sr * 0.18;
    const sg = ctx.createLinearGradient(sx, sy - sr, sx, sy + sr);
    sg.addColorStop(0, pal.colors[2]); sg.addColorStop(1, pal.colors[0]);
    ctx.save();
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = sg; ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    // Clean geometric horizon slices
    ctx.fillStyle = pal.bg;
    for (let s = 0; s < 5; s++) {
      const yy = sy + sr * (0.1 + s * 0.18);
      ctx.fillRect(sx - sr, yy, sr * 2, sr * (0.02 + s * 0.015));
    }
    ctx.restore();

    // Ground perspective grid
    ctx.fillStyle = pal.bg; ctx.fillRect(0, hy, w, h - hy);
    ctx.strokeStyle = hexToRgba(pal.colors[2], 0.42);
    ctx.lineWidth = Math.max(0.85, minD / 720);
    for (let i = 1; i <= 14; i++) {
      const yy = hy + Math.pow(i / 14, 2.2) * (h - hy);
      ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
    }
    const spokes = 16;
    for (let s = -spokes; s <= spokes; s++) {
      ctx.beginPath();
      ctx.moveTo(w / 2, hy);
      ctx.lineTo(w / 2 + s * (w * 0.16), h);
      ctx.stroke();
    }
  }

  // Subtle organic optical film grain pass
  if (cfg.grain > 0.02) {
    const gScale = w > 1800 ? 0.2 : 0.3;
    const gw = Math.max(64, Math.round(w * gScale));
    const gh = Math.max(64, Math.round(h * gScale));
    const gCanvas = document.createElement('canvas');
    gCanvas.width = gw; gCanvas.height = gh;
    const gCtx = gCanvas.getContext('2d')!;
    const img = gCtx.createImageData(gw, gh);
    const d = img.data;
    const strength = Math.round(cfg.grain * 24);
    for (let i = 0; i < d.length; i += 4) {
      const v = (rand() - 0.5) * 255;
      d[i] = v > 0 ? 255 : 0;
      d[i + 1] = v > 0 ? 255 : 0;
      d[i + 2] = v > 0 ? 255 : 0;
      d[i + 3] = Math.abs(v / 255) * strength;
    }
    gCtx.putImageData(img, 0, 0);
    ctx.drawImage(gCanvas, 0, 0, w, h);
  }
  ctx.restore();
}

export function renderProceduralToDataURL(
  cfg: ProceduralConfig,
  width: number,
  height: number,
  type: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.88
): string {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  renderProceduralWallpaper(c, cfg);
  return c.toDataURL(type, quality);
}

export function renderProceduralToBlob(
  cfg: ProceduralConfig,
  width: number,
  height: number,
  format: 'image/png' | 'image/webp' | 'image/jpeg' = 'image/png',
  quality = 0.94,
  brightness = 100,
  blurPx = 0
): Promise<Blob> {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  renderProceduralWallpaper(c, cfg);
  let out = c;
  if (brightness !== 100 || blurPx > 0) {
    out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const octx = out.getContext('2d')!;
    octx.filter = `brightness(${brightness}%) blur(${blurPx}px)`;
    octx.drawImage(c, 0, 0);
    octx.filter = 'none';
  }
  return new Promise((resolve, reject) => {
    out.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode procedural render'))),
      format,
      format === 'image/png' ? undefined : quality
    );
  });
}
