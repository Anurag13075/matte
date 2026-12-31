import {
  PROC_PALETTES,
  PROCEDURAL_ENGINES,
  type ProceduralConfig,
} from '../core/proceduralEngine';
import type { AspectKey, WallpaperItem } from './wallpapers';

const ROMAN = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
];

const ASPECT_SPECS: Array<{
  key: AspectKey;
  code: string;
  label: string;
  orientation: 'desktop' | 'mobile';
  w: number;
  h: number;
}> = [
  { key: 'desktop', code: 'd', label: '16:9 Desktop', orientation: 'desktop', w: 3840, h: 2160 },
  { key: 'mobile', code: 'm', label: '9:16 Phone', orientation: 'mobile', w: 1206, h: 2622 },
  { key: 'ultrawide', code: 'u', label: '21:9 Ultrawide', orientation: 'desktop', w: 3440, h: 1440 },
  { key: 'tablet', code: 't', label: '4:3 Tablet', orientation: 'desktop', w: 2732, h: 2048 },
];

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 89999) + 10000;
}

/**
 * Generates 1,600 curated true-native procedural edition wallpapers:
 *   20 genuinely distinct art engines × 20 fine-art color harmonies × 4 real aspect ratios
 *   (Desktop 4K 16:9, Mobile 9:16, Ultrawide 21:9, Tablet 4:3).
 * Interleaved cleanly across fields, engines, palettes & aspects so every scroll band feels curated.
 */
export function buildProceduralCatalog(): WallpaperItem[] {
  const buckets: WallpaperItem[][] = [];

  for (let pIdx = 0; pIdx < PROC_PALETTES.length; pIdx++) {
    const pal = PROC_PALETTES[pIdx];
    const itemsInPalette: WallpaperItem[] = [];

    for (let eIdx = 0; eIdx < PROCEDURAL_ENGINES.length; eIdx++) {
      const eng = PROCEDURAL_ENGINES[eIdx];

      for (let aIdx = 0; aIdx < ASPECT_SPECS.length; aIdx++) {
        const asp = ASPECT_SPECS[aIdx];
        const seed = hashSeed(`${eng.id}:${pal.id}:${asp.key}:v3`);
        const cfg: ProceduralConfig = {
          style: eng.id,
          paletteId: pal.id,
          seed,
          grain:
            eng.id === 'paper-folds' ||
            eng.id === 'ink-tide' ||
            eng.id === 'topo-contour' ||
            eng.id === 'bauhaus-grid' ||
            eng.id === 'botanical-frond' ||
            eng.id === 'horizon-glow'
              ? 0.34
              : 0.2,
          density: 0.78 + ((seed % 58) / 100),
          minimal: seed % 7 === 0,
        };

        const title = `${pal.name} ${eng.shortLabel} ${ROMAN[pIdx]}`;

        itemsInPalette.push({
          id: `ed-${eng.id}-${pal.id}-${asp.code}`,
          title,
          field: eng.field,
          aspectKey: asp.key,
          collection: eng.collection,
          collectionLabel: eng.collectionLabel,
          src: '',
          nativeWidth: asp.w,
          nativeHeight: asp.h,
          orientation: asp.orientation,
          appearance: pal.isDark ? 'dark' : 'light',
          isAmoled: Boolean(
            pal.isAmoled &&
              (eng.id === 'noir-prism' ||
                eng.id === 'orbital-halo' ||
                eng.id === 'starfield-drift' ||
                eng.id === 'wave-interference' ||
                eng.id === 'topo-contour' ||
                eng.id === 'synth-grid' ||
                eng.id === 'silk-mesh' ||
                eng.id === 'rain-bokeh')
          ),
          dominantColors: [pal.bg, pal.colors[0], pal.colors[1], pal.colors[2]],
          colorFamily: pal.colorFamily,
          creator: `MATTE ${eng.label} Engine`,
          sourceMethod: `True Native ${asp.label}`,
          license: 'CC0 / Project Original',
          upscaled: false,
          focalPoint: { x: 0.5, y: 0.5 },
          tags: [
            eng.id,
            eng.field,
            eng.label.toLowerCase(),
            pal.name.toLowerCase(),
            asp.key,
            asp.label.toLowerCase(),
            ...eng.tags,
            '4k',
            'native',
            'procedural',
            pal.isAmoled ? 'amoled' : pal.isDark ? 'dark' : 'light',
          ],
          description: `${eng.description} Rendered on demand at true native ${asp.w}×${asp.h} (${asp.label}) using the ${pal.name} harmony (Seed #${seed}).`,
          proceduralConfig: cfg,
          editionCode: `#${seed}`,
        });
      }
    }

    buckets.push(itemsInPalette);
  }

  // Round-robin interleave with prime stride so adjacent tiles vary in field, engine, hue & aspect ratio!
  const result: WallpaperItem[] = [];
  const maxLen = buckets[0]?.length ?? 0;
  for (let i = 0; i < maxLen; i++) {
    for (let p = 0; p < buckets.length; p++) {
      const shiftedIdx = (i * 17 + p * 11) % maxLen;
      const candidate = buckets[p][shiftedIdx];
      if (candidate) result.push(candidate);
    }
  }

  return result;
}
