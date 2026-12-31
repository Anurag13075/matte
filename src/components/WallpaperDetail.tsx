import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { getRelatedWallpapers, type WallpaperItem } from '../data/wallpapers';
import { DEVICE_PRESETS, type DevicePreset } from '../data/devices';
import {
  checkUpscaleStatus,
  exportMyScreensZip,
  renderFittedWallpaperBlob,
  triggerBlobDownload,
} from '../core/fitEngine';
import {
  renderProceduralToBlob,
  renderProceduralToDataURL,
  type ProceduralConfig,
} from '../core/proceduralEngine';
import { DevicePreview, type PreviewDeviceMode } from './DevicePreview';
import { ProceduralThumb } from './ProceduralThumb';

interface WallpaperDetailProps {
  item: WallpaperItem;
  isFavorite: boolean;
  myScreensIds: string[];
  onToggleFavorite: () => void;
  onSelectRelated: (id: string) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenStudio: (initialConfig?: ProceduralConfig) => void;
  onRequireDownloadAuth: (itemId: string, kind: string, dims: string) => boolean;
}

export const WallpaperDetail: React.FC<WallpaperDetailProps> = ({
  item,
  isFavorite,
  myScreensIds,
  onToggleFavorite,
  onSelectRelated,
  onClose,
  onPrev,
  onNext,
  onOpenStudio,
  onRequireDownloadAuth,
}) => {
  const pickDefaultDevice = (wp: WallpaperItem): DevicePreset => {
    if (wp.aspectKey === 'mobile') return DEVICE_PRESETS.find((d) => d.id === 'iphone-16-pro')!;
    if (wp.aspectKey === 'ultrawide') return DEVICE_PRESETS.find((d) => d.id === 'uw-3440') ?? DEVICE_PRESETS.find((d) => d.category === 'ultrawide') ?? DEVICE_PRESETS[0];
    if (wp.aspectKey === 'tablet') return DEVICE_PRESETS.find((d) => d.category === 'tablet') ?? DEVICE_PRESETS[0];
    return DEVICE_PRESETS.find((d) => d.id === 'mbp-14') ?? DEVICE_PRESETS[0];
  };

  const defaultDev = pickDefaultDevice(item);

  const [selectedDevId, setSelectedDevId] = useState(defaultDev.id);
  const [customW, setCustomW] = useState(defaultDev.width);
  const [customH, setCustomH] = useState(defaultDev.height);
  const [focalX, setFocalX] = useState(item.focalPoint.x);
  const [focalY, setFocalY] = useState(item.focalPoint.y);
  const [brightness, setBrightness] = useState(100);
  const [blurPx, setBlurPx] = useState(0);
  const [format, setFormat] = useState<'image/png' | 'image/webp' | 'image/jpeg'>('image/png');
  const [previewMode, setPreviewMode] = useState<PreviewDeviceMode>(
    item.orientation === 'mobile' ? 'lock' : 'desktop'
  );
  const [busy, setBusy] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const previewSrc = useMemo(() => {
    if (!item.proceduralConfig) return item.src;
    if (item.aspectKey === 'mobile') {
      return renderProceduralToDataURL(item.proceduralConfig, 560, 1216, 'image/jpeg', 0.92);
    }
    if (item.aspectKey === 'ultrawide') {
      return renderProceduralToDataURL(item.proceduralConfig, 1280, 536, 'image/jpeg', 0.92);
    }
    if (item.aspectKey === 'tablet') {
      return renderProceduralToDataURL(item.proceduralConfig, 1080, 810, 'image/jpeg', 0.92);
    }
    return renderProceduralToDataURL(item.proceduralConfig, 1200, 675, 'image/jpeg', 0.92);
  }, [item.id, item.src, item.aspectKey, item.proceduralConfig]);

  const related = useMemo(() => getRelatedWallpapers(item, 6), [item]);

  useEffect(() => {
    setFocalX(item.focalPoint.x);
    setFocalY(item.focalPoint.y);
    setBrightness(100);
    setBlurPx(0);
    const d = pickDefaultDevice(item);
    setSelectedDevId(d.id);
    setCustomW(item.aspectKey === 'ultrawide' || item.aspectKey === 'tablet' ? item.nativeWidth : d.width);
    setCustomH(item.aspectKey === 'ultrawide' || item.aspectKey === 'tablet' ? item.nativeHeight : d.height);
    setPreviewMode(item.aspectKey === 'mobile' ? 'lock' : item.aspectKey === 'ultrawide' ? 'dual' : 'desktop');
  }, [item.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  const handleSelectDevice = (d: DevicePreset) => {
    setSelectedDevId(d.id);
    setCustomW(d.width);
    setCustomH(d.height);
    if (d.category === 'phone') setPreviewMode('lock');
    else if (d.category === 'dual' || d.category === 'ultrawide') setPreviewMode('dual');
    else setPreviewMode('desktop');
  };

  const isProcedural = Boolean(item.proceduralConfig);
  const upscale = isProcedural
    ? { isUpscaled: false, ratio: 1 }
    : checkUpscaleStatus(item.nativeWidth, item.nativeHeight, customW, customH);
  const myScreens = DEVICE_PRESETS.filter((d) => myScreensIds.includes(d.id));

  const handleDownloadExact = async () => {
    if (!onRequireDownloadAuth(item.id, 'exact', `${customW}x${customH}`)) return;
    setBusy(true);
    try {
      const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
      let blob: Blob;
      if (item.proceduralConfig) {
        blob = await renderProceduralToBlob(
          item.proceduralConfig,
          Math.max(100, Math.min(7680, Math.round(customW))),
          Math.max(100, Math.min(4320, Math.round(customH))),
          format,
          0.94,
          brightness,
          blurPx
        );
      } else {
        const rendered = await renderFittedWallpaperBlob(item.src, {
          targetWidth: customW,
          targetHeight: customH,
          focalX,
          focalY,
          brightness,
          blurPx,
          format,
        });
        blob = rendered.blob;
      }
      triggerBlobDownload(blob, `matte-${item.id}-${customW}x${customH}.${ext}`);
      setToast(
        isProcedural
          ? `Exported true native ${customW}×${customH} ${ext.toUpperCase()}`
          : `Downloaded ${customW}×${customH} ${ext.toUpperCase()}`
      );
      setTimeout(() => setToast(null), 2600);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadNative = async () => {
    if (!onRequireDownloadAuth(item.id, 'native', `${item.nativeWidth}x${item.nativeHeight}`)) return;
    if (item.proceduralConfig) {
      setBusy(true);
      try {
        const blob = await renderProceduralToBlob(
          item.proceduralConfig,
          item.nativeWidth,
          item.nativeHeight,
          'image/png'
        );
        triggerBlobDownload(blob, `matte-${item.id}-${item.nativeWidth}x${item.nativeHeight}.png`);
        setToast(`Exported true native ${item.nativeWidth}×${item.nativeHeight} PNG`);
        setTimeout(() => setToast(null), 2400);
      } finally {
        setBusy(false);
      }
      return;
    }
    const res = await fetch(item.src);
    const blob = await res.blob();
    const ext = item.src.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
    triggerBlobDownload(blob, `matte-${item.id}-native-${item.nativeWidth}x${item.nativeHeight}.${ext}`);
    setToast(`Downloaded native master (${item.nativeWidth}×${item.nativeHeight})`);
    setTimeout(() => setToast(null), 2400);
  };

  const handleDownloadMySetup = async () => {
    if (myScreens.length === 0 || zipBusy) return;
    if (!onRequireDownloadAuth(item.id, 'zip', `${myScreens.length}screens`)) return;
    setZipBusy(true);
    try {
      const res = await exportMyScreensZip(item, myScreens, focalX, focalY, brightness, blurPx);
      setToast(`Saved ${res.fileName} (${res.count} screens)`);
      setTimeout(() => setToast(null), 2600);
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ background: 'var(--mt-bg)' }}
    >
      {/* Minimal Detail Header */}
      <header
        className="h-14 px-4 md:px-6 border-b flex items-center justify-between gap-4 shrink-0"
        style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer hover:border-[var(--mt-line-strong)]"
            style={{ borderColor: 'var(--mt-line)' }}
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="font-serif-exhibit text-[22px] leading-none truncate">{item.title}</h2>
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--mt-ink-muted)' }}>
              {item.collectionLabel} · {isProcedural ? `True Native ${item.nativeWidth}×${item.nativeHeight}` : `Native ${item.nativeWidth}×${item.nativeHeight}`}
              {item.isAmoled ? ' · True Black AMOLED' : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isProcedural && item.proceduralConfig && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStudio(item.proceduralConfig);
              }}
              className="hidden sm:inline-flex h-8 px-3 rounded-full border items-center gap-1.5 text-[12px] font-medium cursor-pointer"
              style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Remix in Studio
            </button>
          )}
          <button type="button" onClick={onPrev} className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer" style={{ borderColor: 'var(--mt-line)' }} aria-label="Previous wallpaper">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={onNext} className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer" style={{ borderColor: 'var(--mt-line)' }} aria-label="Next wallpaper">
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleFavorite}
            className="h-8 px-3 rounded-full border inline-flex items-center gap-1.5 text-[12px] cursor-pointer"
            style={{
              borderColor: isFavorite ? 'var(--mt-ink)' : 'var(--mt-line)',
              background: isFavorite ? 'var(--mt-ink)' : 'transparent',
              color: isFavorite ? 'var(--mt-bg)' : 'var(--mt-ink)',
            }}
          >
            <Heart className="w-3.5 h-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
            <span className="hidden sm:inline">{isFavorite ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Interactive Device Preview Stage */}
          <div className="lg:col-span-8 space-y-5">
            <DevicePreview
              src={previewSrc}
              title={item.title}
              focalX={focalX}
              focalY={focalY}
              brightness={brightness}
              blurPx={blurPx}
              mode={previewMode}
              onChangeMode={setPreviewMode}
              onChangeFocal={(x, y) => { setFocalX(x); setFocalY(y); }}
            />

            <p className="text-[14px] leading-relaxed max-w-[66ch]" style={{ color: 'var(--mt-ink-soft)' }}>
              {item.description}
            </p>

            {/* Color Palette Swatches (1-click copy hex) */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-spec text-[10px] uppercase tracking-[0.08em] mr-1" style={{ color: 'var(--mt-ink-muted)' }}>
                Palette:
              </span>
              {item.dominantColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(hex); } catch {}
                    setCopiedHex(hex);
                    setTimeout(() => setCopiedHex(null), 1300);
                  }}
                  className="h-7 pl-1.5 pr-2.5 rounded-full border inline-flex items-center gap-1.5 font-mono-spec text-[10.5px] cursor-pointer"
                  style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
                >
                  <span className="w-4 h-4 rounded-full border border-black/15" style={{ background: hex }} />
                  {copiedHex === hex ? <><Check className="w-3 h-3" /> Copied</> : hex}
                </button>
              ))}
            </div>

            {/* Honest Source & License Trace */}
            <div className="pt-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono-spec text-[11px]" style={{ borderColor: 'var(--mt-line)', color: 'var(--mt-ink-soft)' }}>
              <div><span className="block text-[9.5px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>Creator</span>{item.creator}</div>
              <div><span className="block text-[9.5px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>Method</span>{item.sourceMethod}</div>
              <div><span className="block text-[9.5px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>License</span>{item.license}</div>
            </div>

            {/* Matching & Related Discovery Strip */}
            {related.length > 0 && (
              <div className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--mt-line)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium">Related editions &amp; harmonies</span>
                  <span className="font-mono-spec text-[10px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>
                    {item.field} · {related.length} matches
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectRelated(rel.id)}
                      className="group text-left rounded-xl overflow-hidden border cursor-pointer transition-transform hover:-translate-y-0.5"
                      style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
                    >
                      {rel.proceduralConfig ? (
                        <ProceduralThumb
                          config={rel.proceduralConfig}
                          aspectKey={rel.aspectKey === 'mobile' ? 'tablet' : rel.aspectKey}
                          alt={rel.title}
                          bgHint={rel.dominantColors[0]}
                        />
                      ) : (
                        <div className="aspect-[16/10] w-full overflow-hidden" style={{ background: rel.dominantColors[0] }}>
                          <img src={rel.src} alt={rel.title} className="w-full h-full object-cover block" />
                        </div>
                      )}
                      <div className="px-2.5 py-2 flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-medium truncate">{rel.title}</span>
                        <span className="font-mono-spec text-[9.5px] shrink-0" style={{ color: 'var(--mt-ink-muted)' }}>
                          {rel.aspectKey === 'mobile' ? '9:16' : rel.aspectKey === 'ultrawide' ? '21:9' : rel.aspectKey === 'tablet' ? '4:3' : '16:9'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Device Fit & Exact Export Panel */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border p-5 space-y-4" style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line)' }}>
              <div className="flex items-center justify-between">
                <span className="font-mono-spec text-[10.5px] uppercase tracking-[0.08em]" style={{ color: 'var(--mt-ink-soft)' }}>
                  {isProcedural ? 'Native Target Export' : 'Exact Device Fit'}
                </span>
                <button
                  type="button"
                  onClick={handleDownloadNative}
                  className="font-mono-spec text-[10.5px] underline cursor-pointer"
                  style={{ color: 'var(--mt-ink-soft)' }}
                >
                  {isProcedural ? `${item.nativeWidth}×${item.nativeHeight} PNG` : 'Native master'}
                </button>
              </div>

              <select
                value={selectedDevId}
                onChange={(e) => {
                  const found = DEVICE_PRESETS.find((d) => d.id === e.target.value);
                  if (found) handleSelectDevice(found);
                }}
                className="w-full h-10 px-3 rounded-xl border text-[13px] cursor-pointer outline-none"
                style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}
              >
                {DEVICE_PRESETS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label} — {d.width}×{d.height}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="font-mono-spec text-[9.5px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>Width (px)</span>
                  <input
                    type="number"
                    min={100}
                    max={7680}
                    value={customW}
                    onChange={(e) => setCustomW(Number(e.target.value))}
                    className="w-full h-9 px-3 mt-1 rounded-lg border font-mono-spec text-[12px]"
                    style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}
                  />
                </label>
                <label className="block">
                  <span className="font-mono-spec text-[9.5px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>Height (px)</span>
                  <input
                    type="number"
                    min={100}
                    max={4320}
                    value={customH}
                    onChange={(e) => setCustomH(Number(e.target.value))}
                    className="w-full h-9 px-3 mt-1 rounded-lg border font-mono-spec text-[12px]"
                    style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}
                  />
                </label>
              </div>

              {/* Honest Resolution Notice */}
              {isProcedural ? (
                <div className="font-mono-spec text-[10.5px] flex items-center gap-1.5" style={{ color: 'var(--mt-ok)' }}>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  Renders true native {customW}×{customH} directly from seed {item.editionCode} — zero upscaling
                </div>
              ) : upscale.isUpscaled ? (
                <div className="p-3 rounded-xl border text-[11.5px] flex items-start gap-2" style={{ borderColor: 'rgba(251,191,36,0.35)', background: 'rgba(251,191,36,0.08)', color: 'var(--mt-warn)' }}>
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Upscaled {upscale.ratio}× from native {item.nativeWidth}×{item.nativeHeight}. Never falsely labeled native 4K.{' '}
                    <button type="button" onClick={() => { onClose(); onOpenStudio(); }} className="underline cursor-pointer">
                      Make true native 4K →
                    </button>
                  </span>
                </div>
              ) : (
                <div className="font-mono-spec text-[10.5px] flex items-center gap-1.5" style={{ color: 'var(--mt-ok)' }}>
                  <Check className="w-3.5 h-3.5" />
                  Within native resolution ({item.nativeWidth}×{item.nativeHeight})
                </div>
              )}

              {/* Tone / Blur for Home Screen legibility */}
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--mt-line)' }}>
                <label className="block space-y-1.5">
                  <div className="flex justify-between font-mono-spec text-[10px]" style={{ color: 'var(--mt-ink-soft)' }}>
                    <span>BRIGHTNESS</span>
                    <span>{brightness}%</span>
                  </div>
                  <input type="range" min={55} max={135} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-slider w-full" />
                </label>
                <label className="block space-y-1.5">
                  <div className="flex justify-between font-mono-spec text-[10px]" style={{ color: 'var(--mt-ink-soft)' }}>
                    <span>HOME-SCREEN BLUR</span>
                    <span>{blurPx}px</span>
                  </div>
                  <input type="range" min={0} max={32} value={blurPx} onChange={(e) => setBlurPx(Number(e.target.value))} className="mt-slider w-full" />
                </label>
              </div>

              {/* Format Switch */}
              <div className="grid grid-cols-3 border rounded-lg overflow-hidden" style={{ borderColor: 'var(--mt-line)' }}>
                {(['image/png', 'image/webp', 'image/jpeg'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className="h-8 font-mono-spec text-[10.5px] uppercase cursor-pointer border-r last:border-r-0"
                    style={{
                      borderColor: 'var(--mt-line)',
                      background: format === f ? 'var(--mt-ink)' : 'transparent',
                      color: format === f ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
                    }}
                  >
                    {f.split('/')[1]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleDownloadExact}
                className="w-full h-11 rounded-full inline-flex items-center justify-center gap-2 text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
                style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
              >
                <Download className="w-4 h-4" />
                {busy ? 'Rendering native pixels…' : `Download ${customW}×${customH}`}
              </button>

              {myScreens.length > 0 && (
                <button
                  type="button"
                  disabled={zipBusy}
                  onClick={handleDownloadMySetup}
                  className="w-full h-10 rounded-full border inline-flex items-center justify-center gap-2 text-[12.5px] font-medium cursor-pointer"
                  style={{ borderColor: 'var(--mt-line-strong)', background: 'var(--mt-bg)' }}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {zipBusy ? 'Building setup ZIP…' : `Download My Setup (${myScreens.length} screens)`}
                </button>
              )}

              {toast && (
                <p className="text-center font-mono-spec text-[11px]" style={{ color: 'var(--mt-ok)' }}>
                  {toast}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
