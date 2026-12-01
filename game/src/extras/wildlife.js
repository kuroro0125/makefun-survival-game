// wildlife.js — EMBERFALL's ambient ecosystem: deer that graze and bolt,
// crows that hop and scatter, all living in state.wildlife beside the
// threats. Wolves read the same list and will chase a deer before a
// keeper; a fleeing animal runs from whatever scared it, then settles.
import { NUMBERS } from '../data/numbers.js';

export function spawnWildlife(state) {
  if (!Array.isArray(state.wildlife)) state.wildlife = [];
  const kinds = ['deer', 'deer', 'crow', 'crow', 'deer'];
  for (const kind of kinds) {
    const a = state.rng.range(0, Math.PI * 2);
    const d = state.rng.range(260, 900);
    state.wildlife.push({
      kind,
      x: Math.max(40, Math.min(state.world.w * NUMBERS.tile - 40, state.player.x + Math.cos(a) * d)),
      y: Math.max(40, Math.min(state.world.h * NUMBERS.tile - 40, state.player.y + Math.sin(a) * d)),
      hp: kind === 'deer' ? 24 : 6,
      fleeT: 0, grazeT: state.rng.range(1, 4), dirA: state.rng.range(0, Math.PI * 2),
    });
  }
  return state.wildlife;
}

export function updateWildlife(state, dt) {
  if (!Array.isArray(state.wildlife)) return;
  const threats = [state.player, ...(state.threats || [])];
  for (const a of state.wildlife) {
    let danger = null, dangerD = a.kind === 'deer' ? 130 : 90;
    for (const t of threats) {
      const d = Math.hypot(t.x - a.x, t.y - a.y);
      if (d < dangerD) { danger = t; dangerD = d; }
    }
    if (danger) a.fleeT = Math.max(a.fleeT || 0, 1.2);
    if ((a.fleeT || 0) > 0 && danger) {
      a.fleeT -= dt;
      const dx = a.x - danger.x, dy = a.y - danger.y;
      const d = Math.hypot(dx, dy) || 1;
      const speed = a.kind === 'deer' ? 205 : 150;
      a.x = Math.max(16, Math.min(state.world.w * NUMBERS.tile - 16, a.x + (dx / d) * speed * dt));
      a.y = Math.max(16, Math.min(state.world.h * NUMBERS.tile - 16, a.y + (dy / d) * speed * dt));
    } else {
      a.grazeT -= dt;
      if (a.grazeT <= 0) { a.grazeT = state.rng.range(1.5, 4.5); a.dirA = state.rng.range(0, Math.PI * 2); }
      const speed = a.kind === 'deer' ? 22 : 12;
      a.x = Math.max(16, Math.min(state.world.w * NUMBERS.tile - 16, a.x + Math.cos(a.dirA) * speed * dt));
      a.y = Math.max(16, Math.min(state.world.h * NUMBERS.tile - 16, a.y + Math.sin(a.dirA) * speed * dt));
    }
  }
}

export function drawWildlife(ctx, state, camera) {
  for (const a of state.wildlife || []) {
    const x = camera.toScreenX(a.x), y = camera.toScreenY(a.y);
    if (x < -50 || x > 1330 || y < -50 || y > 850) continue;
    ctx.fillStyle = 'rgba(70,90,120,0.3)';
    ctx.beginPath(); ctx.ellipse(x, y + 8, a.kind === 'deer' ? 13 : 6, 4, 0, 0, 7); ctx.fill();
    if (a.kind === 'deer') {
      ctx.fillStyle = '#8a6f52';
      ctx.beginPath(); ctx.ellipse(x, y - 4, 14, 8, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 13, y - 11, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6f52'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 10, y - 15); ctx.lineTo(x + 8, y - 20); ctx.moveTo(x + 14, y - 15); ctx.lineTo(x + 16, y - 20); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillRect(x - 10, y + 2, 3, 8); ctx.fillRect(x + 7, y + 2, 3, 8);
    } else {
      ctx.fillStyle = '#23262e';
      ctx.beginPath(); ctx.ellipse(x, y - 2, 6, 4, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 6, y - 4, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#23262e'; ctx.beginPath(); ctx.moveTo(x - 5, y - 3); ctx.lineTo(x - 10, y - 6); ctx.stroke();
    }
  }
}
