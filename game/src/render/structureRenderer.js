// structureRenderer.js — draws the cabin at the world centre and every
// player-built structure (hearth, lean-to, workbench, drying rack, crate,
// fence, lantern, bedroll, snow wall, planter), each with its own small
// drawing function and a hearth flame animated by fire.level. It never
// places, removes or repairs structures; it only renders what state holds.

import { PALETTE } from './palette.js';

let t = 0;
export function advanceStructureTime(dt) { t += dt; }

function cabin(ctx, x, y, state) {
  ctx.fillStyle = 'rgba(80,95,120,0.3)'; ctx.fillRect(x - 62, y + 26, 128, 10);
  ctx.fillStyle = PALETTE.cabinWood; ctx.fillRect(x - 56, y - 28, 112, 56);
  ctx.fillStyle = PALETTE.cabinWoodDark;
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 56, y - 28 + i * 14, 112, 2);
  ctx.fillStyle = PALETTE.cabinRoof; ctx.beginPath(); ctx.moveTo(x - 68, y - 26); ctx.lineTo(x + 68, y - 26); ctx.lineTo(x, y - 62); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.snow; ctx.beginPath(); ctx.moveTo(x - 68, y - 26); ctx.lineTo(x, y - 62); ctx.lineTo(x + 20, y - 44); ctx.lineTo(x - 40, y - 30); ctx.closePath(); ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.stoneDark; ctx.fillRect(x + 30, y - 66, 14, 26);
  // Chimney smoke.
  const lit = state.fire?.lit;
  ctx.fillStyle = 'rgba(220,225,235,0.45)';
  for (let i = 0; i < 3; i++) { const ph = (t * 0.4 + i * 0.33) % 1; ctx.beginPath(); ctx.arc(x + 37 + ph * 14, y - 70 - ph * 30, 4 + ph * 7, 0, 7); ctx.globalAlpha = 0.4 * (1 - ph) * (lit ? 1 : 0.35); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#3a2812'; ctx.fillRect(x - 12, y - 4, 24, 32);
  ctx.fillStyle = state.fire?.lit ? '#ffca7a' : '#26303f'; ctx.fillRect(x - 40, y - 16, 16, 14); ctx.fillRect(x + 26, y - 16, 16, 14);
  ctx.strokeStyle = PALETTE.cabinWoodDark; ctx.strokeRect(x - 40, y - 16, 16, 14); ctx.strokeRect(x + 26, y - 16, 16, 14);
}
function hearth(ctx, x, y, state) {
  ctx.fillStyle = PALETTE.stoneDark; ctx.beginPath(); ctx.ellipse(x, y + 4, 26, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.stone;
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 22, y + 4 + Math.sin(a) * 8, 5, 0, 7); ctx.fill(); }
  ctx.fillStyle = PALETTE.cabinWoodDark; ctx.fillRect(x - 12, y - 2, 24, 5);
  const lvl = Math.max(0, Math.min(100, state.fire?.level || 0));
  if (state.fire?.lit && lvl > 0) {
    const h = 10 + lvl * 0.28, fl = Math.sin(t * 11 + x) * 2;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 30 + lvl * 0.3);
    g.addColorStop(0, 'rgba(255,160,60,0.55)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 30 + lvl * 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = PALETTE.fireMid; ctx.beginPath(); ctx.moveTo(x - 8, y + 2); ctx.quadraticCurveTo(x + fl, y - h, x + 8, y + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.fireCore; ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.quadraticCurveTo(x - fl, y - h * 0.55, x + 4, y + 2); ctx.closePath(); ctx.fill();
  } else { ctx.fillStyle = '#3c3f45'; ctx.beginPath(); ctx.ellipse(x, y, 12, 4, 0, 0, 7); ctx.fill(); }
}
function leanTo(ctx, x, y) { ctx.fillStyle = PALETTE.cabinWood; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.fillRect(-26, -22, 52, 6); ctx.restore(); ctx.fillRect(x - 24, y - 4, 5, 16); ctx.fillRect(x + 20, y - 16, 5, 28); ctx.fillStyle = PALETTE.pine; ctx.fillRect(-26 + x, y - 26, 52, 4); }
function workbench(ctx, x, y) { ctx.fillStyle = PALETTE.cabinWood; ctx.fillRect(x - 24, y - 12, 48, 7); ctx.fillRect(x - 20, y - 5, 6, 16); ctx.fillRect(x + 14, y - 5, 6, 16); ctx.fillStyle = PALETTE.stone; ctx.fillRect(x - 8, y - 18, 12, 6); ctx.fillStyle = '#c9ccd2'; ctx.fillRect(x + 8, y - 17, 14, 3); }
function dryingRack(ctx, x, y) { ctx.strokeStyle = PALETTE.cabinWoodDark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 22, y + 10); ctx.lineTo(x - 22, y - 20); ctx.moveTo(x + 22, y + 10); ctx.lineTo(x + 22, y - 20); ctx.moveTo(x - 22, y - 18); ctx.lineTo(x + 22, y - 18); ctx.stroke(); ctx.lineWidth = 1; ctx.fillStyle = '#b06a4a'; for (let i = -1; i <= 1; i++) ctx.fillRect(x + i * 14 - 4, y - 18, 8, 14); }
function crate(ctx, x, y) { ctx.fillStyle = PALETTE.cabinWood; ctx.fillRect(x - 14, y - 14, 28, 26); ctx.strokeStyle = PALETTE.cabinWoodDark; ctx.strokeRect(x - 14, y - 14, 28, 26); ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 12); ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 12); ctx.stroke(); }
function fence(ctx, x, y) { ctx.fillStyle = PALETTE.cabinWood; ctx.fillRect(x - 20, y - 16, 5, 26); ctx.fillRect(x + 15, y - 16, 5, 26); ctx.fillRect(x - 22, y - 12, 44, 4); ctx.fillRect(x - 22, y - 2, 44, 4); ctx.fillStyle = PALETTE.snow; ctx.fillRect(x - 20, y - 18, 5, 3); ctx.fillRect(x + 15, y - 18, 5, 3); }
function lantern(ctx, x, y) { ctx.fillStyle = PALETTE.cabinWoodDark; ctx.fillRect(x - 2, y - 26, 4, 26); const g = ctx.createRadialGradient(x, y - 30, 1, x, y - 30, 26); g.addColorStop(0, 'rgba(255,200,110,0.8)'); g.addColorStop(1, 'rgba(255,180,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 30, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#ffca7a'; ctx.fillRect(x - 4, y - 35, 8, 10); ctx.strokeStyle = '#222'; ctx.strokeRect(x - 4, y - 35, 8, 10); }
function bedroll(ctx, x, y) { ctx.fillStyle = '#7a4a3a'; ctx.beginPath(); ctx.ellipse(x, y, 24, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a8765c'; ctx.beginPath(); ctx.ellipse(x - 14, y - 2, 9, 6, 0, 0, 7); ctx.fill(); }
function snowWall(ctx, x, y) { ctx.fillStyle = PALETTE.snowShadow; ctx.fillRect(x - 26, y - 18, 52, 24); ctx.fillStyle = PALETTE.snow; ctx.fillRect(x - 26, y - 18, 52, 6); ctx.strokeStyle = 'rgba(120,140,170,0.5)'; ctx.strokeRect(x - 13, y - 18, 26, 24); }
function planter(ctx, x, y) { ctx.fillStyle = PALETTE.cabinWoodDark; ctx.fillRect(x - 22, y - 6, 44, 12); ctx.fillStyle = '#4a3826'; ctx.fillRect(x - 20, y - 8, 40, 5); ctx.strokeStyle = '#5da85d'; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(x + i * 12, y - 8); ctx.lineTo(x + i * 12, y - 16); } ctx.stroke(); }

const DRAW = { 'lean-to': leanTo, leanTo, leanto: leanTo, workbench, 'drying-rack': dryingRack, dryingRack, crate, storagecrate: crate, fence, fenceline: fence, lantern, lanternpost: lantern, bedroll, 'snow-wall': snowWall, snowWall, snowwall: snowWall, planter, herbplanter: planter, hearth, hearthring: hearth };

export function drawStructures(ctx, state, camera) {
  t += 1 / 60;
  const W = state.world?.w || 64, H = state.world?.h || 48;
  const cx = camera.toScreenX(W * 20), cy = camera.toScreenY(H * 20);
  if (cx > -160 && cx < 1440 && cy > -160 && cy < 960) cabin(ctx, cx, cy, state);
  const list = [...(state.structures || [])].sort((a, b) => a.y - b.y);
  for (const s of list) {
    const x = camera.toScreenX(s.x), y = camera.toScreenY(s.y);
    if (x < -80 || x > 1360 || y < -80 || y > 880) continue;
    if (s.kind === 'cabin') { cabin(ctx, x, y, state); continue; }
    if (s.kind === 'hearth') { hearth(ctx, x, y, state); continue; }
    const fn = DRAW[s.kind]; if (fn) fn(ctx, x, y, state);
    else { ctx.fillStyle = PALETTE.cabinWood; ctx.fillRect(x - 12, y - 12, 24, 24); }
  }
  // The hearth always exists beside the cabin even before it is "built".
  const hx = camera.toScreenX(W * 20 + 70), hy = camera.toScreenY(H * 20 + 46);
  if (!(state.structures || []).some((s) => s.kind === 'hearth') && hx > -80 && hx < 1360 && hy > -80 && hy < 880) hearth(ctx, hx, hy, state);
}
