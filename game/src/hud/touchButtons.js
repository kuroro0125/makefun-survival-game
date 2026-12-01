// touchButtons.js — draws the F17 touch action buttons (E gather-hold,
// F stoke, Q attack, Z rest) on the right edge once touch has been used.
// Geometry lives in engine/input.js (TOUCH_BUTTONS) so the drawn buttons
// and the hit-test can never drift apart. Draw only.

import { PALETTE } from '../render/palette.js';
import { TOUCH_BUTTONS } from '../engine/input.js';

export function drawTouchButtons(ctx, input) {
  if (!input?.touchUsed || !input.buttonsActive) return;
  ctx.textAlign = 'center';
  for (const b of TOUCH_BUTTONS) {
    const held = input.keys.has(b.code);
    ctx.fillStyle = held ? 'rgba(255,190,90,0.35)' : 'rgba(13,18,28,0.78)';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = held ? PALETTE.warn : PALETTE.uiBorder; ctx.lineWidth = held ? 2 : 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); ctx.lineWidth = 1;
    ctx.fillStyle = PALETTE.uiInk; ctx.font = 'bold 17px sans-serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 26);
    ctx.fillStyle = PALETTE.uiMuted; ctx.font = 'bold 9px sans-serif';
    ctx.fillText(b.sub, b.x + b.w / 2, b.y + 44);
  }
  ctx.textAlign = 'left';
}
