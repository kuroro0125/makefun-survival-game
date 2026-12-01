// nodeRenderer.js — draws every harvestable world node with its own small
// procedural picture (pine, log, berry bush, stone, herb, ice hole, carcass,
// coal seam and friends), with depleted nodes drawn sparse and grey. It
// never mutates nodes and never decides what a node yields.

import { NODE_KINDS } from '../data/nodes.js';
import { PALETTE } from './palette.js';
import { drawItemIcon } from './iconArt.js';

function visible(state, camera, n) {
  const sx = camera.toScreenX(n.x), sy = camera.toScreenY(n.y);
  return sx > -80 && sx < 1360 && sy > -80 && sy < 880 ? { sx, sy } : null;
}
function pine(ctx, x, y, s, amt, dep, variant = 0) {
  // M15: three pine variants — heights and snow load differ per tree.
  const hs = s * [1, 1.18, 0.86][variant % 3];
  const snow = [0.5, 0.85, 0.3][variant % 3];
  ctx.fillStyle = PALETTE.cabinWoodDark; ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 10 * s);
  ctx.fillStyle = dep ? '#5a6b60' : PALETTE.pine;
  for (let i = 0; i < 3; i++) { const w = (22 - i * 5) * s, yy = y - 8 * s - i * 11 * hs; ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.lineTo(x, yy - 14 * hs); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = `rgba(255,255,255,${snow})`;
  ctx.fillRect(x - 2 * s, y - 44 * hs, 4 * s, 3 * s);
  if (snow > 0.4) { ctx.fillRect(x - 9 * s, y - 24 * hs, 7 * s, 2.4 * s); ctx.fillRect(x + 3 * s, y - 33 * hs, 6 * s, 2.2 * s); }
}
function log(ctx, x, y, s) {
  ctx.fillStyle = PALETTE.cabinWood; ctx.fillRect(x - 20 * s, y - 6 * s, 40 * s, 11 * s);
  ctx.fillStyle = '#c9a06a'; ctx.beginPath(); ctx.arc(x + 20 * s, y, 5 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = PALETTE.cabinWoodDark; ctx.stroke();
}
function bush(ctx, x, y, s, amt, dep) {
  ctx.fillStyle = dep ? '#66705f' : '#3d5c46';
  ctx.beginPath(); ctx.arc(x - 8 * s, y - 4 * s, 10 * s, 0, 7); ctx.arc(x + 8 * s, y - 4 * s, 10 * s, 0, 7); ctx.arc(x, y - 12 * s, 11 * s, 0, 7); ctx.fill();
  if (!dep) { ctx.fillStyle = '#d23b3b'; const n = Math.max(1, Math.min(7, amt || 3)); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4) * 13 * s, y - 6 * s + Math.cos(i * 1.9) * 7 * s, 2.6 * s, 0, 7); ctx.fill(); } }
}
function stones(ctx, x, y, s, dep) {
  ctx.fillStyle = dep ? '#9aa2ad' : PALETTE.stone;
  ctx.beginPath(); ctx.arc(x - 9 * s, y - 2 * s, 7 * s, 0, 7); ctx.arc(x + 7 * s, y - 3 * s, 9 * s, 0, 7); ctx.arc(x, y - 9 * s, 6 * s, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x + 2 * s, y - 13 * s, 4 * s, 2 * s);
}
function herb(ctx, x, y, s, dep) {
  ctx.strokeStyle = dep ? '#7a8570' : '#5da85d'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 5 * s, y); ctx.quadraticCurveTo(x + i * 7 * s, y - 10 * s, x + i * 4 * s, y - 16 * s); ctx.stroke(); }
  ctx.lineWidth = 1;
}
function iceHole(ctx, x, y, s) {
  ctx.fillStyle = PALETTE.iceDeep; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, 16 * s, 7 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = PALETTE.iceCrack; ctx.stroke();
  ctx.fillStyle = '#274b63'; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, 9 * s, 4 * s, 0, 0, 7); ctx.fill();
}
function carcass(ctx, x, y, s, dep) {
  ctx.strokeStyle = dep ? '#b9bdc2' : '#e8e4da'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 8 * s, 13 * s, 0.4, 2.6); ctx.stroke();
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 8 * s, y - 14 * s); ctx.lineTo(x + i * 8 * s, y - 2 * s); ctx.stroke(); }
  ctx.lineWidth = 1;
}
function coal(ctx, x, y, s) {
  ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.arc(x - 8 * s, y - 2 * s, 8 * s, 0, 7); ctx.arc(x + 8 * s, y - 3 * s, 10 * s, 0, 7); ctx.arc(x, y - 9 * s, 7 * s, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 3 * s, y - 13 * s, 3 * s, 2 * s);
}
const DRAW = { pine, tree: pine, pineTree: pine, pinetree: pine, resinpine: pine, log, fallenLog: log, deadfall: log, driftwood: log, berryBush: bush, bush, berrybush: bush, stone: stones, stones, rock: stones, stonescatter: stones, herb, herbPatch: herb, herbpatch: herb, frostcapcluster: herb, iceHole, ice: iceHole, icehole: iceHole, carcass, bones: carcass, oldcarcass: carcass, coal, coalSeam: coal, coalseam: coal };

export function drawNodes(ctx, state, camera, highlight = null) {
  for (const n of state.nodes || []) {
    const p = visible(state, camera, n); if (!p) continue;
    // The currently targeted node pulses with a warm outline, and while E
    // is held its gather progress ring fills at the node itself.
    if (highlight === n) {
      const pulse = 26 + Math.sin(performance.now() / 180) * 3;
      ctx.strokeStyle = 'rgba(255,207,92,0.95)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy - 6, pulse, pulse * 0.62, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      if (state.gather && state.gather.node === n) {
        const k = Math.min(1, state.gather.t / state.gather.need);
        ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(p.sx, p.sy - 6, 20, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1;
      }
    }
    // M8: a node with kept partial progress shows its ring fading over
    // the ~3s grace window after the keeper steps away.
    if (state.gatherResume && state.gatherResume.node === n) {
      const age = performance.now() / 1000 - state.gatherResume.at;
      if (age < 3) {
        const k = Math.min(1, state.gatherResume.t / state.gatherResume.need);
        ctx.globalAlpha = Math.max(0, 1 - age / 3);
        ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.sx, p.sy - 6, 20, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1; ctx.globalAlpha = 1;
      }
    }
    const kind = NODE_KINDS[n.kind] || {};
    const dep = (n.amount ?? 1) <= 0;
    ctx.fillStyle = 'rgba(90,110,140,0.25)'; ctx.beginPath(); ctx.ellipse(p.sx, p.sy + 2, 20, 6, 0, 0, 7); ctx.fill();
    const fn = DRAW[n.kind] || null;
    const variant = Math.abs(Math.floor(n.x * 0.37 + n.y * 0.91)) % 3;
    if (fn) fn(ctx, p.sx, p.sy, 1, n.amount, dep, variant);
    else drawItemIcon(ctx, n.kind, p.sx, p.sy - 8, 18, kind.color || '#ccc');
    if (dep) { ctx.fillStyle = 'rgba(200,210,225,0.5)'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('spent', p.sx, p.sy + 14); }
  }
}
