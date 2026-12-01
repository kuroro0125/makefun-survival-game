// inventoryBar.js — draws the bottom inventory strip: the first ten
// carried items as slots with icon, count and name, with tools and gear
// badged. It never adds, removes or uses items; an empty pack shows a
// single hint slot instead of a blank bar.

import { PALETTE } from '../render/palette.js';
import { ITEMS } from '../data/items.js';
import { wrapText } from './textFit.js';
import { drawItemIcon } from '../render/iconArt.js';

export const INV_PANEL = { x: 190, y: 726, w: 900, h: 62, slot: 84, gap: 6, slots: 10 };

export function drawInventoryBar(ctx, state) {
  const { x, y, w, h, slot, gap } = INV_PANEL;
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  const entries = Object.entries(state.inventory || {}).filter(([, c]) => c > 0).slice(0, INV_PANEL.slots);
  ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'left';
  ctx.fillText('PACK', x + 8, y + 12);
  if (!entries.length) {
    ctx.font = '12px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText('Empty — gather with E near trees, bushes and stone.', x + 16, y + 38); return;
  }
  entries.forEach(([id, count], i) => {
    const sx = x + 10 + i * (slot + gap), sy = y + 8;
    const item = ITEMS[id] || {};
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(sx, sy, slot, h - 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.strokeRect(sx + 0.5, sy + 0.5, slot - 1, h - 17);
    drawItemIcon(ctx, id, sx + 17, sy + 17, 21, item.color || PALETTE.uiInk);
    ctx.font = 'bold 13px monospace'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'right';
    ctx.fillText(`×${count}`, sx + slot - 5, sy + 16);
    // Full name, wrapped on word boundaries over two small lines — never
    // clipped mid-word.
    ctx.font = '8px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'center';
    wrapText(ctx, item.name || id, slot - 6, 2).forEach((ln, li) => ctx.fillText(ln, sx + slot / 2, sy + 37 + li * 9));
    if (item.tool || item.gear || item.kind === 'tool' || item.kind === 'gear') {
      ctx.fillStyle = PALETTE.warn; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(item.kind === 'gear' || item.gear ? 'GEAR' : 'TOOL', sx + 3, sy + 10);
    }
    ctx.textAlign = 'left';
  });
}
