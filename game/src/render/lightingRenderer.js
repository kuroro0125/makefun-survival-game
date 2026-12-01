// lightingRenderer.js — lays the night and dusk darkness over the world
// and punches warm radial cut-outs at the hearth (radius follows fire
// level), at lanterns, at a carried torch, and a small pool around the
// keeper. Daytime draws nothing. It never lights or douses any fire.

import { skyTint } from './palette.js';
import { countItem } from '../systems/inventory.js';

let t = 0;
const off = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
if (off) { off.width = 1280; off.height = 800; }

export function drawLighting(ctx, state, camera) {
  t += 1 / 60;
  const tint = skyTint(state);
  if (tint.alpha <= 0.01) return;
  if (!off) { ctx.fillStyle = tint.color; ctx.globalAlpha = tint.alpha; ctx.fillRect(0, 0, 1280, 800); ctx.globalAlpha = 1; return; }
  const octx = off.getContext('2d');
  octx.clearRect(0, 0, 1280, 800);
  octx.globalCompositeOperation = 'source-over';
  octx.fillStyle = tint.color; octx.globalAlpha = Math.min(0.88, tint.alpha + 0.18);
  octx.fillRect(0, 0, 1280, 800); octx.globalAlpha = 1;
  octx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, strength) => {
    if (x < -r || x > 1280 + r || y < -r || y > 800 + r) return;
    // M16: feathered edge — a long soft falloff (mid stop + extended
    // radius) instead of a hard punched circle.
    const g = octx.createRadialGradient(x, y, 4, x, y, r * 1.3);
    g.addColorStop(0, `rgba(0,0,0,${strength})`);
    g.addColorStop(0.55, `rgba(0,0,0,${(strength * 0.62).toFixed(3)})`);
    g.addColorStop(0.8, `rgba(0,0,0,${(strength * 0.25).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = g; octx.beginPath(); octx.arc(x, y, r * 1.3, 0, 7); octx.fill();
  };
  const W = state.world?.w || 64, H = state.world?.h || 48;
  const flick = 1 + Math.sin(t * 9.3) * 0.05 + Math.sin(t * 23.7) * 0.03;
  const lvl = Math.max(0, Math.min(100, state.fire?.level || 0));
  if (state.fire?.lit && lvl > 0) hole(camera.toScreenX(W * 20 + 70), camera.toScreenY(H * 20 + 46), (50 + lvl * 1.9) * flick, 0.92);
  for (const s of state.structures || []) {
    if (s.kind === 'lantern' || s.kind === 'lanternpost') hole(camera.toScreenX(s.x), camera.toScreenY(s.y - 30), 95 * flick, 0.85);
    if (s.kind === 'hearth' && state.fire?.lit) hole(camera.toScreenX(s.x), camera.toScreenY(s.y), (50 + lvl * 1.9) * flick, 0.92);
  }
  if (state.player) {
    let r = 62;
    try { if (countItem(state, 'torch') > 0) r = 130 * flick; } catch { /* inventory optional */ }
    hole(camera.toScreenX(state.player.x), camera.toScreenY(state.player.y), r, 0.72);
  }
  ctx.drawImage(off, 0, 0);
  // Warm tint inside the hearth glow.
  if (state.fire?.lit && lvl > 0) {
    const hx = camera.toScreenX(W * 20 + 70), hy = camera.toScreenY(H * 20 + 46);
    const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 90 + lvl);
    g.addColorStop(0, 'rgba(255,150,60,0.20)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 90 + lvl, 0, 7); ctx.fill();
  }
}
