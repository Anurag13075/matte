import { scene } from '../core.js';

// Typographic wall listing the real fields & engines moving steadily behind the fixed mark
scene('engines-wall', { read: 20, busy: 2, grounds: ['colour', 'dark'] }, (S) => {
  const rows = [
    'ALPINE MIST  ·  STARFIELD DRIFT  ·  BAUHAUS STUDY  ·  INK TIDE',
    'NOIR PRISM  ·  VORONOI GLASS  ·  MONOLITH ARCH  ·  SOLAR GRID',
    'PAPER FOLDS  ·  RAIN BOKEH  ·  OCEAN CAUSTICS  ·  TOPO CONTOUR',
    'DUNE HORIZON  ·  PHYLLOTAXIS  ·  NORDIC PINES  ·  ROTHKO GLOW',
    'ORBITAL HALO  ·  MOIRÉ RIPPLES  ·  SILK MESH  ·  FROND PRINT',
    'ALPINE MIST  ·  STARFIELD DRIFT  ·  BAUHAUS STUDY  ·  INK TIDE',
    'NOIR PRISM  ·  VORONOI GLASS  ·  MONOLITH ARCH  ·  SOLAR GRID',
  ];
  const L = S.layer();
  const rowH = 148 * S.u;
  const startY = S.cy - ((rows.length - 1) * rowH) / 2;

  const nodes = rows.map((str, i) => {
    const e = S.text(str, {
      x: S.cx,
      cy: startY + i * rowH,
      size: 62 * S.u,
      align: 'center',
      color: i % 2 === 0 ? S.fg : (S.g === S.P.dark ? 'rgba(247,247,248,0.34)' : 'rgba(255,255,255,0.42)'),
      parent: L,
      quiet: true,
    });
    return { e, dir: i % 2 === 0 ? -1 : 1 };
  });

  S.seat(S.g === S.P.dark ? '#09090a' : S.P.dark, 1.75);
  S.markOn(S.g === S.P.dark ? '#09090a' : S.P.dark);

  S.on((t) => {
    nodes.forEach(({ e, dir }) => {
      e.style.transform = `translateX(${dir * t * 180 * S.u}px)`;
    });
  });
});
