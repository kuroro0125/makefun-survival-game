// deathScreen.js — draws the frozen end-of-run screen: the per-cause
// title and diagnosis, a grid of run statistics, the last journal lines,
// and the retry prompt. It never restarts the run or clears any record.

import { PALETTE } from '../render/palette.js';
import { TEXTS } from '../data/texts.js';
import { diagnoseCause } from '../meta/journal.js';
import { drawSnowflake } from '../render/iconArt.js';

export function statsGrid(ctx, state, cx, y) {
  const s = state.stats || {};
  const gathered = Object.values(s.gathered || {}).reduce((a, b) => a + b, 0);
  const cells = [
    ['Days survived', String(state.day || 1)],
    ['Nights endured', String(s.nights || 0)],
    ['Gathered', String(gathered)],
    ['Crafted', String(s.crafted || 0)],
    ['Built', String(s.built || 0)],
    ['Wolves & bears felled', String(s.kills || 0)],
    ['Steps taken', String(s.steps || 0)],
    ['Coldest moment', `${Math.round(s.minWarmth ?? 100)}%`],
  ];
  const cw = 210, ch = 52;
  // Opaque backing slab: the world must not ghost through the results.
  // F11: 14px of padding below the last row — the old slab ended exactly
  // flush with the bottom row, so its border clipped the cells.
  ctx.fillStyle = 'rgba(8,11,18,0.96)'; ctx.fillRect(cx - 232, y - 14, 464, 4 * (ch + 8) + 18);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(cx - 231.5, y - 13.5, 463, 4 * (ch + 8) + 17);
  cells.forEach((c, i) => {
    const x = cx - 220 + (i % 2) * (cw + 20), yy = y + Math.floor(i / 2) * (ch + 8);
    ctx.fillStyle = '#161d2a'; ctx.fillRect(x, yy, cw, ch);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.strokeRect(x + 0.5, yy + 0.5, cw - 1, ch - 1);
    ctx.textAlign = 'center'; ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(c[1], x + cw / 2, yy + 24);
    ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(c[0].toUpperCase(), x + cw / 2, yy + 41);
  });
  ctx.textAlign = 'left';
  return y + 4 * (ch + 8) + 4;
}

// A dim backdrop scene behind the panels: the extinguished hearth, a
// fallen keeper silhouette beside it, snow settling over both.
function drawDeathBackdrop(ctx, state) {
  // Placed in the empty left field beside the stats grid, clear of every
  // panel: cold hearth, fallen keeper, settling snow.
  const hx = 218, hy = 428;
  ctx.fillStyle = 'rgba(160,180,205,0.10)';
  ctx.beginPath(); ctx.ellipse(218, 478, 170, 30, 0, 0, 7); ctx.fill(); // snow drift
  // Cold hearth: stone ring and blackened logs, no flame.
  ctx.strokeStyle = 'rgba(200,210,225,0.35)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(hx, hy, 34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(30,26,24,0.9)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(hx - 20, hy + 16); ctx.lineTo(hx + 18, hy + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 16, hy + 4); ctx.lineTo(hx + 20, hy + 16); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = 'rgba(120,130,145,0.5)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(hx - 30 + i * 15, hy + 22, 5, 0, 7); ctx.fill(); }
  // One last wisp of smoke.
  ctx.strokeStyle = 'rgba(190,200,215,0.28)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx, hy - 6); ctx.quadraticCurveTo(hx + 10, hy - 30, hx - 4, hy - 52); ctx.stroke(); ctx.lineWidth = 1;
  // The fallen keeper, lying on one side, scarf still red.
  ctx.save(); ctx.translate(hx - 120, hy + 18); ctx.rotate(0.12);
  ctx.fillStyle = 'rgba(24,20,20,0.85)';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 11, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-38, -4, 10, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(194,47,61,0.75)'; ctx.fillRect(-34, -9, 12, 5);
  ctx.restore();
  // Settling snow specks around the scene.
  ctx.fillStyle = 'rgba(230,238,248,0.35)';
  for (let i = 0; i < 26; i++) ctx.fillRect(60 + ((i * 67) % 330), 300 + ((i * 61) % 190), 2, 2);
}

export function renderDeath(ctx, state) {
  ctx.fillStyle = 'rgba(6,12,24,0.82)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(140,190,255,0.05)'; ctx.fillRect(0, 0, 1280, 800);
  drawDeathBackdrop(ctx, state);
  const causeEntry = (TEXTS.causes || {})[state.cause];
  const diag = diagnoseCause(state);
  const title = (typeof causeEntry === 'object' && causeEntry?.title) || diag.title || 'THE FIRE WENT OUT';
  ctx.textAlign = 'center';
  drawSnowflake(ctx, 640, 84, 26);
  ctx.font = 'bold 46px Georgia, serif'; ctx.fillStyle = '#dcebf8';
  ctx.fillText(title, 640, 142);
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = PALETTE.uiMuted;
  // Wrap the WHOLE diagnosis: up to four centred lines, never a sliced
  // sentence (the old three-line cap dropped the final clause mid-word).
  const words = diag.text.split(' '); const lines = [''];
  for (const wd of words) { if ((lines[lines.length - 1] + ' ' + wd).length > 92) lines.push(wd); else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + wd; }
  lines.slice(0, 4).forEach((ln, i) => ctx.fillText(ln, 640, 172 + i * 19));
  statsGrid(ctx, state, 640, 262);
  // The journal appears exactly once on this screen: inside the Autopsy
  // panel's final-three-days timeline (drawn by main below the fold).
  ctx.textAlign = 'center';
  if (Math.sin(performance.now() / 480) > -0.2) {
    ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = PALETTE.warn;
    ctx.fillText('Press R to try again · J for the Ledger', 640, 762);
  }
  ctx.textAlign = 'left';
}
