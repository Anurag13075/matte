import JSZip from 'jszip';
import type { DevicePreset } from '../data/devices';
import type { WallpaperItem } from '../data/wallpapers';
import {
  renderProceduralToBlob,
  renderProceduralToDataURL,
} from './proceduralEngine';

export interface FitOptions {
  targetWidth: number;
  targetHeight: number;
  focalX: number; // 0..1
  focalY: number; // 0..1
  zoom?: number; // 1..2.5
  brightness?: number; // 50..150
  blurPx?: number; // 0..40
  format?: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

export function checkUpscaleStatus(
  nativeW: number,
  nativeH: number,
  targetW: number,
  targetH: number
): { isUpscaled: boolean; ratio: number } {
  const ratio = Math.max(targetW / Math.max(1, nativeW), targetH / Math.max(1, nativeH));
  return { isUpscaled: ratio > 1.04, ratio: Number(ratio.toFixed(2)) };
}

/**
 * Renders an exact-pixel, aspect-ratio-preserving cover crop centered on focalX/focalY.
 * Never stretches artwork. Enforces safe pixel bounds to prevent tab crashes.
 */
export async function renderFittedWallpaperBlob(
  src: string,
  opts: FitOptions
): Promise<{ blob: Blob; width: number; height: number }> {
  const tw = Math.max(100, Math.min(7680, Math.round(opts.targetWidth)));
  const th = Math.max(100, Math.min(4320, Math.round(opts.targetHeight)));
  const img = await loadImage(src);

  const canvas = document.createElement('canvas');
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const zoom = Math.max(1, Math.min(2.5, opts.zoom ?? 1));
  const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
  const tr = tw / Math.max(1, th);

  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (ir > tr) {
    sw = img.naturalHeight * tr;
  } else {
    sh = img.naturalWidth / tr;
  }
  sw /= zoom;
  sh /= zoom;

  const fx = Math.max(0, Math.min(1, opts.focalX));
  const fy = Math.max(0, Math.min(1, opts.focalY));
  const sx = Math.max(0, Math.min(img.naturalWidth - sw, fx * img.naturalWidth - sw / 2));
  const sy = Math.max(0, Math.min(img.naturalHeight - sh, fy * img.naturalHeight - sh / 2));

  const brightness = opts.brightness ?? 100;
  const blur = opts.blurPx ?? 0;
  if (brightness !== 100 || blur > 0) {
    ctx.filter = `brightness(${brightness}%) blur(${blur}px)`;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
  ctx.filter = 'none';

  const format = opts.format ?? 'image/png';
  const quality = opts.quality ?? 0.92;
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Encoding failed'))),
      format,
      format === 'image/png' ? undefined : quality
    );
  });

  return { blob, width: tw, height: th };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Exports a single coordinated My Screens ZIP containing exact fitted renders for every saved device.
 */
export async function exportMyScreensZip(
  wallpaper: WallpaperItem,
  devices: DevicePreset[],
  focalX: number,
  focalY: number,
  brightness: number,
  blurPx: number,
  onProgress?: (done: number, total: number, label: string) => void
): Promise<{ fileName: string; totalBytes: number; count: number }> {
  const zip = new JSZip();
  const slug = wallpaper.id;
  const manifestEntries: Array<Record<string, unknown>> = [];

  for (let i = 0; i < devices.length; i++) {
    const dev = devices[i];
    onProgress?.(i, devices.length, `Fitting ${dev.label} (${dev.width}×${dev.height})`);
    let blob: Blob;
    if (wallpaper.proceduralConfig) {
      blob = await renderProceduralToBlob(
        wallpaper.proceduralConfig,
        dev.width,
        dev.height,
        'image/png',
        0.95,
        brightness,
        blurPx
      );
    } else {
      const rendered = await renderFittedWallpaperBlob(wallpaper.src, {
        targetWidth: dev.width,
        targetHeight: dev.height,
        focalX,
        focalY,
        brightness,
        blurPx,
        format: 'image/png',
      });
      blob = rendered.blob;
    }
    const outName = `${slug}-${dev.id}-${dev.width}x${dev.height}.png`;
    zip.file(outName, blob);
    const up = wallpaper.proceduralConfig
      ? { isUpscaled: false, ratio: 1 }
      : checkUpscaleStatus(wallpaper.nativeWidth, wallpaper.nativeHeight, dev.width, dev.height);
    manifestEntries.push({
      device: dev.label,
      file: outName,
      dimensions: `${dev.width}x${dev.height}`,
      nativeSource: `${wallpaper.nativeWidth}x${wallpaper.nativeHeight}`,
      upscaled: up.isUpscaled,
      upscaleFactor: up.isUpscaled ? up.ratio : 1,
    });
  }

  zip.file(
    'setup-manifest.json',
    JSON.stringify(
      {
        generator: 'MATTE — My Screens Setup',
        artwork: wallpaper.title,
        creator: wallpaper.creator,
        license: wallpaper.license,
        exportedAt: new Date().toISOString(),
        files: manifestEntries,
      },
      null,
      2
    )
  );

  onProgress?.(devices.length, devices.length, 'Packaging ZIP…');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const fileName = `matte-${slug}-my-screens.zip`;
  triggerBlobDownload(zipBlob, fileName);
  return { fileName, totalBytes: zipBlob.size, count: devices.length };
}

/**
 * Generates a clean, shareable 1600×900 X showcase card ("Share My Setup")
 * pairing a desktop wallpaper inside a sleek laptop/monitor frame + matching phone frame.
 */
export async function renderShareSetupCard(
  desktopWp: WallpaperItem,
  phoneWp: WallpaperItem,
  label = 'My Screen Setup'
): Promise<string> {
  const w = 1600;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c0c0e';
  ctx.fillRect(0, 0, w, h);

  // Whisper subtle radial glow behind hardware
  const bgGlow = ctx.createRadialGradient(780, 450, 80, 780, 450, 760);
  bgGlow.addColorStop(0, `${desktopWp.dominantColors[1] || '#2b2b30'}33`);
  bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  const desktopSrc = desktopWp.proceduralConfig
    ? renderProceduralToDataURL(desktopWp.proceduralConfig, 1280, 720, 'image/png')
    : desktopWp.src;
  const phoneSrc = phoneWp.proceduralConfig
    ? renderProceduralToDataURL(phoneWp.proceduralConfig, 600, 1240, 'image/png')
    : phoneWp.src;
  const [dImg, pImg] = await Promise.all([loadImage(desktopSrc), loadImage(phoneSrc)]);

  // Helper rounded rect
  const rr = (x: number, y: number, rw: number, rh: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, rw, rh, r);
  };

  // Desktop monitor frame (left/center)
  const mx = 110, my = 150, mw = 1040, mh = 595;
  ctx.fillStyle = '#18181b';
  rr(mx - 12, my - 12, mw + 24, mh + 24, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  rr(mx, my, mw, mh, 14);
  ctx.clip();
  ctx.drawImage(dImg, mx, my, mw, mh);
  ctx.restore();

  // Monitor subtle stand
  ctx.fillStyle = '#202024';
  rr(mx + mw / 2 - 90, my + mh + 12, 180, 12, 4);
  ctx.fill();

  // Phone frame (overlapping right)
  const px = 1190, py = 200, pw = 290, ph = 605;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 48;
  ctx.fillStyle = '#151518';
  rr(px - 10, py - 10, pw + 20, ph + 20, 42);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  rr(px, py, pw, ph, 34);
  ctx.clip();
  const pr = pImg.naturalWidth / Math.max(1, pImg.naturalHeight);
  const tr = pw / ph;
  let dw = pw, dh = ph, dx = px, dy = py;
  if (pr > tr) { dw = ph * pr; dx = px - (dw - pw) / 2; }
  else { dh = pw / pr; dy = py - (dh - ph) / 2; }
  ctx.drawImage(pImg, dx, dy, dw, dh);
  // Subtle illustrative lock-screen clock
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `600 54px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('9:41', px + pw / 2, py + 112);
  ctx.restore();
  ctx.textAlign = 'left';

  // Crisp editorial footer (minimal, tasteful, zero intrusive watermark!)
  ctx.fillStyle = '#f5f3ee';
  ctx.font = `400 32px Georgia, serif`;
  ctx.fillText(label, 110, 96);
  ctx.fillStyle = 'rgba(245,243,238,0.58)';
  ctx.font = `400 16px "IBM Plex Mono", monospace`;
  ctx.fillText(`${desktopWp.title}  +  ${phoneWp.title}`, 110, 822);

  return canvas.toDataURL('image/png');
}
