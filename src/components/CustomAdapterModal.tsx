import React, { useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { DEVICE_PRESETS } from '../data/devices';
import { renderFittedWallpaperBlob, triggerBlobDownload } from '../core/fitEngine';
import { DevicePreview, type PreviewDeviceMode } from './DevicePreview';

export const CustomAdapterModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onRequireDownloadAuth: (itemId: string, kind: string, dims: string) => boolean;
}> = ({ open, onClose, onRequireDownloadAuth }) => {
  const [src, setSrc] = useState<string | null>(null);
  const [name, setName] = useState('custom-photo');
  const [devId, setDevId] = useState('iphone-16-pro');
  const [focalX, setFocalX] = useState(0.5);
  const [focalY, setFocalY] = useState(0.5);
  const [brightness, setBrightness] = useState(100);
  const [blurPx, setBlurPx] = useState(0);
  const [mode, setMode] = useState<PreviewDeviceMode>('lock');

  if (!open) return null;
  const dev = DEVICE_PRESETS.find((d) => d.id === devId) ?? DEVICE_PRESETS[0];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setName(f.name.replace(/\.[^.]+$/, ''));
    const r = new FileReader();
    r.onload = () => setSrc(String(r.result));
    r.readAsDataURL(f);
  };

  const handleExport = async () => {
    if (!src) return;
    if (!onRequireDownloadAuth('custom-adapter', 'adapter', `${dev.width}x${dev.height}`)) return;
    const { blob } = await renderFittedWallpaperBlob(src, {
      targetWidth: dev.width,
      targetHeight: dev.height,
      focalX,
      focalY,
      brightness,
      blurPx,
      format: 'image/png',
    });
    triggerBlobDownload(blob, `${name}-${dev.width}x${dev.height}.png`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(8px)' }} onClick={onClose}>
      <div className="w-full max-w-3xl rounded-2xl border p-6 max-h-[90vh] overflow-y-auto space-y-5" style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif-exhibit text-[24px] leading-none">Adapt Your Own Image</h2>
            <span className="font-mono-spec text-[10px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>100% Local · Never Uploaded</span>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full cursor-pointer hover:bg-white/10"><X className="w-4 h-4" /></button>
        </div>

        {!src ? (
          <label className="block border border-dashed rounded-2xl p-12 text-center cursor-pointer hover:border-[var(--mt-line-strong)]" style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)' }}>
            <Upload className="w-6 h-6 mx-auto mb-3 opacity-60" />
            <p className="text-[14px] font-medium">Choose any photo from your device</p>
            <p className="text-[12px] mt-1" style={{ color: 'var(--mt-ink-muted)' }}>Crop, blur, dim, and fit to exact screen dimensions privately in your browser.</p>
            <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </label>
        ) : (
          <div className="space-y-4">
            <DevicePreview
              src={src}
              title={name}
              focalX={focalX}
              focalY={focalY}
              brightness={brightness}
              blurPx={blurPx}
              mode={mode}
              onChangeMode={setMode}
              onChangeFocal={(x, y) => { setFocalX(x); setFocalY(y); }}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <select value={devId} onChange={(e) => setDevId(e.target.value)} className="h-9 px-3 rounded-lg border text-[12px]" style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}>
                {DEVICE_PRESETS.map((d) => <option key={d.id} value={d.id}>{d.label} ({d.width}×{d.height})</option>)}
              </select>
              <label className="block space-y-1">
                <span className="font-mono-spec text-[10px]">Blur {blurPx}px</span>
                <input type="range" min={0} max={32} value={blurPx} onChange={(e) => setBlurPx(Number(e.target.value))} className="mt-slider w-full" />
              </label>
              <label className="block space-y-1">
                <span className="font-mono-spec text-[10px]">Brightness {brightness}%</span>
                <input type="range" min={55} max={135} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-slider w-full" />
              </label>
            </div>
            <div className="flex justify-between items-center gap-2">
              <label className="text-[12px] underline cursor-pointer" style={{ color: 'var(--mt-ink-soft)' }}>
                Choose another photo
                <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
              </label>
              <button type="button" onClick={handleExport} className="h-10 px-5 rounded-full inline-flex items-center gap-2 text-[13px] font-medium cursor-pointer" style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}>
                <Download className="w-4 h-4" /> Export {dev.width}×{dev.height}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
