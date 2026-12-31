import { scene } from '../core.js';

// Moving 35mm darkroom contact strip of real MATTE flagship plates behind the dead-center mark
scene('contact-strip', { read: 10, busy: 2, grounds: ['dark'] }, (S) => {
  const plates = ['obsidian', 'cathedral', 'spectral', 'sanctuary', 'starflower', 'chimes'];
  const cardW = 540 * S.u;
  const cardH = 310 * S.u;
  const gap = 34 * S.u;
  const totalW = plates.length * (cardW + gap);

  // Subtle darkroom sprocket strips top & bottom
  const sp = [];
  for (let x = 20 * S.u; x < S.W; x += 64 * S.u) {
    sp.push(`<rect x="${x}" y="${36 * S.u}" width="${28 * S.u}" height="${16 * S.u}" rx="${3 * S.u}" fill="rgba(255,255,255,0.18)"/>`);
    sp.push(`<rect x="${x}" y="${S.H - 52 * S.u}" width="${28 * S.u}" height="${16 * S.u}" rx="${3 * S.u}" fill="rgba(255,255,255,0.18)"/>`);
  }
  S.svg(sp.join(''));

  const topRow = S.layer();
  const botRow = S.layer();
  Object.assign(topRow.style, { position: 'absolute', left: '0px', top: '0px', width: `${totalW * 2}px`, height: `${S.H}px` });
  Object.assign(botRow.style, { position: 'absolute', left: '0px', top: '0px', width: `${totalW * 2}px`, height: `${S.H}px` });

  for (let rep = 0; rep < 2; rep++) {
    for (let i = 0; i < plates.length; i++) {
      const th = S.thing(plates[i]);
      const thB = S.thing(plates[(i + 3) % plates.length]);
      if (th?.file) {
        const img = document.createElement('img');
        img.src = th.file;
        img.style.cssText = `position:absolute;left:${rep * totalW + i * (cardW + gap)}px;top:${84 * S.u}px;width:${cardW}px;height:${cardH}px;object-fit:cover;border-radius:${14 * S.u}px;border:${2 * S.u}px solid rgba(255,255,255,0.18);`;
        topRow.appendChild(img);
      }
      if (thB?.file) {
        const img = document.createElement('img');
        img.src = thB.file;
        img.style.cssText = `position:absolute;left:${rep * totalW + i * (cardW + gap)}px;top:${S.H - cardH - 84 * S.u}px;width:${cardW}px;height:${cardH}px;object-fit:cover;border-radius:${14 * S.u}px;border:${2 * S.u}px solid rgba(255,255,255,0.18);`;
        botRow.appendChild(img);
      }
    }
  }

  S.text('001–1612', {
    x: S.cx + 180 * S.u,
    cy: S.cy,
    size: 32 * S.u,
    align: 'left',
    font: 'mono',
    color: 'rgba(247,247,248,0.65)',
  });
  S.text('CONTACT SHEET', {
    x: S.cx - 180 * S.u,
    cy: S.cy,
    size: 32 * S.u,
    align: 'right',
    font: 'mono',
    color: 'rgba(247,247,248,0.65)',
  });
  S.seat('#09090a', 1.65);
  S.markOn('#09090a');

  S.on((t) => {
    const shift = (t * 420 * S.u) % totalW;
    topRow.style.transform = `translateX(${-shift}px)`;
    botRow.style.transform = `translateX(${-totalW + shift}px)`;
  });
});
