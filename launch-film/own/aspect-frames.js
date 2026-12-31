import { scene } from '../core.js';

// Bold drafting frames snapping across 16:9 -> 9:16 -> 21:9 -> 4:3 around the fixed mark
scene('aspect-frames', { read: 10, busy: 1, grounds: ['light'] }, (S) => {
  const frames = [
    { w: 1220, h: 686, label: '16:9 · 3840 × 2160', accent: '#2563eb' },
    { w: 430, h: 900, label: '9:16 · 1206 × 2622', accent: '#d48d3a' },
    { w: 1560, h: 652, label: '21:9 · 3440 × 1440', accent: '#0d3982' },
    { w: 880, h: 660, label: '4:3 · 2732 × 2048', accent: '#b85e43' },
  ];

  const svgHost = S.svg(
    `<line x1="${S.cx}" y1="${40 * S.u}" x2="${S.cx}" y2="${S.H - 40 * S.u}" stroke="rgba(9,9,10,0.18)" stroke-width="${2 * S.u}" stroke-dasharray="${10 * S.u} ${10 * S.u}"/>
     <line x1="${60 * S.u}" y1="${S.cy}" x2="${S.W - 60 * S.u}" y2="${S.cy}" stroke="rgba(9,9,10,0.18)" stroke-width="${2 * S.u}" stroke-dasharray="${10 * S.u} ${10 * S.u}"/>`
  );
  const svg = svgHost.querySelector('svg');

  const rectEl = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rectEl.setAttribute('fill', 'none');
  rectEl.setAttribute('stroke', '#2563eb');
  rectEl.setAttribute('stroke-width', String(8 * S.u));
  rectEl.setAttribute('rx', String(22 * S.u));
  svg.appendChild(rectEl);

  const spec = S.text(frames[0].label, {
    x: S.cx,
    cy: S.H - 72 * S.u,
    size: 46 * S.u,
    align: 'center',
    font: 'mono',
    color: '#09090a',
  });
  S.text('TRUE NATIVE FIT', {
    x: S.cx,
    cy: 72 * S.u,
    size: 32 * S.u,
    align: 'center',
    font: 'mono',
    color: 'rgba(9,9,10,0.55)',
  });

  S.on((_t, k) => {
    const idx = Math.floor(k / 3) % frames.length;
    const f = frames[idx];
    const rw = f.w * S.u;
    const rh = f.h * S.u;
    rectEl.setAttribute('x', String(S.cx - rw / 2));
    rectEl.setAttribute('y', String(S.cy - rh / 2));
    rectEl.setAttribute('width', String(rw));
    rectEl.setAttribute('height', String(rh));
    rectEl.setAttribute('stroke', f.accent);
    spec.textContent = f.label;
  });
});
