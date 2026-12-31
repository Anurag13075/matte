import { scene } from '../core.js';

// Tight museum gallery wall of untouched MATTE master plates with a quiet seat for the mark
scene('gallery-wall', { read: 8, busy: 2, grounds: ['light'] }, (S) => {
  const names = ['obsidian', 'cathedral', 'spectral', 'inktide', 'starflower', 'sanctuary', 'chimes', 'moonpost'];
  const cols = 4;
  const rows = 2;
  const gap = 24 * S.u;
  const padX = 48 * S.u;
  const padY = 64 * S.u;
  const cw = (S.W - padX * 2 - gap * (cols - 1)) / cols;
  const ch = (S.H - padY * 2 - gap * (rows - 1)) / rows;

  const L = S.layer();
  Object.assign(L.style, { position: 'absolute', left: '0px', top: '0px', width: `${S.W}px`, height: `${S.H}px` });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const th = S.thing(names[idx % names.length]);
      if (!th?.file) continue;
      const img = document.createElement('img');
      img.src = th.file;
      img.style.cssText = `
        position:absolute;
        left:${padX + c * (cw + gap)}px;
        top:${padY + r * (ch + gap)}px;
        width:${cw}px;height:${ch}px;
        object-fit:cover;
        border-radius:${18 * S.u}px;
        box-shadow: 0 ${12 * S.u}px ${32 * S.u}px rgba(0,0,0,0.14);
      `;
      L.appendChild(img);
    }
  }

  S.seat(S.P.light, 1.85);
  S.markOn(S.P.light);
});
