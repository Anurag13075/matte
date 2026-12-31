import { scene } from '../core.js';

// Sleek phone lock-screen frame hosting the stationary mark right beneath the clock
scene('phone-lock', { read: 8, busy: 1, grounds: ['light', 'dark'] }, (S) => {
  const th = S.thing('moonpost');
  const pw = 440 * S.u;
  const ph = 910 * S.u;
  const px = S.cx - pw / 2;
  const py = S.cy - ph / 2;

  const L = S.layer();
  Object.assign(L.style, { position: 'absolute', left: '0px', top: '0px', width: `${S.W}px`, height: `${S.H}px` });

  const frame = document.createElement('div');
  frame.style.cssText = `
    position:absolute;left:${px}px;top:${py}px;width:${pw}px;height:${ph}px;
    border-radius:${64 * S.u}px;
    overflow:hidden;
    border:${12 * S.u}px solid #18181b;
    background:#101428;
    box-shadow: 0 ${32 * S.u}px ${80 * S.u}px rgba(0,0,0,0.34);
  `;
  if (th?.file) {
    const img = document.createElement('img');
    img.src = th.file;
    img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.95;';
    frame.appendChild(img);
  }
  const pill = document.createElement('div');
  pill.style.cssText = `position:absolute;top:${24 * S.u}px;left:50%;transform:translateX(-50%);width:${120 * S.u}px;height:${30 * S.u}px;border-radius:99px;background:#09090a;`;
  frame.appendChild(pill);

  const clock = document.createElement('div');
  clock.textContent = '9:41';
  clock.style.cssText = `
    position:absolute;top:${86 * S.u}px;left:0;right:0;text-align:center;
    font-weight:600;font-size:${98 * S.u}px;letter-spacing:-0.04em;color:#fff;
    text-shadow: 0 ${8 * S.u}px ${28 * S.u}px rgba(0,0,0,0.5);
  `;
  frame.appendChild(clock);
  L.appendChild(frame);

  S.text('1206×2622', {
    x: px - 64 * S.u,
    cy: S.cy,
    size: 46 * S.u,
    align: 'right',
    font: 'mono',
    color: S.fg,
  });
  S.text('ZERO ADS', {
    x: px + pw + 64 * S.u,
    cy: S.cy,
    size: 46 * S.u,
    align: 'left',
    font: 'mono',
    color: S.fg,
  });

  S.markOn('#142147');
});
