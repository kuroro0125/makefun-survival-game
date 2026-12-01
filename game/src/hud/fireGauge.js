// fireGauge.js — draws the vertical hearth gauge on the left edge under
// the stat bars: flame icon, fill by fire.level, percentage, and a stoke
// hint when the fire runs low. It never stokes, lights or douses the fire.

import { PALETTE } from '../render/palette.js';
import { drawFlameMark, drawItemIcon } from '../render/iconArt.js';
import { ITEMS } from '../data/items.js';
import { nextFuelId } from '../sim/fireSystem.js';
import { fitFont } from './textFit.js';

export const FIRE_PANEL = { x: 14, y: 142, w: 64, h: 228 };

export function drawFireGauge(ctx, state) {
  const { x, y, w, h } = FIRE_PANEL;
  const lvl = Math.max(0, Math.min(100, Math.round(state.fire?.level || 0)));
  const lit = !!state.fire?.lit;
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  // M7: after a "hearth is nearly full" warning the gauge border flashes
  // for ~1.2s so the keeper sees why the stoke did not consume fuel.
  const flashAge = state.fireGaugeFlash != null ? performance.now() / 1000 - state.fireGaugeFlash : 99;
  const flashing = flashAge < 1.2 && Math.sin(performance.now() / 90) > -0.2;
  ctx.strokeStyle = flashing ? PALETTE.warn : PALETTE.uiBorder; ctx.lineWidth = flashing ? 2.5 : 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); ctx.lineWidth = 1;
  ctx.textAlign = 'center';
  if (lit) drawFlameMark(ctx, x + w / 2, y + 16, 17);
  else { ctx.fillStyle = '#3c3f45'; ctx.beginPath(); ctx.arc(x + w / 2, y + 16, 5, 0, 7); ctx.fill(); }
  ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.fillText('HEARTH', x + w / 2, y + 36);
  const gx = x + 20, gy = y + 46, gw = 24, gh = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(gx, gy, gw, gh);
  const fh = gh * lvl / 100;
  const g = ctx.createLinearGradient(0, gy + gh, 0, gy);
  g.addColorStop(0, PALETTE.ember); g.addColorStop(0.6, PALETTE.fireMid); g.addColorStop(1, PALETTE.fireCore);
  ctx.fillStyle = lit ? g : '#3c3f45'; ctx.fillRect(gx, gy + gh - fh, gw, fh);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);
  ctx.fillStyle = PALETTE.uiInk; ctx.font = 'bold 13px monospace'; ctx.fillText(`${lvl}%`, x + w / 2, gy + gh + 18);
  ctx.font = '9px sans-serif'; ctx.fillStyle = lit ? PALETTE.uiMuted : PALETTE.bad;
  ctx.fillText(lit ? (lvl < 30 ? 'DYING' : lvl < 60 ? 'STEADY' : 'ROARING') : 'OUT', x + w / 2, gy + gh + 32);
  // F14: what the next F press will burn.
  const nf = nextFuelId(state);
  ctx.font = 'bold 8px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText('F BURNS NEXT', x + w / 2, gy + gh + 46);
  if (nf) {
    drawItemIcon(ctx, nf, x + w / 2, gy + gh + 58, 13);
    fitFont(ctx, ITEMS[nf]?.name || nf, w - 6, 8, 6);
    ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(ITEMS[nf]?.name || nf, x + w / 2, gy + gh + 72);
  } else {
    ctx.font = '8px sans-serif'; ctx.fillStyle = PALETTE.bad;
    ctx.fillText('no fuel held', x + w / 2, gy + gh + 64);
  }
  if (lvl < 35) {
    if (Math.sin(performance.now() / 300) > -0.3) {
      ctx.fillStyle = PALETTE.warn; ctx.font = 'bold 9px sans-serif';
      ctx.fillText('STOKE [F', x + w / 2, y + h - 14); ctx.fillText('near hearth]', x + w / 2, y + h - 3);
    }
  }
  ctx.textAlign = 'left';
}
