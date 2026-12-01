// upgradesPanel.js — draws the keeper's permanent-upgrades panel to the
// same standard as craft/build (F18/F20, split out of main.js): near-
// opaque backing (F12), READY highlighting on affordable rows, have/need
// colour coding per cost item, and a "click a ready row" hint. Exports a
// hit-test sharing the same layout constants. It never buys anything.

import { PALETTE } from '../render/palette.js';
import { ITEMS } from '../data/items.js';
import { availableUpgrades } from '../systems/upgradeLogic.js';

export const UPGRADES_PANEL = { x: 806, y: 150, w: 460, rowH: 44, headH: 40, maxRows: 10 };
const PANEL_BG = 'rgba(13,18,28,0.97)';

export function canAfford(state, upgrade) {
  return Object.entries(upgrade.cost).every(([id, n]) => (state.inventory[id] || 0) >= n);
}

export function drawUpgradesPanel(ctx, state) {
  const list = availableUpgrades(state).slice(0, UPGRADES_PANEL.maxRows);
  const { x, y, w, rowH, headH } = UPGRADES_PANEL;
  const h = headH + list.length * rowH + 10;
  ctx.fillStyle = PANEL_BG; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.lineWidth = 1;
  ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'left';
  ctx.fillText('KEEPER\u2019S UPGRADES', x + 14, y + 26);
  ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'right';
  ctx.fillText('permanent · click a READY row to buy · U/Esc closes', x + w - 14, y + 26);
  ctx.textAlign = 'left';
  list.forEach((u, i) => {
    const ry = y + headH + i * rowH;
    const ok = canAfford(state, u);
    ctx.fillStyle = ok ? 'rgba(255,190,90,0.13)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(x + 8, ry, w - 16, rowH - 5);
    ctx.strokeStyle = ok ? PALETTE.warn : 'rgba(255,255,255,0.14)'; ctx.strokeRect(x + 8.5, ry + 0.5, w - 17, rowH - 6);
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(u.name, x + 16, ry + 16);
    // Cost with have/need colours, like the craft rows.
    ctx.font = '10px monospace'; let nx = x + 16;
    for (const [id, n] of Object.entries(u.cost)) {
      const have = state.inventory[id] || 0;
      ctx.fillStyle = have >= n ? PALETTE.good : PALETTE.bad;
      const label = `${ITEMS[id]?.name || id} ${have}/${n}  `;
      ctx.fillText(label, nx, ry + 31); nx += ctx.measureText(label).width;
      if (nx > x + w - 70) break;
    }
    if (ok) { ctx.fillStyle = PALETTE.good; ctx.font = 'bold 10px sans-serif'; ctx.fillText('READY', x + w - 52, ry + 31); }
  });
  return h;
}

export function upgradesPanelHit(state, mx, my) {
  const { x, y, w, rowH, headH, maxRows } = UPGRADES_PANEL;
  if (mx < x || mx > x + w || my < y + headH) return null;
  const list = availableUpgrades(state).slice(0, maxRows);
  const idx = Math.floor((my - y - headH) / rowH);
  if (idx < 0 || idx >= list.length) return null;
  return list[idx];
}
