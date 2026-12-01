// heatMap.js — EMBERFALL's danger heat map (M key): danger zones computed
// from live state — red around every threat, blue over the bitter biomes
// and wherever the keeper stands far from the fire, green for the hearth's
// safe glow — drawn as translucent fields over the world.
import { BIOMES } from '../data/biomes.js';
import { distToHearth, fireRadius } from '../sim/fireSystem.js';

export function dangerZones(state) {
  const zones = [];
  const h = state.world.hearth;
  zones.push({ kind: 'safe', x: h.x, y: h.y, r: state.fire.lit ? fireRadius(state) : 60 });
  for (const th of state.threats || []) zones.push({ kind: 'danger', x: th.x, y: th.y, r: 170 });
  for (const a of state.wildlife || []) if (a.kind === 'deer') zones.push({ kind: 'prey', x: a.x, y: a.y, r: 60 });
  // Cold fields: sample the bitter biomes on a coarse grid.
  const w = state.world.w, hh = state.world.h;
  for (let ty = 4; ty < hh; ty += 6) for (let tx = 4; tx < w; tx += 6) {
    const id = state.world.tiles[ty * w + tx];
    const biome = BIOMES[id];
    if (biome && biome.tempMod <= -5) zones.push({ kind: 'cold', x: tx * 40 + 20, y: ty * 40 + 20, r: 130 });
  }
  // The keeper's own exposure is always a zone, wherever they stand.
  zones.push({ kind: 'exposed', x: state.player.x, y: state.player.y, r: 120 });
  return zones;
}

const COLORS = {
  danger: 'rgba(232,60,40,0.30)', cold: 'rgba(70,130,255,0.22)', safe: 'rgba(80,220,120,0.20)',
  prey: 'rgba(255,210,90,0.20)', exposed: 'rgba(150,90,255,0.25)',
};

export function drawHeatMap(ctx, state, camera) {
  // Bold ground tint everywhere: every visible tile is shaded by its
  // cold exposure — biome bite plus distance from the hearth — so the map
  // reads on day 1, at the cabin, with no threats anywhere near.
  const W = state.world.w, H = state.world.h, hearth = state.world.hearth;
  const x0 = Math.max(0, Math.floor(camera.x / 40)), y0 = Math.max(0, Math.floor(camera.y / 40));
  const x1 = Math.min(W - 1, Math.ceil((camera.x + 1280) / 40)), y1 = Math.min(H - 1, Math.ceil((camera.y + 800) / 40));
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const biome = BIOMES[state.world.tiles[ty * W + tx]];
    const bite = Math.max(0, -(biome?.tempMod || 0)) / 7; // 0 clearing … 1 frozen lake
    const dist = Math.min(1, Math.hypot(tx * 40 + 20 - hearth.x, ty * 40 + 20 - hearth.y) / 1100);
    const exposure = Math.max(0, Math.min(1, bite * 0.75 + dist * 0.45));
    const sx = camera.toScreenX(tx * 40), sy = camera.toScreenY(ty * 40);
    if (exposure < 0.34) ctx.fillStyle = `rgba(80,220,120,${0.10 + exposure * 0.2})`;
    else if (exposure < 0.62) ctx.fillStyle = `rgba(70,130,255,${0.16 + exposure * 0.25})`;
    else ctx.fillStyle = `rgba(70,110,255,${0.30 + exposure * 0.25})`;
    ctx.fillRect(sx, sy, 41, 41);
  }
  for (const z of dangerZones(state)) {
    const x = camera.toScreenX(z.x), y = camera.toScreenY(z.y);
    if (x < -z.r || x > 1280 + z.r || y < -z.r || y > 800 + z.r) continue;
    const g = ctx.createRadialGradient(x, y, 4, x, y, z.r);
    g.addColorStop(0, COLORS[z.kind] || COLORS.cold);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, z.r, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(10,14,22,0.8)'; ctx.fillRect(14, 352, 252, 104);
  ctx.strokeStyle = '#c9a86a'; ctx.strokeRect(14.5, 352.5, 251, 103);
  ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#f2e8d5';
  ctx.fillText('DANGER HEAT MAP [M]', 26, 374);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#ff8a76'; ctx.fillText('● threat range', 26, 396);
  ctx.fillStyle = '#8ab4ff'; ctx.fillText('● bitter cold ground', 26, 414);
  ctx.fillStyle = '#8fe8a8'; ctx.fillText('● hearth safety', 26, 432);
  ctx.fillStyle = '#ffd76a'; ctx.fillText('● prey the wolves want', 26, 450);
}
