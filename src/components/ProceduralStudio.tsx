import React, { useEffect, useRef, useState } from 'react';
import { Download, Lock, RefreshCw, Shuffle, Unlock, X } from 'lucide-react';
import {
  PROC_PALETTES,
  PROCEDURAL_ENGINES,
  renderProceduralWallpaper,
  type ProceduralConfig,
} from '../core/proceduralEngine';
import { triggerBlobDownload } from '../core/fitEngine';

interface ProceduralStudioProps {
  initialConfig?: ProceduralConfig | null;
  onClose: () => void;
  onRequireDownloadAuth: (itemId: string, kind: string, dims: string) => boolean;
}

const EXPORT_TARGETS = [
  { id: '4k', label: '4K Desktop 16:9 (3840×2160)', w: 3840, h: 2160 },
  { id: '5k', label: '5K Retina 16:9 (5120×2880)', w: 5120, h: 2880 },
  { id: 'uw', label: 'Ultrawide 21:9 (3440×1440)', w: 3440, h: 1440 },
  { id: 'ipad', label: 'iPad Pro 4:3 (2732×2048)', w: 2732, h: 2048 },
  { id: 'iphone', label: 'iPhone 16 Pro 9:16 (1206×2622)', w: 1206, h: 2622 },
  { id: 'pixel', label: 'Pixel 9 9:20 (1080×2424)', w: 1080, h: 2424 },
];

export const ProceduralStudio: React.FC<ProceduralStudioProps> = ({ initialConfig, onClose, onRequireDownloadAuth }) => {
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [cfg, setCfg] = useState<ProceduralConfig>(() =>
    initialConfig ?? {
      style: 'paper-folds',
      paletteId: 'obsidian-amber',
      seed: 4219,
      grain: 0.28,
      density: 1.0,
      minimal: false,
    }
  );
  const [lockPalette, setLockPalette] = useState(false);
  const [targetId, setTargetId] = useState('4k');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const target = EXPORT_TARGETS.find((t) => t.id === targetId) ?? EXPORT_TARGETS[0];

  useEffect(() => {
    const c = previewRef.current;
    if (!c) return;
    const isPortrait = target.h > target.w;
    c.width = isPortrait ? 540 : 1200;
    c.height = isPortrait ? Math.round((540 * target.h) / target.w) : Math.round((1200 * target.h) / target.w);
    renderProceduralWallpaper(c, cfg);
  }, [cfg, target.w, target.h]);

  const randomize = () => {
    const nextStyle = PROCEDURAL_ENGINES[Math.floor(Math.random() * PROCEDURAL_ENGINES.length)].id;
    const nextPal = lockPalette
      ? cfg.paletteId
      : PROC_PALETTES[Math.floor(Math.random() * PROC_PALETTES.length)].id;
    setCfg((p) => ({
      ...p,
      style: nextStyle,
      paletteId: nextPal,
      seed: Math.floor(Math.random() * 89999) + 10000,
    }));
  };

  const makeAmoled = () => {
    setCfg((p) => ({
      ...p,
      style: 'noir-prism',
      paletteId: 'obsidian-amber',
      seed: Math.floor(Math.random() * 89999) + 10000,
    }));
  };

  const exportNative = async () => {
    if (!onRequireDownloadAuth(`studio-${cfg.style}-${cfg.seed}`, 'studio', `${target.w}x${target.h}`)) return;
    setBusy(true);
    setToast(null);
    await new Promise((r) => setTimeout(r, 30));
    try {
      const out = document.createElement('canvas');
      out.width = target.w;
      out.height = target.h;
      renderProceduralWallpaper(out, cfg);
      const blob = await new Promise<Blob>((resolve, reject) =>
        out.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), 'image/png')
      );
      triggerBlobDownload(blob, `matte-${cfg.style}-${cfg.seed}-${target.w}x${target.h}.png`);
      setToast(`Exported TRUE NATIVE ${target.w}×${target.h} PNG`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-hidden" style={{ background: 'var(--mt-bg)' }}>
      <header className="h-14 px-4 md:px-6 border-b flex items-center justify-between gap-4 shrink-0" style={{ borderColor: 'var(--mt-line)' }}>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} className="h-8 w-8 rounded-full border flex items-center justify-center cursor-pointer" style={{ borderColor: 'var(--mt-line)' }} aria-label="Close studio">
            <X className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-serif-exhibit text-[22px] leading-none">Procedural 4K Studio</h2>
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.06em]" style={{ color: 'var(--mt-ok)' }}>
              20 Engines · 20 Harmonies · Zero Upscaling
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={randomize}
            className="h-8 px-3.5 rounded-full border inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer"
            style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}
          >
            <Shuffle className="w-3.5 h-3.5" /> Surprise Me
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={exportNative}
            className="h-8 px-4 rounded-full inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer disabled:opacity-60"
            style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
          >
            <Download className="w-3.5 h-3.5" />
            {busy ? 'Rendering…' : `Export ${target.w}×${target.h}`}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 md:p-10 flex flex-col items-center justify-center gap-4">
          <canvas
            ref={previewRef}
            className="max-w-full max-h-[70vh] rounded-xl border shadow-2xl"
            style={{ borderColor: 'var(--mt-line)' }}
          />
          {toast && <span className="font-mono-spec text-[11.5px]" style={{ color: 'var(--mt-ok)' }}>{toast}</span>}
        </div>

        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l p-5 space-y-5 overflow-y-auto" style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line)' }}>
          <div className="space-y-2">
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--mt-ink-muted)' }}>
              Engine ({PROCEDURAL_ENGINES.length})
            </span>
            <div className="grid grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1">
              {PROCEDURAL_ENGINES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCfg((p) => ({ ...p, style: s.id }))}
                  className="h-8 px-2.5 rounded-lg border text-left text-[12px] cursor-pointer transition-colors truncate"
                  style={{
                    borderColor: cfg.style === s.id ? 'var(--mt-ink)' : 'var(--mt-line)',
                    background: cfg.style === s.id ? 'var(--mt-ink)' : 'var(--mt-bg)',
                    color: cfg.style === s.id ? 'var(--mt-bg)' : 'var(--mt-ink)',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-spec text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--mt-ink-muted)' }}>
                Color Harmony ({PROC_PALETTES.length})
              </span>
              <button
                type="button"
                onClick={() => setLockPalette((v) => !v)}
                className="font-mono-spec text-[10px] inline-flex items-center gap-1 cursor-pointer"
                style={{ color: lockPalette ? 'var(--mt-ok)' : 'var(--mt-ink-muted)' }}
              >
                {lockPalette ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                {lockPalette ? 'Locked' : 'Lock'}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {PROC_PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCfg((prev) => ({ ...prev, paletteId: p.id }))}
                  title={p.name}
                  className="p-1.5 rounded-lg border text-left cursor-pointer"
                  style={{
                    borderColor: cfg.paletteId === p.id ? 'var(--mt-ink)' : 'var(--mt-line)',
                    background: 'var(--mt-bg)',
                  }}
                >
                  <div className="h-3.5 w-full rounded-sm mb-1" style={{ background: `linear-gradient(90deg, ${p.bg}, ${p.colors[0]}, ${p.colors[1]})` }} />
                  <span className="text-[9.5px] block truncate">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="block space-y-1.5">
              <div className="flex justify-between font-mono-spec text-[10px]" style={{ color: 'var(--mt-ink-soft)' }}>
                <span>FILM GRAIN</span><span>{Math.round(cfg.grain * 100)}%</span>
              </div>
              <input type="range" min={0} max={1} step={0.05} value={cfg.grain} onChange={(e) => setCfg((p) => ({ ...p, grain: Number(e.target.value) }))} className="mt-slider w-full" />
            </label>
            <label className="block space-y-1.5">
              <div className="flex justify-between font-mono-spec text-[10px]" style={{ color: 'var(--mt-ink-soft)' }}>
                <span>DENSITY</span><span>{Math.round(cfg.density * 100)}%</span>
              </div>
              <input type="range" min={0.3} max={1.5} step={0.05} value={cfg.density} onChange={(e) => setCfg((p) => ({ ...p, density: Number(e.target.value) }))} className="mt-slider w-full" />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={makeAmoled} className="h-8 px-3 rounded-full border text-[11.5px] cursor-pointer" style={{ borderColor: 'var(--mt-line)' }}>
              AMOLED Edition
            </button>
            <button type="button" onClick={() => setCfg((p) => ({ ...p, minimal: !p.minimal }))} className="h-8 px-3 rounded-full border text-[11.5px] cursor-pointer" style={{ borderColor: cfg.minimal ? 'var(--mt-ink)' : 'var(--mt-line)' }}>
              {cfg.minimal ? 'Minimal On' : 'Minimal Version'}
            </button>
            <button type="button" onClick={() => setCfg((p) => ({ ...p, seed: Math.floor(Math.random() * 89999) + 10000 }))} className="h-8 px-3 rounded-full border inline-flex items-center gap-1 text-[11.5px] font-mono-spec cursor-pointer" style={{ borderColor: 'var(--mt-line)' }}>
              <RefreshCw className="w-3 h-3" /> #{cfg.seed}
            </button>
          </div>

          <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--mt-line)' }}>
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--mt-ink-muted)' }}>
              Native Output Target
            </span>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border text-[12.5px] cursor-pointer"
              style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}
            >
              {EXPORT_TARGETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
        </aside>
      </div>
    </div>
  );
};
