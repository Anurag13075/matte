import { scene } from '../core.js';

// Bold Swiss editorial poster statement flanking the dead-center mark
scene('manifesto', { read: 22, busy: 0, grounds: ['dark', 'light'] }, (S) => {
  S.text('1,612 WALLPAPERS.', {
    x: S.cx,
    cy: S.cy - 220 * S.u,
    size: 112 * S.u,
    align: 'center',
    color: S.fg,
  });
  S.text('ZERO ADS. ZERO WATERMARKS.', {
    x: S.cx,
    cy: S.cy + 220 * S.u,
    size: 74 * S.u,
    align: 'center',
    color: S.fg,
    op: 0.9,
  });
  S.text('BROWSE FREE · SIGN IN TO DOWNLOAD', {
    x: S.cx,
    cy: S.cy + 325 * S.u,
    size: 32 * S.u,
    align: 'center',
    font: 'mono',
    color: S.g === S.P.dark ? 'rgba(247,247,248,0.58)' : 'rgba(9,9,10,0.52)',
  });
});
