// needsStrip.js — draws the small needs strip under the fire gauge
// (F20, split out of main.js): the water bar with its snow-drinking hint,
// and the active status-effect tags (or the all-clear line). Draw only.

import { PALETTE } from '../render/palette.js';

export function drawNeedsStrip(ctx, state) {
  const p = state.player;
  const x = 88, y = 142, w = 178, h = 64;
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'left';
  ctx.fillText('WATER', x + 8, y + 14);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + 48, y + 5, 118, 10);
  ctx.fillStyle = '#6fc3e8'; ctx.fillRect(x + 48, y + 5, 118 * Math.max(0, Math.min(100, p.hydration ?? 100)) / 100, 10);
  ctx.font = '9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText('R — eat snow for water.', x + 8, y + 28);
  ctx.fillText('Soups & tea restore it too.', x + 8, y + 39);
  const effects = (p.effects || []).filter((e) => e.until > state.day * 1440 + state.minute);
  if (effects.length) {
    ctx.font = 'bold 10px sans-serif';
    effects.forEach((e, i) => {
      ctx.fillStyle = e.id === 'frostbitten' ? '#9fd4ff' : e.id === 'feverish' ? '#ffb84a' : '#e8a04c';
      ctx.fillText(e.id === 'frostbitten' ? 'FROSTBITTEN' : e.id === 'feverish' ? 'FEVERISH' : 'SPRAINED', x + 8 + i * 88, y + 58);
    });
  } else {
    ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.good;
    ctx.fillText('No ailments — the body holds.', x + 8, y + 58);
  }
}
