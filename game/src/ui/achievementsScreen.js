// achievementsScreen.js — EMBERFALL's achievements wall: all thirty
// keeper achievements from the data table, lit when the save says they
// are earned and dim with their condition when not. Reached from the
// title with A; it reads the save, never writes it.
import { PALETTE } from '../render/palette.js';
import { ACHIEVEMENTS } from '../extras/achievements.js';
import { loadSave } from '../save/saveGame.js';
import { drawStar } from '../render/iconArt.js';

export function renderAchievements(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,22,0.92)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(120, 44, 1040, 712);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 2; ctx.strokeRect(121, 45, 1038, 710); ctx.lineWidth = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px Georgia, serif'; ctx.fillStyle = PALETTE.uiInk;
  ctx.fillText('KEEPER\u2019S HONOURS', 640, 96);
  const owned = new Set(loadSave().achievements || []);
  ctx.font = 'italic 13px Georgia, serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText(`${owned.size} of ${ACHIEVEMENTS.length} earned — the valley remembers every one.`, 640, 120);
  ctx.textAlign = 'left';
  const colW = 500, rowH = 38;
  ACHIEVEMENTS.forEach((a, i) => {
    const col = i < 15 ? 0 : 1;
    const row = i % 15;
    const x = 150 + col * (colW + 30), y = 148 + row * rowH;
    const has = owned.has(a.id);
    ctx.fillStyle = has ? 'rgba(255,190,90,0.13)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(x, y - 16, colW, 30);
    drawStar(ctx, x + 15, y, 15, has, has ? PALETTE.warn : PALETTE.uiMuted);
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = has ? PALETTE.uiInk : PALETTE.uiMuted;
    ctx.fillText(a.name, x + 30, y + 1);
    ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(a.text, x + 30, y + 13 + 2);
  });
  ctx.font = '12px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'center';
  ctx.fillText('Esc / A — back', 640, 736);
  ctx.textAlign = 'left';
}
