// winScreen.js — draws the dawn rescue screen: a warm sunrise palette, a
// rescue sledge silhouette crossing the snow, the victory text, the same
// run-statistics grid as the death screen, and the Free Mode prompt. It
// never unlocks or starts anything itself.

import { PALETTE } from '../render/palette.js';
import { TEXTS } from '../data/texts.js';
import { statsGrid } from './deathScreen.js';

export function renderWin(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, 'rgba(38,32,58,0.88)'); g.addColorStop(0.55, 'rgba(120,70,60,0.82)'); g.addColorStop(1, 'rgba(232,168,124,0.90)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  // Rising sun.
  const sg = ctx.createRadialGradient(640, 470, 10, 640, 470, 190);
  sg.addColorStop(0, 'rgba(255,230,160,0.95)'); sg.addColorStop(0.35, 'rgba(255,190,110,0.55)'); sg.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(640, 470, 190, 0, 7); ctx.fill();
  // Snow field + rescue sledge silhouette.
  ctx.fillStyle = 'rgba(240,244,250,0.92)'; ctx.fillRect(0, 560, 1280, 240);
  ctx.fillStyle = '#2a2118';
  const sx = 880, sy = 586;
  ctx.fillRect(sx, sy, 120, 10); ctx.fillRect(sx + 8, sy - 16, 8, 16); ctx.fillRect(sx + 96, sy - 16, 8, 16);
  ctx.fillRect(sx + 20, sy - 30, 62, 15); // cargo
  ctx.beginPath(); ctx.ellipse(sx - 42, sy - 8, 26, 14, 0, 0, 7); ctx.fill(); // horse
  ctx.beginPath(); ctx.arc(sx - 62, sy - 22, 9, 0, 7); ctx.fill();
  ctx.fillRect(sx - 52, sy + 4, 5, 12); ctx.fillRect(sx - 28, sy + 4, 5, 12);
  ctx.strokeStyle = '#2a2118'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 16, sy - 6); ctx.lineTo(sx, sy - 2); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = PALETTE.fireMid; ctx.beginPath(); ctx.arc(sx + 112, sy - 24, 4, 0, 7); ctx.fill(); // sledge lantern
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px Georgia, serif'; ctx.fillStyle = '#fff3d6';
  ctx.fillText('THE THAW ROAD OPENS', 640, 130);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#ffe8c8';
  const winText = TEXTS.winText || 'Fourteen days the hearth burned. On the fifteenth morning, the rescue sledge came over the ridge.';
  const words = String(winText).split(' '); const lines = [''];
  for (const wd of words) { if ((lines[lines.length - 1] + ' ' + wd).length > 84) lines.push(wd); else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + wd; }
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 640, 168 + i * 22));
  ctx.fillStyle = 'rgba(10,14,22,0.72)'; ctx.fillRect(400, 238, 480, 248);
  statsGrid(ctx, state, 640, 250);
  if (Math.sin(performance.now() / 480) > -0.2) {
    ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#2a2118';
    ctx.fillText('Free Mode unlocked — press F to keep surviving · Enter for a new run', 640, 762);
  }
  ctx.textAlign = 'left';
}
