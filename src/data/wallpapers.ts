import type { FieldId, ProceduralConfig } from '../core/proceduralEngine';
import { buildProceduralCatalog } from './catalogEditions';

export type CollectionId =
  | 'all'
  | 'masters'
  | 'midnight'
  | 'dream-atlas'
  | 'chromatic'
  | 'soft-worlds'
  | 'sculptural'
  | 'natural'
  | 'cosmic'
  | 'quiet-geometry';

export type AspectKey = 'desktop' | 'mobile' | 'ultrawide' | 'tablet';
export type AppearanceFilter = 'all' | 'dark' | 'light' | 'amoled';
export type OrientationFilter = 'all' | AspectKey;

export interface WallpaperItem {
  id: string;
  title: string;
  field: FieldId;
  aspectKey: AspectKey;
  collection: Exclude<CollectionId, 'all' | 'masters'>;
  collectionLabel: string;
  src: string;
  nativeWidth: number;
  nativeHeight: number;
  orientation: 'desktop' | 'mobile';
  appearance: 'dark' | 'light';
  isAmoled: boolean;
  dominantColors: string[];
  colorFamily: string[];
  creator: string;
  sourceMethod: string;
  license: string;
  upscaled: boolean;
  focalPoint: { x: number; y: number };
  tags: string[];
  description: string;
  featured?: boolean;
  isMaster?: boolean;
  proceduralConfig?: ProceduralConfig;
  editionCode?: string;
}

export const COLLECTIONS: Array<{ id: CollectionId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'masters', label: 'Flagships' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'dream-atlas', label: 'Dream Atlas' },
  { id: 'chromatic', label: 'Chromatic' },
  { id: 'natural', label: 'Natural' },
  { id: 'sculptural', label: 'Sculptural' },
  { id: 'quiet-geometry', label: 'Geometry' },
  { id: 'cosmic', label: 'Cosmic' },
  { id: 'soft-worlds', label: 'Soft Worlds' },
];

export const COLOR_SWATCH_FILTERS = [
  { id: 'all', label: 'Any', hex: 'conic-gradient(#ff6b6b, #ffd93d, #6bcb77, #4d96ff, #c59bff, #ff6b6b)' },
  { id: 'black', label: 'Obsidian', hex: '#0b0b0c' },
  { id: 'amber', label: 'Amber', hex: '#d48d3a' },
  { id: 'indigo', label: 'Indigo', hex: '#28468f' },
  { id: 'violet', label: 'Violet', hex: '#8e6bd6' },
  { id: 'magenta', label: 'Crimson', hex: '#d1436e' },
  { id: 'ivory', label: 'Ivory', hex: '#ece6da' },
  { id: 'sage', label: 'Moss', hex: '#6f8f66' },
];

export const FLAGSHIP_MASTERS: WallpaperItem[] = [
  {
    id: 'obsidian-bloom',
    title: 'Obsidian Bloom',
    field: 'abstract',
    aspectKey: 'desktop',
    collection: 'midnight',
    collectionLabel: 'Midnight',
    src: '/wallpapers/obsidian-bloom.png',
    nativeWidth: 1672,
    nativeHeight: 941,
    orientation: 'desktop',
    appearance: 'dark',
    isAmoled: true,
    dominantColors: ['#040404', '#d48d3a', '#4a5a78', '#2a221d'],
    colorFamily: ['black', 'amber'],
    creator: 'User Collection (Wallpaper-Collection.zip)',
    sourceMethod: 'Original Flagship Master',
    license: 'User-provided collection',
    upscaled: false,
    focalPoint: { x: 0.62, y: 0.5 },
    tags: ['amoled', 'glass', 'flower', 'dark', 'minimal', 'gold', 'black', 'silk', 'abstract'],
    description: 'Translucent smoked glass petals catching refracted amber and slate spectrum light against true OLED black.',
    featured: true,
    isMaster: true,
  },
  {
    id: 'salt-cathedral',
    title: 'Salt Cathedral',
    field: 'architecture',
    aspectKey: 'desktop',
    collection: 'dream-atlas',
    collectionLabel: 'Dream Atlas',
    src: '/wallpapers/salt-cathedral.png',
    nativeWidth: 1672,
    nativeHeight: 941,
    orientation: 'desktop',
    appearance: 'light',
    isAmoled: false,
    dominantColors: ['#e7c3b2', '#bfa7b8', '#d79b75', '#6e768b'],
    colorFamily: ['amber', 'ivory'],
    creator: 'User Collection (Wallpaper-Collection.zip)',
    sourceMethod: 'Original Flagship Master',
    license: 'User-provided collection',
    upscaled: false,
    focalPoint: { x: 0.68, y: 0.45 },
    tags: ['architecture', 'desert', 'salt', 'dawn', 'reflection', 'minimal', 'landscape'],
    description: 'A monumental carved sandstone arch reflected flawlessly across a misty peach-violet salt flat at first light.',
    featured: true,
    isMaster: true,
  },
  {
    id: 'moon-post-office',
    title: 'Moon Post Office',
    field: 'photography',
    aspectKey: 'mobile',
    collection: 'soft-worlds',
    collectionLabel: 'Soft Worlds',
    src: '/wallpapers/moon-post-office.png',
    nativeWidth: 941,
    nativeHeight: 1672,
    orientation: 'mobile',
    appearance: 'dark',
    isAmoled: false,
    dominantColors: ['#142147', '#f0cf89', '#c9baa5', '#4b5a90'],
    colorFamily: ['indigo', 'amber'],
    creator: 'User Collection (Wallpaper-Collection.zip)',
    sourceMethod: 'Original Flagship Master',
    license: 'User-provided collection',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.6 },
    tags: ['moon', 'rabbit', 'cottage', 'porcelain', 'mobile', 'night', 'miniature'],
    description: 'A crackle-glazed porcelain crescent cottage with warm lantern windows and a tiny ceramic courier waiting beneath the clock.',
    featured: true,
    isMaster: true,
  },
  {
    id: 'spectral-paper',
    title: 'Spectral Paper',
    field: 'abstract',
    aspectKey: 'desktop',
    collection: 'chromatic',
    collectionLabel: 'Chromatic Studies',
    src: '/wallpapers/spectral-paper.png',
    nativeWidth: 1672,
    nativeHeight: 941,
    orientation: 'desktop',
    appearance: 'dark',
    isAmoled: false,
    dominantColors: ['#510e30', '#df4647', '#d8c528', '#e67827'],
    colorFamily: ['magenta', 'amber', 'violet'],
    creator: 'User Collection (Wallpaper-Collection.zip)',
    sourceMethod: 'Original Flagship Master',
    license: 'User-provided collection',
    upscaled: false,
    focalPoint: { x: 0.64, y: 0.56 },
    tags: ['paper', 'fiber', 'chromatic', 'ribbon', 'warm', 'magenta', 'gold', 'abstract'],
    description: 'Translucent fibrous mulberry paper ribbons layered into sweeping plum, saffron, vermilion, and chartreuse curves.',
    featured: true,
    isMaster: true,
  },
  {
    id: 'tide-of-ink',
    title: 'Tide of Ink',
    field: 'nature',
    aspectKey: 'mobile',
    collection: 'natural',
    collectionLabel: 'Natural Forms',
    src: '/wallpapers/tide-of-ink.png',
    nativeWidth: 941,
    nativeHeight: 1672,
    orientation: 'mobile',
    appearance: 'light',
    isAmoled: false,
    dominantColors: ['#0d3982', '#3989aa', '#f5eee2', '#d4b46c'],
    colorFamily: ['indigo', 'ivory'],
    creator: 'User Collection (Wallpaper-Collection.zip)',
    sourceMethod: 'Original Flagship Master',
    license: 'User-provided collection',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.62 },
    tags: ['watercolor', 'ocean', 'ink', 'gold leaf', 'paper', 'mobile', 'minimal', 'blue', 'nature'],
    description: 'Layered indigo and cerulean watercolor ink washing against textured cotton paper with a gilded fractal shoreline.',
    featured: true,
    isMaster: true,
  },
  {
    id: 'starflower-nebula',
    title: 'Starflower Nebula',
    field: 'space',
    aspectKey: 'desktop',
    collection: 'cosmic',
    collectionLabel: 'Cosmic',
    src: '/wallpapers/starflower-nebula.jpg',
    nativeWidth: 1376,
    nativeHeight: 768,
    orientation: 'desktop',
    appearance: 'dark',
    isAmoled: false,
    dominantColors: ['#1b142d', '#b894d8', '#e6bd82', '#6d5a94'],
    colorFamily: ['violet', 'amber', 'black'],
    creator: 'Session Studio Render',
    sourceMethod: 'Generated Art Master',
    license: 'Project Original',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.5 },
    tags: ['cosmos', 'nebula', 'glass', 'flower', 'crystal', 'purple', 'stars', 'space'],
    description: 'Iridescent blown-glass orchid drifting inside a spiral golden stardust nebula accented with porcelain sprigs.',
    isMaster: true,
  },
  {
    id: 'moon-sanctuary',
    title: 'Moon Sanctuary',
    field: 'nature',
    aspectKey: 'desktop',
    collection: 'soft-worlds',
    collectionLabel: 'Soft Worlds',
    src: '/wallpapers/moon-sanctuary.jpg',
    nativeWidth: 1376,
    nativeHeight: 768,
    orientation: 'desktop',
    appearance: 'light',
    isAmoled: false,
    dominantColors: ['#ece6d8', '#7c9456', '#8d9ec9', '#c8b89d'],
    colorFamily: ['ivory', 'sage'],
    creator: 'Session Studio Render',
    sourceMethod: 'Generated Art Master',
    license: 'Project Original',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.5 },
    tags: ['garden', 'island', 'bunnies', 'botanical', 'light', 'calm', 'diorama', 'nature'],
    description: 'Floating limestone garden with an arched lantern gazebo, cascading waterfall, bluebells, and miniature ceramic rabbits.',
    isMaster: true,
  },
  {
    id: 'brass-chimes',
    title: 'Brass Chimes at Dawn',
    field: 'architecture',
    aspectKey: 'desktop',
    collection: 'sculptural',
    collectionLabel: 'Sculptural',
    src: '/wallpapers/brass-chimes.jpg',
    nativeWidth: 1376,
    nativeHeight: 768,
    orientation: 'desktop',
    appearance: 'light',
    isAmoled: false,
    dominantColors: ['#c2cbd4', '#bfa573', '#7f9460', '#e7dfcf'],
    colorFamily: ['ivory', 'sage', 'amber'],
    creator: 'Session Studio Render',
    sourceMethod: 'Generated Art Master',
    license: 'Project Original',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.48 },
    tags: ['brass', 'glass', 'dawn', 'pond', 'reflection', 'sculpture', 'minimal', 'architecture'],
    description: 'Pale brass arches holding blown-glass wind chimes over a rippled dawn reflection pond floating in soft mist.',
    isMaster: true,
  },
  {
    id: 'silk-eddy',
    title: 'Silk Eddy #01',
    field: 'abstract',
    aspectKey: 'desktop',
    collection: 'chromatic',
    collectionLabel: 'Chromatic Studies',
    src: '/wallpapers/silk-eddy.jpg',
    nativeWidth: 1280,
    nativeHeight: 800,
    orientation: 'desktop',
    appearance: 'dark',
    isAmoled: true,
    dominantColors: ['#130c1f', '#b788ff', '#ffd5a8', '#d8ef4e'],
    colorFamily: ['violet', 'amber', 'black'],
    creator: 'MATTE Procedural Flow Engine',
    sourceMethod: 'Procedural Canvas Capture',
    license: 'CC0 / Project Original',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.5 },
    tags: ['fluid', 'marbled', 'abstract', 'silk', 'procedural', 'dark'],
    description: 'Real-time curl-noise pigment ribbons folded across deep obsidian glass. Recreate natively at 4K/5K inside Studio.',
    isMaster: true,
  },
  {
    id: 'dusk-fireflies',
    title: 'Dusk Fireflies',
    field: 'nature',
    aspectKey: 'desktop',
    collection: 'natural',
    collectionLabel: 'Natural Forms',
    src: '/wallpapers/dusk-fireflies.jpg',
    nativeWidth: 1280,
    nativeHeight: 800,
    orientation: 'desktop',
    appearance: 'dark',
    isAmoled: false,
    dominantColors: ['#142834', '#d8ef4e', '#ffe68a', '#0c1824'],
    colorFamily: ['sage', 'amber', 'black'],
    creator: 'MATTE Boids Simulation Engine',
    sourceMethod: 'Procedural Canvas Capture',
    license: 'CC0 / Project Original',
    upscaled: false,
    focalPoint: { x: 0.52, y: 0.45 },
    tags: ['fireflies', 'meadow', 'twilight', 'calm', 'nature', 'green'],
    description: 'Bioluminescent twilight reeds lit by autonomous flocking fireflies beneath a soft misty horizon.',
    isMaster: true,
  },
  {
    id: 'golden-phyllotaxis',
    title: 'Golden Phyllotaxis',
    field: 'minimal',
    aspectKey: 'desktop',
    collection: 'quiet-geometry',
    collectionLabel: 'Quiet Geometry',
    src: '/wallpapers/golden-phyllotaxis.jpg',
    nativeWidth: 1280,
    nativeHeight: 800,
    orientation: 'desktop',
    appearance: 'light',
    isAmoled: false,
    dominantColors: ['#faf5ec', '#b87a2e', '#97a854', '#231f1a'],
    colorFamily: ['ivory', 'amber', 'sage'],
    creator: 'MATTE Mathematical Studio',
    sourceMethod: 'Procedural Botanical Vector',
    license: 'CC0 / Project Original',
    upscaled: false,
    focalPoint: { x: 0.5, y: 0.5 },
    tags: ['geometry', 'spiral', 'gold', 'paper', 'minimal', 'light', 'math'],
    description: 'Fibonacci seed distribution printed in archival ink, ochre gold, and sage across warm cotton stock.',
    isMaster: true,
  },
  {
    id: 'moonlit-tide',
    title: 'Moonlit Tide',
    field: 'space',
    aspectKey: 'desktop',
    collection: 'midnight',
    collectionLabel: 'Midnight',
    src: '/wallpapers/moonlit-tide.jpg',
    nativeWidth: 1280,
    nativeHeight: 800,
    orientation: 'desktop',
    appearance: 'dark',
    isAmoled: false,
    dominantColors: ['#0b1226', '#9ec8ff', '#ffe49e', '#1e2e4f'],
    colorFamily: ['indigo', 'black'],
    creator: 'MATTE Atmospheric Engine',
    sourceMethod: 'Procedural Canvas Capture',
    license: 'CC0 / Project Original',
    upscaled: false,
    focalPoint: { x: 0.52, y: 0.42 },
    tags: ['moon', 'ocean', 'night', 'indigo', 'calm', 'stars', 'space'],
    description: 'Silver moonlight shimmering gently across layered midnight indigo waves beneath a clear horizon.',
    isMaster: true,
  },
];

export const PROCEDURAL_EDITIONS: WallpaperItem[] = buildProceduralCatalog();

/** Full gallery catalog: 12 curated flagship masters + 1,600 true-native procedural editions = 1,612 wallpapers! */
export const WALLPAPER_LIBRARY: WallpaperItem[] = [
  ...FLAGSHIP_MASTERS,
  ...PROCEDURAL_EDITIONS,
];

export function getRelatedWallpapers(item: WallpaperItem, limit = 6): WallpaperItem[] {
  const sameHarmonyDiffEngine: WallpaperItem[] = [];
  const sameEngineDiffHarmony: WallpaperItem[] = [];
  const sameField: WallpaperItem[] = [];
  const seenKeys = new Set<string>();
  const myStyle = item.proceduralConfig?.style ?? '';
  const myPal = item.proceduralConfig?.paletteId ?? '';
  seenKeys.add(`${myStyle}|${myPal}`);

  for (const wp of WALLPAPER_LIBRARY) {
    if (wp.id === item.id) continue;
    const key = wp.proceduralConfig
      ? `${wp.proceduralConfig.style}|${wp.proceduralConfig.paletteId}`
      : wp.id;
    if (seenKeys.has(key)) continue;

    if (wp.proceduralConfig && item.proceduralConfig) {
      if (wp.proceduralConfig.paletteId === myPal && wp.proceduralConfig.style !== myStyle && sameHarmonyDiffEngine.length < 3) {
        seenKeys.add(key);
        sameHarmonyDiffEngine.push(wp);
        continue;
      }
      if (wp.proceduralConfig.style === myStyle && wp.proceduralConfig.paletteId !== myPal && sameEngineDiffHarmony.length < 3) {
        seenKeys.add(key);
        sameEngineDiffHarmony.push(wp);
        continue;
      }
    }
    if (wp.field === item.field && sameField.length < limit) {
      seenKeys.add(key);
      sameField.push(wp);
    }
  }

  return [...sameHarmonyDiffEngine, ...sameEngineDiffHarmony, ...sameField].slice(0, limit);
}

export function getDailyWallpaper(): WallpaperItem {
  const key = new Date().toISOString().slice(0, 10);
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 33 + key.charCodeAt(i)) >>> 0;
  const flagships = FLAGSHIP_MASTERS.filter((w) => w.featured);
  return flagships[h % flagships.length] ?? FLAGSHIP_MASTERS[0];
}
