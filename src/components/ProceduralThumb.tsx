import React, { useEffect, useRef, useState } from 'react';
import {
  renderProceduralToDataURL,
  type ProceduralConfig,
} from '../core/proceduralEngine';
import type { AspectKey } from '../data/wallpapers';

// Bounded in-memory LRU cache so scrolling 1,612 editions stays silky 60fps
const THUMB_CACHE = new Map<string, string>();
const MAX_CACHE = 450;

function getDims(aspectKey: AspectKey): { tw: number; th: number; cssRatio: string } {
  switch (aspectKey) {
    case 'mobile':
      return { tw: 270, th: 586, cssRatio: '9 / 16' };
    case 'ultrawide':
      return { tw: 520, th: 218, cssRatio: '21 / 9' };
    case 'tablet':
      return { tw: 440, th: 330, cssRatio: '4 / 3' };
    default:
      return { tw: 460, th: 259, cssRatio: '16 / 9' };
  }
}

function getCacheKey(cfg: ProceduralConfig, w: number, h: number): string {
  return `${cfg.style}|${cfg.paletteId}|${cfg.seed}|${w}x${h}`;
}

export function getCachedOrRenderDataURL(
  cfg: ProceduralConfig,
  width: number,
  height: number
): string {
  const key = getCacheKey(cfg, width, height);
  const hit = THUMB_CACHE.get(key);
  if (hit) return hit;
  const url = renderProceduralToDataURL(cfg, width, height, 'image/jpeg', 0.87);
  if (THUMB_CACHE.size >= MAX_CACHE) {
    const oldest = THUMB_CACHE.keys().next().value;
    if (oldest) THUMB_CACHE.delete(oldest);
  }
  THUMB_CACHE.set(key, url);
  return url;
}

interface ProceduralThumbProps {
  config: ProceduralConfig;
  aspectKey: AspectKey;
  alt: string;
  bgHint: string;
  className?: string;
}

/**
 * Lazily renders crisp offscreen thumbnails only when scrolled near the viewport,
 * keeping scroll silky-smooth even across 1,600+ procedural wallpapers.
 */
export const ProceduralThumb: React.FC<ProceduralThumbProps> = ({
  config,
  aspectKey,
  alt,
  bgHint,
  className = 'w-full h-full object-cover block',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { tw, th, cssRatio } = getDims(aspectKey);
  const key = getCacheKey(config, tw, th);

  const [src, setSrc] = useState<string | null>(() => THUMB_CACHE.get(key) ?? null);

  useEffect(() => {
    const cached = THUMB_CACHE.get(key);
    if (cached) {
      setSrc(cached);
      return;
    }

    const el = hostRef.current;
    if (!el) return;

    let cancelled = false;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const paint = () => {
      if (cancelled) return;
      const run = () => {
        if (cancelled) return;
        const url = getCachedOrRenderDataURL(config, tw, th);
        if (!cancelled) setSrc(url);
      };
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) {
        idleId = ric(run, { timeout: 220 });
      } else {
        timerId = setTimeout(run, 16);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          paint();
        }
      },
      { rootMargin: '460px 0px' }
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (idleId !== null) {
        const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
        if (cic) cic(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [key, config, tw, th]);

  return (
    <div
      ref={hostRef}
      className="relative w-full overflow-hidden"
      style={{
        aspectRatio: cssRatio,
        background: bgHint,
      }}
    >
      {src && (
        <img
          src={src}
          alt={alt}
          decoding="async"
          className={className}
          style={{ animation: 'mtFadeIn 260ms ease-out both' }}
        />
      )}
    </div>
  );
};
