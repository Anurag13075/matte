import { scene, C } from '../core.js';

// Massive archival pigment swatch cards fanned boldly behind the stationary MATTE mark
scene('swatch-fan', { read: 9, busy: 2, grounds: ['light', 'dark'] }, (S) => {
  const swatches = [
    { name: 'OBSIDIAN', hex: '#09090a', edge: '#d48d3a' },
    { name: 'SPECTRAL', hex: '#510e30', edge: '#df4647' },
    { name: 'INDIGO', hex: '#0d3982', edge: '#3989aa' },
    { name: 'MATCHA', hex: '#5c6f46', edge: '#9caf7f' },
    { name: 'SALT', hex: '#d79b75', edge: '#bfa7b8' },
    { name: 'AURORA', hex: '#0f303c', edge: '#2dd4bf' },
  ];

  const cardW = 340 * S.u;
  const cardH = 680 * S.u;
  const group = S.layer();
  Object.assign(group.style, { position: 'absolute', left: '0px', top: '0px', width: `${S.W}px`, height: `${S.H}px` });
  const els = [];

  for (let i = 0; i < swatches.length; i++) {
    const sw = swatches[i];
    const g = document.createElement('div');
    g.style.cssText = `
      position:absolute;
      left:${S.cx - cardW / 2}px;
      top:${S.cy - cardH * 0.44}px;
      width:${cardW}px;
      height:${cardH}px;
      border-radius:${24 * S.u}px;
      background:${sw.hex};
      border:${2 * S.u}px solid rgba(255,255,255,0.22);
      transform-origin: 50% 94%;
      box-shadow: 0 ${24 * S.u}px ${60 * S.u}px rgba(0,0,0,0.26);
      overflow:hidden;
    `;
    const bar = document.createElement('div');
    bar.style.cssText = `height:${18 * S.u}px;width:100%;background:${sw.edge};`;
    const lbl = document.createElement('div');
    lbl.textContent = sw.name;
    lbl.style.cssText = `
      padding:${20 * S.u}px ${22 * S.u}px;
      font-family:monospace;
      font-weight:700;
      font-size:${26 * S.u}px;
      letter-spacing:0.1em;
      color:${C.inkOn(sw.hex, '#141416')};
    `;
    g.appendChild(bar);
    g.appendChild(lbl);
    group.appendChild(g);
    els.push(g);
  }

  S.text('20 COLOR HARMONIES', {
    x: S.cx,
    cy: 76 * S.u,
    size: 32 * S.u,
    align: 'center',
    font: 'mono',
    color: S.fg,
  });

  S.seat(S.P.light, 1.8);
  S.markOn(S.P.light);

  S.on((_t, _k, p) => {
    const spread = 14 + p * 7;
    for (let i = 0; i < els.length; i++) {
      const offset = i - (els.length - 1) / 2;
      els[i].style.transform = `translateX(${offset * 145 * S.u}px) rotate(${offset * spread}deg)`;
    }
  });
});
