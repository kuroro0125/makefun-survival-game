// titleScreen.js — draws the title over the already-rendering live world:
// a soft vignette, the EMBERFALL wordmark, the tagline, the menu lines
// (with Continue only when a save exists) and the scope line that states
// the game's full size. It never starts a run; keys belong to main.

import { PALETTE } from '../render/palette.js';
import { TEXTS } from '../data/texts.js';
import { drawFlameMark } from '../render/iconArt.js';

function hasSave() {
  try { return !!localStorage.getItem('emberfall-save'); } catch { return false; }
}

export function renderTitle(ctx, state) {
  // The vignette's centre sits left of the panel so the live world —
  // keeper, cabin and lit hearth — stays readable at the panel's right
  // side instead of drowning under the mood lighting.
  const g = ctx.createRadialGradient(520, 380, 180, 520, 400, 820);
  g.addColorStop(0, 'rgba(8,12,22,0.22)'); g.addColorStop(0.6, 'rgba(8,12,22,0.48)'); g.addColorStop(1, 'rgba(5,8,16,0.80)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(10,14,24,0.82)'; ctx.fillRect(340, 118, 600, 524);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 2; ctx.strokeRect(341, 119, 598, 522); ctx.lineWidth = 1;
  ctx.textAlign = 'center';
  drawFlameMark(ctx, 640, 168, 34);
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillStyle = '#1a0f08'; ctx.fillText('EMBERFALL', 643, 253);
  ctx.fillStyle = PALETTE.uiInk; ctx.fillText('EMBERFALL', 640, 250);
  ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText(TEXTS.titleTagline || 'Keep the hearth lit. Outlast the endless winter.', 640, 288);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.beginPath(); ctx.moveTo(470, 308); ctx.lineTo(810, 308); ctx.stroke();
  const lines = [
    '▶  New Run — Enter',
    'Free Mode — F',
    "Today's Challenge — C",
    'Honours — A',
    'Keepers Before You — T',
    'Journal & Records — J',
  ];
  if (hasSave()) lines.push('Continue — L');
  ctx.font = '19px sans-serif';
  lines.forEach((ln, i) => {
    ctx.fillStyle = i === 0 ? '#ffe2ae' : PALETTE.uiInk;
    ctx.fillText(ln, 640, 348 + i * 34);
  });
  ctx.font = '13px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText('29 supplies · 22 recipes · 10 structures · 14 days · one fire', 640, 348 + lines.length * 34 + 12);
  if (Math.sin(performance.now() / 480) > -0.2) {
    ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = PALETTE.warn;
    ctx.fillText('— press Enter to light the hearth —', 640, 622);
  }
  // F9: the footer lines (challenge / in-play keys / this-screen keys)
  // are drawn by main on a navy backing band below the panel — never
  // floating over the world.
  ctx.textAlign = 'left';
}
