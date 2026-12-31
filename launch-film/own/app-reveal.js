import { scene } from '../core.js';

// THE ONE-SHOT APP OVERVIEW: sleek full-app browser mockup showing EXACTLY what Matte Archive is!
scene('app-reveal', { read: 54, busy: 2, grounds: ['dark'] }, (S) => {
  const L = S.layer();
  Object.assign(L.style, { position: 'absolute', left: '0px', top: '0px', width: `${S.W}px`, height: `${S.H}px` });

  // Soft atmospheric glow behind window
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:absolute;left:${S.cx - 720 * S.u}px;top:${S.cy - 400 * S.u}px;
    width:${1440 * S.u}px;height:${800 * S.u}px;
    border-radius:50%;
    background:radial-gradient(ellipse at center, rgba(37,99,235,0.22), rgba(0,0,0,0) 70%);
    filter:blur(${40 * S.u}px);
  `;
  L.appendChild(glow);

  // Clean browser window frame
  const winW = 1520 * S.u;
  const winH = 850 * S.u;
  const wx = S.cx - winW / 2;
  const wy = S.cy - winH / 2;

  const win = document.createElement('div');
  win.style.cssText = `
    position:absolute;left:${wx}px;top:${wy}px;width:${winW}px;height:${winH}px;
    border-radius:${24 * S.u}px;overflow:hidden;
    background:#f7f7f8;
    border:${1.5 * S.u}px solid rgba(255,255,255,0.24);
    box-shadow: 0 ${40 * S.u}px ${110 * S.u}px rgba(0,0,0,0.62);
    font-family:Inter,-apple-system,sans-serif;
  `;

  // Top App Header Bar (exact Matte Archive chrome!)
  const topbar = document.createElement('div');
  topbar.style.cssText = `
    height:${58 * S.u}px;padding:0 ${24 * S.u}px;
    display:flex;align-items:center;justify-content:space-between;
    background:rgba(247,247,248,0.96);border-bottom:${1 * S.u}px solid rgba(20,20,22,0.08);
  `;
  topbar.innerHTML = `
    <div style="display:flex;align-items:center;gap:${20 * S.u}px;">
      <div style="display:flex;align-items:center;gap:${8 * S.u}px;font-weight:600;font-size:${15 * S.u}px;color:#141416;">
        <span style="width:${18 * S.u}px;height:${18 * S.u}px;border-radius:${5 * S.u}px;background:#141416;display:inline-flex;align-items:center;justify-content:center;">
          <span style="width:${7 * S.u}px;height:${7 * S.u}px;border-radius:${1.5 * S.u}px;background:#fff;"></span>
        </span>
        Matte <span style="font-weight:400;color:#8a8a92;">Archive</span>
      </div>
      <div style="display:flex;gap:${16 * S.u}px;font-size:${13 * S.u}px;color:#595960;">
        <span style="color:#141416;font-weight:500;">Explore</span>
        <span>Nature</span><span>Space</span><span>Arch</span><span>Abstract</span><span>AMOLED</span>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:${10 * S.u}px;">
      <span style="height:${30 * S.u}px;padding:0 ${14 * S.u}px;border-radius:99px;border:${1 * S.u}px solid rgba(20,20,22,0.1);background:#fff;display:inline-flex;align-items:center;font-size:${12 * S.u}px;color:#8a8a92;">Search 1,612…</span>
      <span style="height:${30 * S.u}px;padding:0 ${14 * S.u}px;border-radius:99px;border:${1 * S.u}px solid rgba(20,20,22,0.12);background:#fff;display:inline-flex;align-items:center;font-size:${12 * S.u}px;font-weight:500;color:#141416;">Sign in</span>
      <span style="height:${30 * S.u}px;padding:0 ${16 * S.u}px;border-radius:99px;background:#2563eb;display:inline-flex;align-items:center;font-size:${12 * S.u}px;font-weight:500;color:#fff;">4K Studio</span>
    </div>
  `;
  win.appendChild(topbar);

  // Pill filter row
  const pills = document.createElement('div');
  pills.style.cssText = `
    padding:${12 * S.u}px ${24 * S.u}px;display:flex;align-items:center;gap:${8 * S.u}px;
  `;
  ['All', 'Flagships', 'Midnight', 'Dream Atlas', 'Chromatic', 'Natural', 'Geometry', '16:9', '9:16', '21:9', '4:3'].forEach((label, i) => {
    const p = document.createElement('span');
    p.textContent = label;
    p.style.cssText = `
      height:${28 * S.u}px;padding:0 ${14 * S.u}px;border-radius:99px;
      display:inline-flex;align-items:center;font-size:${12 * S.u}px;font-weight:${i === 0 ? 600 : 500};
      background:${i === 0 ? '#2563eb' : '#fff'};
      color:${i === 0 ? '#fff' : '#595960'};
      border:${1 * S.u}px solid ${i === 0 ? 'transparent' : 'rgba(20,20,22,0.08)'};
    `;
    pills.appendChild(p);
  });
  win.appendChild(pills);

  // 4-Column Gallery Grid Inside the App Window
  const grid = document.createElement('div');
  grid.style.cssText = `
    display:grid;grid-template-columns:repeat(4,1fr);gap:${14 * S.u}px;
    padding:${4 * S.u}px ${24 * S.u}px ${24 * S.u}px;height:${726 * S.u}px;overflow:hidden;
  `;

  const col = (items) => {
    const d = document.createElement('div');
    d.style.cssText = `display:flex;flex-direction:column;gap:${14 * S.u}px;`;
    items.forEach((it) => d.appendChild(it));
    return d;
  };

  const imgCard = (name, hPx, badge) => {
    const th = S.thing(name);
    const wrap = document.createElement('div');
    wrap.style.cssText = `position:relative;height:${hPx * S.u}px;border-radius:${12 * S.u}px;overflow:hidden;border:${1 * S.u}px solid rgba(20,20,22,0.06);background:#141416;`;
    if (th?.file) {
      const im = document.createElement('img');
      im.src = th.file;
      im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      wrap.appendChild(im);
    }
    if (badge) {
      const b = document.createElement('span');
      b.textContent = badge;
      b.style.cssText = `position:absolute;left:${10 * S.u}px;bottom:${10 * S.u}px;padding:${3 * S.u}px ${9 * S.u}px;border-radius:99px;background:rgba(0,0,0,0.62);color:#fff;font-size:${10 * S.u}px;font-weight:500;`;
      wrap.appendChild(b);
    }
    return wrap;
  };

  // Column 0: The Editorial Lead Block (explains the ENTIRE product in 1 second!)
  const lead = document.createElement('div');
  lead.style.cssText = `padding:${18 * S.u}px ${4 * S.u}px ${10 * S.u}px;`;
  lead.innerHTML = `
    <div style="font-size:${26 * S.u}px;font-weight:600;line-height:1.12;letter-spacing:-0.025em;color:#141416;">Curated <span style="font-family:Georgia,serif;font-style:italic;font-weight:400;font-size:${31 * S.u}px;">light</span> for every screen</div>
    <div style="font-size:${13 * S.u}px;line-height:1.45;color:#595960;margin-top:${10 * S.u}px;">1,612 wallpapers · 20 engines · 4 aspect ratios. Free to browse. Sign in to download.</div>
    <div style="display:flex;gap:${8 * S.u}px;margin-top:${14 * S.u}px;">
      <span style="padding:${7 * S.u}px ${14 * S.u}px;border-radius:${9 * S.u}px;border:${1 * S.u}px solid rgba(20,20,22,0.16);background:#fff;font-size:${12 * S.u}px;font-weight:500;color:#141416;">Surprise me</span>
      <span style="padding:${7 * S.u}px ${14 * S.u}px;border-radius:${9 * S.u}px;background:#2563eb;font-size:${12 * S.u}px;font-weight:500;color:#fff;">4K Studio</span>
    </div>
  `;

  grid.appendChild(col([lead, imgCard('spectral', 200, 'Master'), imgCard('sanctuary', 210, '16:9')]));
  grid.appendChild(col([imgCard('obsidian', 205, 'AMOLED'), imgCard('inktide', 475, '9:16')]));
  grid.appendChild(col([imgCard('cathedral', 205, 'Master'), imgCard('starflower', 210, 'Space'), imgCard('chimes', 240, '4:3')]));
  grid.appendChild(col([imgCard('moonpost', 490, '9:16 Master'), imgCard('obsidian', 190, '21:9')]));

  win.appendChild(grid);
  L.appendChild(win);

  // Subtle floating caption outside bottom of window
  S.text('1,612 WALLPAPERS · 20 ENGINES · 16:9 / 9:16 / 21:9 / 4:3 · ZERO ADS', {
    x: S.cx,
    cy: wy + winH + 46 * S.u,
    size: 28 * S.u,
    align: 'center',
    font: 'mono',
    color: 'rgba(247,247,248,0.8)',
  });

  // Clean sacred white seat right at the center for the MATTE mark
  S.seat('#ffffff', 1.72);
  S.markOn('#ffffff');
});
