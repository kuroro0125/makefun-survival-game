// actorRenderer.js — draws the hooded keeper (facing, walk bob, gather
// swing, hurt flash) and every threat (wolves and bears with night-glowing
// eyes and a stalk crouch distinct from a chase). It never moves actors,
// never deals damage, and only reads positions and timers from state.

import { PALETTE } from './palette.js';
import { isNightMinute } from './palette.js';
import { fireRadius } from '../sim/fireSystem.js';

let t = 0;
function shadow(ctx, x, y, r) { ctx.fillStyle = 'rgba(70,90,120,0.30)'; ctx.beginPath(); ctx.ellipse(x, y + 14, r, 5, 0, 0, 7); ctx.fill(); }
function player(ctx, state, camera) {
  const p = state.player; const x = camera.toScreenX(p.x), y = camera.toScreenY(p.y);
  const bob = p.moving ? Math.sin(t * 12) * 2.5 : Math.sin(t * 2) * 0.6;
  shadow(ctx, x, y, 13);
  const hurt = p.lastHurtT != null && (performance.now() / 1000 - p.lastHurtT) < 0.25;
  const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.facing] || [0, 1];
  // Legs.
  ctx.fillStyle = '#3a3230'; const lo = p.moving ? Math.sin(t * 12) * 5 : 0;
  ctx.fillRect(x - 7, y + 6 + Math.max(0, lo) * 0.3, 5, 9); ctx.fillRect(x + 2, y + 6 + Math.max(0, -lo) * 0.3, 5, 9);
  // Coat, with a strong dark outline so the keeper reads against snow.
  ctx.fillStyle = hurt ? '#c0453a' : '#8a4a34'; ctx.beginPath(); ctx.moveTo(x - 10, y + 8 + bob * 0.3); ctx.lineTo(x - 7, y - 10 + bob); ctx.lineTo(x + 7, y - 10 + bob); ctx.lineTo(x + 10, y + 8 + bob * 0.3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(16,10,6,0.9)'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = '#d8c9a8'; ctx.fillRect(x - 7, y - 3 + bob, 14, 3); // fur trim
  // Contrasting crimson scarf — the keeper's recognition mark.
  ctx.fillStyle = '#c22f3d'; ctx.fillRect(x - 8, y - 9 + bob, 16, 4);
  ctx.fillRect(x + 5, y - 5 + bob, 4, 7);
  // Head + hood.
  ctx.fillStyle = '#e8c39a'; ctx.beginPath(); ctx.arc(x, y - 15 + bob, 7, 0, 7); ctx.fill();
  ctx.fillStyle = hurt ? '#a03a30' : '#6e3a28'; ctx.beginPath(); ctx.arc(x, y - 16 + bob, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 9, y - 16 + bob, 3, 8); ctx.fillRect(x + 6, y - 16 + bob, 3, 8);
  // Eyes toward facing.
  ctx.fillStyle = '#222'; ctx.fillRect(x + dir[0] * 3 - 3, y - 15 + bob, 2, 2); ctx.fillRect(x + dir[0] * 3 + 1, y - 15 + bob, 2, 2);
  // Gather / attack swing arc.
  if (p.action) {
    const ph = Math.min(1, (p.actionT || 0.3) / 0.45), a0 = Math.atan2(dir[1], dir[0]) - 0.9 + ph * 1.8;
    ctx.strokeStyle = 'rgba(255,240,200,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 4, 24, a0 - 0.5, a0 + 0.5); ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = '#8a6a42'; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + Math.cos(a0) * 24, y - 4 + Math.sin(a0) * 24); ctx.stroke();
  }
  // Low-warmth shiver marks.
  if ((p.warmth ?? 100) < 25) { ctx.fillStyle = 'rgba(150,200,255,0.8)'; ctx.font = '10px sans-serif'; ctx.fillText('~', x + 12, y - 18 + Math.sin(t * 9) * 2); }
}
function wolf(ctx, th, x, y, night, rim = null) {
  const crouch = th.mode === 'stalk' ? 4 : 0;
  const s = 1.3; // F20: bigger, longer and lower — a wolf, not a cat
  shadow(ctx, x, y, 22);
  ctx.fillStyle = PALETTE.wolf;
  // Long, low body.
  ctx.beginPath(); ctx.ellipse(x, y - 5 + crouch, 23 * s, 8 * s, 0, 0, 7); ctx.fill();
  // Head with a long snout/muzzle reaching forward.
  ctx.beginPath(); ctx.arc(x + 21 * s, y - 11 + crouch, 6.5 * s, 0, 7); ctx.fill(); // skull
  ctx.beginPath(); ctx.ellipse(x + 29 * s, y - 8 + crouch, 7.5 * s, 3.2 * s, 0.12, 0, 7); ctx.fill(); // muzzle
  ctx.fillStyle = '#22262e'; ctx.beginPath(); ctx.arc(x + 36 * s, y - 8.5 + crouch, 1.9 * s, 0, 7); ctx.fill(); // nose
  ctx.fillStyle = PALETTE.wolf;
  // Ears: low, swept back (not tall cat triangles).
  ctx.beginPath(); ctx.moveTo(x + 15 * s, y - 15 + crouch); ctx.lineTo(x + 17.5 * s, y - 20 + crouch); ctx.lineTo(x + 20.5 * s, y - 15.5 + crouch); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 21 * s, y - 16 + crouch); ctx.lineTo(x + 24.5 * s, y - 20.5 + crouch); ctx.lineTo(x + 26.5 * s, y - 15 + crouch); ctx.closePath(); ctx.fill();
  // Bushy tail: a thick tapered plume carried low behind.
  ctx.strokeStyle = PALETTE.wolf; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(x - 21 * s, y - 7 + crouch); ctx.quadraticCurveTo(x - 30 * s, y - 10 + crouch, x - 35 * s, y - 1 + crouch); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x - 21 * s, y - 7 + crouch); ctx.quadraticCurveTo(x - 29 * s, y - 13 + crouch, x - 33 * s, y - 6 + crouch); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillRect(x - 15 * s, y + 1 + crouch, 4.5, 10); ctx.fillRect(x + 11 * s, y + 1 + crouch, 4.5, 10);
  // Two visible eyes, day or night (amber and lit at night).
  ctx.fillStyle = night ? '#ffd24a' : '#0d0d0d';
  ctx.fillRect(x + 21 * s, y - 12 + crouch, 3, 3); ctx.fillRect(x + 26 * s, y - 12 + crouch, 3, 3);
  if (night) { ctx.fillStyle = 'rgba(255,210,74,0.35)'; ctx.fillRect(x + 20 * s, y - 13 + crouch, 11, 5); }
  if (th.mode === 'chase') { ctx.fillStyle = '#e8e4da'; ctx.fillRect(x + 31 * s, y - 5 + crouch, 4, 2); ctx.fillRect(x + 34 * s, y - 5 + crouch, 4, 2); }
  // M16: warm rim light on the fire-facing side when the wolf is near
  // the light pool — an arc segment oriented toward the hearth.
  if (rim) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,166,66,${rim.alpha})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y - 5 + crouch, 24 * s, 9 * s, 0, rim.a - 0.85, rim.a + 0.85); ctx.stroke();
    ctx.strokeStyle = `rgba(255,120,40,${rim.alpha * 0.6})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x + 21 * s, y - 11 + crouch, 7 * s, rim.a - 0.9, rim.a + 0.9); ctx.stroke();
    ctx.restore();
  }
  hpBar(ctx, th, x, y - 32 + crouch);
}
function bear(ctx, th, x, y, night) {
  shadow(ctx, x, y, 24);
  ctx.fillStyle = PALETTE.bear;
  ctx.beginPath(); ctx.ellipse(x, y - 12, 27, 16, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 25, y - 20, 11, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 18, y - 30, 5, 0, 7); ctx.arc(x + 30, y - 30, 5, 0, 7); ctx.fill();
  ctx.fillRect(x - 18, y + 2, 7, 11); ctx.fillRect(x + 12, y + 2, 7, 11);
  ctx.fillStyle = night ? '#ffb84a' : '#14100c'; ctx.fillRect(x + 28, y - 21, 3, 3);
  hpBar(ctx, th, x, y - 42);
}
function hpBar(ctx, th, x, y) {
  if (th.maxHp && th.hp < th.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 14, y, 28, 4); ctx.fillStyle = PALETTE.bad; ctx.fillRect(x - 14, y, 28 * Math.max(0, th.hp / th.maxHp), 4); }
}

export function drawActors(ctx, state, camera) {
  t += 1 / 60;
  const night = isNightMinute(state.minute || 0);
  const all = [...(state.threats || [])].map((th) => ({ th })).sort((a, b) => a.th.y - b.th.y);
  let drawnPlayer = false;
  const py = state.player?.y ?? 0;
  for (const { th } of all) {
    if (!drawnPlayer && th.y > py) { player(ctx, state, camera); drawnPlayer = true; }
    const x = camera.toScreenX(th.x), y = camera.toScreenY(th.y);
    if (x < -70 || x > 1350 || y < -70 || y > 870) continue;
    if (th.kind === 'bear') bear(ctx, th, x, y, night);
    else {
      let rim = null;
      const hearth = state.world?.hearth;
      if (hearth && state.fire?.lit) {
        const dH = Math.hypot(th.x - hearth.x, th.y - hearth.y);
        const pool = fireRadius(state);
        if (dH < pool + 130) {
          rim = { a: Math.atan2(hearth.y - th.y, hearth.x - th.x), alpha: 0.25 + 0.55 * Math.max(0, 1 - Math.max(0, dH - pool) / 130) };
        }
      }
      wolf(ctx, th, x, y, night, rim);
    }
  }
  if (!drawnPlayer && state.player) player(ctx, state, camera);
}
