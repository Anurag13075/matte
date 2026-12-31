import React, { useRef } from 'react';
import { Lock, Monitor, Smartphone, Columns2, LayoutGrid } from 'lucide-react';

export type PreviewDeviceMode = 'desktop' | 'lock' | 'home' | 'dual';

interface DevicePreviewProps {
  src: string;
  title: string;
  focalX: number;
  focalY: number;
  brightness: number;
  blurPx: number;
  mode: PreviewDeviceMode;
  onChangeMode: (m: PreviewDeviceMode) => void;
  onChangeFocal: (x: number, y: number) => void;
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({
  src,
  title,
  focalX,
  focalY,
  brightness,
  blurPx,
  mode,
  onChangeMode,
  onChangeFocal,
}) => {
  const dragRef = useRef<HTMLDivElement | null>(null);

  const handlePointer = (e: React.PointerEvent) => {
    const el = dragRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    onChangeFocal(Number(nx.toFixed(3)), Number(ny.toFixed(3)));
  };

  const imgStyle: React.CSSProperties = {
    objectPosition: `${focalX * 100}% ${focalY * 100}%`,
    filter: `brightness(${brightness}%) blur(${blurPx}px)`,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex border rounded-full p-0.5" style={{ borderColor: 'var(--mt-line)', background: 'var(--mt-surface)' }}>
          {(
            [
              { id: 'desktop', label: 'Desktop', icon: Monitor },
              { id: 'lock', label: 'Lock Screen', icon: Lock },
              { id: 'home', label: 'Home Screen', icon: LayoutGrid },
              { id: 'dual', label: 'Dual Span', icon: Columns2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeMode(tab.id)}
                className="h-7 px-3 rounded-full inline-flex items-center gap-1.5 text-[11.5px] font-medium cursor-pointer transition-colors"
                style={{
                  background: active ? 'var(--mt-ink)' : 'transparent',
                  color: active ? 'var(--mt-bg)' : 'var(--mt-ink-soft)',
                }}
              >
                <Icon className="w-3 h-3" />
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="font-mono-spec text-[10.5px]" style={{ color: 'var(--mt-ink-muted)' }}>
          Drag preview to shift crop focus ({Math.round(focalX * 100)}%, {Math.round(focalY * 100)}%)
        </span>
      </div>

      {/* Live Preview Stage */}
      <div
        className="w-full min-h-[340px] md:min-h-[420px] rounded-2xl border flex items-center justify-center p-5 md:p-8 overflow-hidden"
        style={{ background: 'var(--mt-surface)', borderColor: 'var(--mt-line)' }}
      >
        {(mode === 'desktop' || mode === 'dual') && (
          <div className={`w-full ${mode === 'dual' ? 'max-w-[780px]' : 'max-w-[660px]'}`}>
            <div
              ref={dragRef}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointer(e); }}
              onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) handlePointer(e); }}
              className={`relative w-full ${mode === 'dual' ? 'aspect-[32/9]' : 'aspect-[16/10]'} rounded-xl overflow-hidden border shadow-2xl cursor-move select-none`}
              style={{ borderColor: 'rgba(255,255,255,0.2)' }}
            >
              <img src={src} alt={title} draggable={false} style={imgStyle} className="w-full h-full object-cover" />
              {mode === 'dual' && (
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[5px] bg-black/90 border-x border-white/15 pointer-events-none" />
              )}
              {/* Subtle illustrative menu bar & dock */}
              <div className="absolute top-0 inset-x-0 h-5 bg-black/22 backdrop-blur-sm flex items-center justify-between px-3 text-[9px] font-mono-spec text-white/85 pointer-events-none">
                <span>MATTE OS</span>
                <span>9:41 AM</span>
              </div>
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 h-6 px-3 rounded-full bg-white/18 backdrop-blur-md border border-white/25 flex items-center gap-2 pointer-events-none">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className="w-3 h-3 rounded-[4px] bg-white/75" />
                ))}
              </div>
            </div>
            <div className="mx-auto mt-1.5 h-1.5 w-24 rounded-full bg-white/15" />
          </div>
        )}

        {(mode === 'lock' || mode === 'home') && (
          <div className="w-[228px]">
            <div
              ref={dragRef}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); handlePointer(e); }}
              onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) handlePointer(e); }}
              className="relative w-full aspect-[9/19.5] rounded-[34px] overflow-hidden border-[6px] shadow-2xl cursor-move select-none"
              style={{ borderColor: '#222226' }}
            >
              <img src={src} alt={title} draggable={false} style={imgStyle} className="w-full h-full object-cover" />
              {/* Camera pill */}
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full bg-black/90 pointer-events-none" />
              {mode === 'lock' ? (
                <div className="absolute top-12 inset-x-0 text-center text-white pointer-events-none drop-shadow-md">
                  <div className="text-[10px] font-medium tracking-wide opacity-90">Thursday, Dec 31</div>
                  <div className="text-[46px] font-semibold leading-none tracking-[-0.03em] mt-0.5">9:41</div>
                </div>
              ) : (
                <div className="absolute inset-x-4 top-14 grid grid-cols-4 gap-3 pointer-events-none">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="aspect-square rounded-[9px] bg-white/24 backdrop-blur-md border border-white/25" />
                  ))}
                </div>
              )}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 rounded-full bg-white/75 pointer-events-none" />
            </div>
            <div className="mt-2.5 text-center font-mono-spec text-[10px] flex items-center justify-center gap-1" style={{ color: 'var(--mt-ink-muted)' }}>
              <Smartphone className="w-3 h-3" /> {mode === 'lock' ? 'Lock Screen Safe Zones' : 'App Icon Readability'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
