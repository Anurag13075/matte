export type DeviceCategory =
  | 'desktop'
  | 'laptop'
  | 'ultrawide'
  | 'phone'
  | 'tablet'
  | 'tv'
  | 'watch'
  | 'dual';

export interface DevicePreset {
  id: string;
  label: string;
  category: DeviceCategory;
  width: number;
  height: number;
  ratioLabel: string;
  verifiedSpec?: boolean;
}

export const DEVICE_PRESETS: DevicePreset[] = [
  // Verified flagship manufacturer specs
  { id: 'mbp-14', label: 'MacBook Pro 14"', category: 'laptop', width: 3024, height: 1964, ratioLabel: '1.54:1', verifiedSpec: true },
  { id: 'mbp-16', label: 'MacBook Pro 16"', category: 'laptop', width: 3456, height: 2234, ratioLabel: '1.55:1', verifiedSpec: true },
  { id: 'iphone-16-pro', label: 'iPhone 16 Pro', category: 'phone', width: 1206, height: 2622, ratioLabel: '9:19.5', verifiedSpec: true },
  { id: 'pixel-9', label: 'Google Pixel 9', category: 'phone', width: 1080, height: 2424, ratioLabel: '9:20.2', verifiedSpec: true },
  { id: 'ipad-pro-13', label: 'iPad Pro 13" (Portrait)', category: 'tablet', width: 2064, height: 2752, ratioLabel: '3:4', verifiedSpec: true },
  { id: 'ipad-pro-13-land', label: 'iPad Pro 13" (Landscape)', category: 'tablet', width: 2752, height: 2064, ratioLabel: '4:3', verifiedSpec: true },

  // Standard displays
  { id: 'fhd', label: '1080p Full HD', category: 'desktop', width: 1920, height: 1080, ratioLabel: '16:9', verifiedSpec: true },
  { id: 'qhd', label: '1440p QHD', category: 'desktop', width: 2560, height: 1440, ratioLabel: '16:9', verifiedSpec: true },
  { id: '4k', label: '4K UHD', category: 'desktop', width: 3840, height: 2160, ratioLabel: '16:9', verifiedSpec: true },
  { id: '5k', label: '5K Retina', category: 'desktop', width: 5120, height: 2880, ratioLabel: '16:9', verifiedSpec: true },
  { id: 'wuxga', label: '16:10 Laptop (1920×1200)', category: 'laptop', width: 1920, height: 1200, ratioLabel: '16:10', verifiedSpec: true },
  { id: 'uwqhd', label: 'Ultrawide 21:9', category: 'ultrawide', width: 3440, height: 1440, ratioLabel: '21:9', verifiedSpec: true },
  { id: 'suw', label: 'Super-Ultrawide 32:9', category: 'ultrawide', width: 5120, height: 1440, ratioLabel: '32:9', verifiedSpec: true },
  { id: 'dual-1440', label: 'Dual 1440p Span', category: 'dual', width: 5120, height: 1440, ratioLabel: '32:9' },
  { id: 'phone-1440', label: 'QHD+ Android Phone', category: 'phone', width: 1440, height: 3120, ratioLabel: '9:19.5' },
  { id: 'tv-4k', label: '4K OLED TV', category: 'tv', width: 3840, height: 2160, ratioLabel: '16:9', verifiedSpec: true },
  { id: 'watch', label: 'Smartwatch Face', category: 'watch', width: 416, height: 496, ratioLabel: '5:6' },
];

export const DEFAULT_MY_SCREENS = ['mbp-14', 'iphone-16-pro', 'uwqhd'];

export function suggestUserDisplay(): { width: number; height: number; dpr: number; note: string } {
  const sw = window.screen?.width || 1440;
  const sh = window.screen?.height || 900;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  return {
    width: Math.round(sw * dpr),
    height: Math.round(sh * dpr),
    dpr,
    note: `Detected logical ${sw}×${sh} @ ${dpr}× DPR (browser estimate — verify against your display specs).`,
  };
}
