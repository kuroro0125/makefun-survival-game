// statBars.js — draws the four survival bars (health, hunger, warmth,
// stamina) with icons, numbers and a critical pulse, in the top-left HUD
// panel. It never changes any stat; colours and warnings are presentation
// only, derived from the values it is handed.

import { PALETTE } from '../render/palette.js';
import { drawStatIcon } from '../render/iconArt.js';

const BARS = [
  { key: 'hp', label: 'HEALTH', color: PALETTE.hp },
  { key: 'hunger', label: 'HUNGER', color: PALETTE.hunger },
  { key: 'warmth', label: 'WARMTH', color: PALETTE.warmth },
  { key: 'stamina', label: 'STAMINA', color: PALETTE.stamina },
];
export const STAT_PANEL = { x: 14, y: 14, w: 252, h: 118 };

export function drawStatBars(ctx, state) {
  const p = state.player || {}; const { x, y, w, h } = STAT_PANEL;
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  const now = performance.now() / 1000;
  BARS.forEach((b, i) => {
    const v = Math.max(0, Math.min(100, Math.round(p[b.key] ?? 100)));
    const by = y + 12 + i * 27;
    const crit = v < 25;
    if (crit && Math.sin(now * 6) > 0) { ctx.fillStyle = 'rgba(255,70,50,0.16)'; ctx.fillRect(x + 6, by - 4, w - 12, 23); }
    ctx.textAlign = 'left';
    drawStatIcon(ctx, b.key, x + 17, by + 6, 14);
    ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(b.label, x + 30, by + 11);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + 92, by, 118, 13);
    ctx.fillStyle = crit ? PALETTE.bad : b.color; ctx.fillRect(x + 92, by, 118 * v / 100, 13);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(x + 92.5, by + 0.5, 117, 12);
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'right';
    ctx.fillText(String(v), x + w - 10, by + 11); ctx.textAlign = 'left';
    if (crit) { ctx.fillStyle = PALETTE.bad; ctx.font = 'bold 10px sans-serif'; ctx.fillText('!', x + 84, by + 11); }
  });
}
