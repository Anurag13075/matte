import React, { useEffect, useState } from 'react';
import { Check, Download, Share2, X } from 'lucide-react';
import { DEVICE_PRESETS, suggestUserDisplay } from '../data/devices';
import { WALLPAPER_LIBRARY } from '../data/wallpapers';
import { renderShareSetupCard, triggerBlobDownload } from '../core/fitEngine';

interface MyScreensModalProps {
  open: boolean;
  selectedIds: string[];
  onChangeSelected: (ids: string[]) => void;
  onClose: () => void;
  onRequireDownloadAuth: (itemId: string, kind: string, dims: string) => boolean;
}

export const MyScreensModal: React.FC<MyScreensModalProps> = ({
  open,
  selectedIds,
  onChangeSelected,
  onClose,
  onRequireDownloadAuth,
}) => {
  const [tab, setTab] = useState<'screens' | 'share'>('screens');
  const [desktopId, setDesktopId] = useState('obsidian-bloom');
  const [phoneId, setPhoneId] = useState('moon-post-office');
  const [setupUrl, setSetupUrl] = useState<string>('');
  const detected = suggestUserDisplay();

  useEffect(() => {
    if (!open || tab !== 'share') return;
    const dWp = WALLPAPER_LIBRARY.find((w) => w.id === desktopId) ?? WALLPAPER_LIBRARY[0];
    const pWp = WALLPAPER_LIBRARY.find((w) => w.id === phoneId) ?? WALLPAPER_LIBRARY[3];
    void renderShareSetupCard(dWp, pWp).then(setSetupUrl);
  }, [open, tab, desktopId, phoneId]);

  if (!open) return null;

  const toggle = (id: string) => {
    onChangeSelected(
      selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.68)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border p-6 max-h-[90vh] overflow-y-auto space-y-5"
        style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="inline-flex border rounded-full p-0.5" style={{ borderColor: 'var(--mt-line)' }}>
            <button
              type="button"
              onClick={() => setTab('screens')}
              className="h-7 px-3.5 rounded-full text-[12px] font-medium cursor-pointer"
              style={{
                background: tab === 'screens' ? 'var(--mt-ink)' : 'transparent',
                color: tab === 'screens' ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
              }}
            >
              My Screens ({selectedIds.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('share')}
              className="h-7 px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer"
              style={{
                background: tab === 'share' ? 'var(--mt-ink)' : 'transparent',
                color: tab === 'share' ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
              }}
            >
              <Share2 className="w-3 h-3" /> Share My Setup
            </button>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full cursor-pointer hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {tab === 'screens' ? (
          <div className="space-y-4">
            <p className="text-[13px]" style={{ color: 'var(--mt-ink-soft)' }}>
              Select the displays you own once. Every artwork then unlocks a one-click <strong>Download My Setup (.zip)</strong> fitted to every screen.
            </p>
            <p className="font-mono-spec text-[10.5px] p-2.5 rounded-lg border" style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink-soft)' }}>
              {detected.note}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEVICE_PRESETS.map((d) => {
                const active = selectedIds.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggle(d.id)}
                    className="p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--mt-ink)' : 'var(--mt-line)',
                      background: active ? 'var(--mt-surface-elevated)' : 'var(--mt-bg)',
                    }}
                  >
                    <div>
                      <div className="text-[13px] font-medium">{d.label}</div>
                      <div className="font-mono-spec text-[10.5px]" style={{ color: 'var(--mt-ink-muted)' }}>
                        {d.width}×{d.height} · {d.ratioLabel}
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4" style={{ color: 'var(--mt-ok)' }} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-mono-spec text-[10px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>Desktop Wallpaper</span>
                <select value={desktopId} onChange={(e) => setDesktopId(e.target.value)} className="w-full h-9 px-3 rounded-lg border text-[12.5px]" style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}>
                  {WALLPAPER_LIBRARY.filter((w) => w.orientation === 'desktop').map((w) => (
                    <option key={w.id} value={w.id}>{w.title}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-mono-spec text-[10px] uppercase" style={{ color: 'var(--mt-ink-muted)' }}>Phone Wallpaper</span>
                <select value={phoneId} onChange={(e) => setPhoneId(e.target.value)} className="w-full h-9 px-3 rounded-lg border text-[12.5px]" style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-bg)', color: 'var(--mt-ink)' }}>
                  {WALLPAPER_LIBRARY.map((w) => (
                    <option key={w.id} value={w.id}>{w.title}</option>
                  ))}
                </select>
              </label>
            </div>
            {setupUrl && (
              <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--mt-line)' }}>
                <img src={setupUrl} alt="Share My Setup X Card" className="w-full h-auto block" />
              </div>
            )}
            <button
              type="button"
              onClick={async () => {
                if (!setupUrl) return;
                if (!onRequireDownloadAuth(`setup-${desktopId}-${phoneId}`, 'setup-card', '1600x900')) return;
                const res = await fetch(setupUrl);
                triggerBlobDownload(await res.blob(), 'matte-share-my-setup-1600x900.png');
              }}
              className="w-full h-10 rounded-full inline-flex items-center justify-center gap-2 text-[13px] font-medium cursor-pointer"
              style={{ background: 'var(--mt-ink)', color: 'var(--mt-bg)' }}
            >
              <Download className="w-4 h-4" /> Download 1600×900 X Showcase Card
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
