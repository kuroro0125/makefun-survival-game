// worldRenderer.js — composes the full world view in a fixed order:
// ground, structures, nodes, actors, weather, then lighting, framed by a
// distant tree-line silhouette at the world edges. It owns only a time
// accumulator; simulation and camera movement live elsewhere.

import { drawGround } from './groundRenderer.js';
import { drawNodes } from './nodeRenderer.js';
import { drawStructures } from './structureRenderer.js';
import { drawActors } from './actorRenderer.js';
import { drawWeather } from './weatherRenderer.js';
import { drawLighting } from './lightingRenderer.js';
import { PALETTE } from './palette.js';
import { nearestNode } from '../sim/gatherSystem.js';
import { fireRadius } from '../sim/fireSystem.js';

let elapsed = 0;
let lastNow = null;

function treeLine(ctx, state, camera) {
  const W = state.world?.w || 64, H = state.world?.h || 48;
  ctx.fillStyle = PALETTE.pineDark;
  const strip = (x0, y0, horizontal, len) => {
    for (let i = 0; i < len; i += 26) {
      const x = horizontal ? x0 + i : x0, y = horizontal ? y0 : y0 + i;
      const sx = camera.toScreenX(x), sy = camera.toScreenY(y);
      if (sx < -40 || sx > 1320 || sy < -70 || sy > 870) continue;
      ctx.beginPath(); ctx.moveTo(sx - 13, sy); ctx.lineTo(sx + 13, sy); ctx.lineTo(sx, sy - 38 - ((i * 7) % 13)); ctx.closePath(); ctx.fill();
    }
  };
  strip(0, 0, true, W * 40); strip(0, H * 40, true, W * 40);
  strip(0, 0, false, H * 40); strip(W * 40, 0, false, H * 40);
}

export function renderWorld(ctx, state, camera) {
  const now = (typeof performance !== 'undefined') ? performance.now() / 1000 : elapsed + 1 / 60;
  const dt = lastNow == null ? 1 / 60 : Math.min(0.1, now - lastNow);
  lastNow = now; elapsed += dt;
  ctx.fillStyle = PALETTE.snow; ctx.fillRect(0, 0, 1280, 800);
  drawGround(ctx, state, camera);
  treeLine(ctx, state, camera);
  drawStructures(ctx, state, camera);
  drawNodes(ctx, state, camera, state.dead || state.won ? null : nearestNode(state));
  drawActors(ctx, state, camera);
  drawWeather(ctx, state, camera, elapsed);
  drawLighting(ctx, state, camera);
  drawFloaters(ctx, state, camera);
  drawWolfGlints(ctx, state, camera);
}

// Floating "+N item" reward text from gathers and kill drops.
function drawFloaters(ctx, state, camera) {
  if (!Array.isArray(state.floaters)) return;
  const now = performance.now() / 1000;
  state.floaters = state.floaters.filter((f) => now - f.t < 1.6);
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    const age = now - f.t;
    ctx.globalAlpha = age < 1.1 ? 1 : Math.max(0, 1 - (age - 1.1) / 0.5);
    const x = camera.toScreenX(f.x), y = camera.toScreenY(f.y) - age * 26;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillText(f.text, x + 1, y + 1);
    ctx.fillStyle = '#ffd76a'; ctx.fillText(f.text, x, y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

// Night danger telegraphing: wolves outside every light pool show only a
// pair of glinting eyes; wolves off-screen get a directional edge marker.
function drawWolfGlints(ctx, state, camera) {
  const night = (state.minute ?? 720) >= 1140 || (state.minute ?? 720) < 300;
  if (!night || !state.player) return;
  const hearth = state.world?.hearth || { x: 0, y: 0 };
  const litR = state.fire?.lit ? fireRadius(state) : 0;
  for (const th of state.threats || []) {
    if (th.kind === 'bear') continue;
    const inLight = Math.hypot(th.x - hearth.x, th.y - hearth.y) < litR + 30 || Math.hypot(th.x - state.player.x, th.y - state.player.y) < 110;
    const x = camera.toScreenX(th.x), y = camera.toScreenY(th.y);
    const onScreen = x >= -20 && x <= 1300 && y >= -20 && y <= 820;
    if (onScreen) {
      if (inLight) continue;
      const blink = 0.55 + 0.45 * Math.sin(elapsed * 2.4 + th.x);
      ctx.fillStyle = `rgba(255,210,74,${blink})`;
      ctx.fillRect(x + 15, y - 14, 3, 3); ctx.fillRect(x + 21, y - 14, 3, 3);
    } else {
      // Directional edge indicator pointing at the unseen wolf.
      const px = camera.toScreenX(state.player.x), py = camera.toScreenY(state.player.y);
      const a = Math.atan2(y - py, x - px);
      const ex = Math.max(18, Math.min(1262, px + Math.cos(a) * 560));
      const ey = Math.max(18, Math.min(782, py + Math.sin(a) * 340));
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
      ctx.fillStyle = 'rgba(255,90,70,0.85)';
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffd24a'; ctx.fillRect(ex - 5, ey - 9, 2.5, 2.5); ctx.fillRect(ex + 3, ey - 9, 2.5, 2.5);
    }
  }
}
export function worldTime() { return elapsed; }
