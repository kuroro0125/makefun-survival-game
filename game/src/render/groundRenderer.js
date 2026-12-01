// groundRenderer.js — draws only the visible ground tiles as natural snow
// terrain: each tile's colour is a jittered blend of its biome's two ground
// tones (variation from the tile hash, never a two-tone alternation), large
// soft patches drift across several tiles, edges are feathered by painting
// each tile slightly oversize in a low-frequency tone first, forest floors
// carry dark needle patches, the frozen lake (BIOMES.frozenlake) gets an
// ice sheen, and a worn path runs east from the cabin through trampled
// snow. It never mutates state and never touches tiles outside the view.

import { BIOMES } from '../data/biomes.js';
import { PALETTE } from './palette.js';

export const TILE = 40;

function hash(tx, ty) {
  let h = (tx * 374761393 + ty * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}
function hexRgb(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, k) {
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
}
const rgbCache = new Map();
function rgb(hex) { if (!rgbCache.has(hex)) rgbCache.set(hex, hexRgb(hex)); return rgbCache.get(hex); }

export function drawGround(ctx, state, camera) {
  const tiles = state.world?.tiles; if (!tiles) return;
  const W = state.world.w, H = state.world.h;
  const x0 = Math.max(0, Math.floor(camera.x / TILE)), y0 = Math.max(0, Math.floor(camera.y / TILE));
  const x1 = Math.min(W - 1, Math.ceil((camera.x + 1280) / TILE)), y1 = Math.min(H - 1, Math.ceil((camera.y + 800) / TILE));
  const cx = W / 2, cy = H / 2;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const id = tiles[ty * W + tx];
    const biome = BIOMES[id] || Object.values(BIOMES)[0] || {};
    const ground = biome.ground || [PALETTE.snow, PALETTE.snowShadow];
    const sx = camera.toScreenX(tx * TILE), sy = camera.toScreenY(ty * TILE);
    const r = hash(tx, ty);
    // Low-frequency drift, bilinearly interpolated between patch corners
    // so the tone flows continuously across tile borders — drifts, never
    // blocks or a grid.
    const bx = tx / 3, by = ty / 3, fx = bx - Math.floor(bx), fy = by - Math.floor(by);
    const p00 = hash(Math.floor(bx), Math.floor(by)), p10 = hash(Math.floor(bx) + 1, Math.floor(by));
    const p01 = hash(Math.floor(bx), Math.floor(by) + 1), p11 = hash(Math.floor(bx) + 1, Math.floor(by) + 1);
    const patch = (p00 * (1 - fx) + p10 * fx) * (1 - fy) + (p01 * (1 - fx) + p11 * fx) * fy;
    // Second, larger tone drift (7-tile wavelength) so the eye finds no
    // single repeating period.
    const gx = tx / 7, gy = ty / 7, gfx = gx - Math.floor(gx), gfy = gy - Math.floor(gy);
    const q00 = hash(Math.floor(gx) + 31, Math.floor(gy) + 7), q10 = hash(Math.floor(gx) + 32, Math.floor(gy) + 7);
    const q01 = hash(Math.floor(gx) + 31, Math.floor(gy) + 8), q11 = hash(Math.floor(gx) + 32, Math.floor(gy) + 8);
    const drift = (q00 * (1 - gfx) + q10 * gfx) * (1 - gfy) + (q01 * (1 - gfx) + q11 * gfx) * gfy;
    // M15: per-tile jitter is now only a whisper (±0.05) — the old ±0.19
    // swing painted a visible checkerboard. Tone lives in the two smooth
    // drift fields above; detail lives in the sub-tile speckle below.
    const k = Math.max(0, Math.min(1, 0.5 + (r - 0.5) * 0.10 + (patch - 0.5) * 0.42 + (drift - 0.5) * 0.38));
    ctx.fillStyle = mix(rgb(ground[0]), rgb(ground[1] || ground[0]), k);
    ctx.fillRect(sx - 1, sy - 1, TILE + 2, TILE + 2);
    // Soft inner shading: a lighter drift lip on some tiles, a shadowed
    // hollow on others — both hash-chosen, never alternating.
    if (r > 0.62) { ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(sx + 3, sy + TILE - 9, 18 + r * 16, 4); }
    if (r < 0.22) { ctx.fillStyle = 'rgba(110,130,160,0.12)'; ctx.beginPath(); ctx.ellipse(sx + 12 + r * 60, sy + 12 + r * 50, 11, 5, 0.4, 0, 7); ctx.fill(); }
    if (r < 0.3) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(sx + 6 + r * 60, sy + 8 + r * 40, 3, 2); }
    // Sub-tile speckle: five pin-head flecks per tile at positions from
    // independent hashes — no two tiles share a pattern, so the speckle
    // itself carries no tile period.
    for (let si = 0; si < 5; si++) {
      const sh = hash(tx * 7 + si * 131, ty * 11 + si * 57);
      const sh2 = hash(tx * 13 + si * 71, ty * 3 + si * 97);
      ctx.fillStyle = sh > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(105,125,155,0.16)';
      ctx.fillRect(sx + 3 + sh * (TILE - 7), sy + 3 + sh2 * (TILE - 6), 2, 1.4);
    }
    // Dark forest-floor patches under the trees.
    if ((id === 'pineforest' || id === 'deepwoods') && hash(tx * 3 + 1, ty * 5 + 2) > 0.58) {
      ctx.fillStyle = id === 'deepwoods' ? 'rgba(38,52,44,0.20)' : 'rgba(52,72,58,0.15)';
      ctx.beginPath(); ctx.ellipse(sx + TILE / 2, sy + TILE / 2, 15 + r * 8, 9 + r * 5, r * 2, 0, 7); ctx.fill();
    }
    // Frozen lake sheen, on the real biome id and its ground tones.
    if (id === 'frozenlake') {
      const g = ctx.createLinearGradient(sx, sy, sx + TILE, sy + TILE);
      g.addColorStop(0, 'rgba(255,255,255,0.26)'); g.addColorStop(0.5, 'rgba(255,255,255,0.02)'); g.addColorStop(1, 'rgba(255,255,255,0.18)');
      ctx.fillStyle = g; ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
      ctx.strokeStyle = PALETTE.iceCrack; ctx.globalAlpha = 0.35; ctx.beginPath();
      ctx.moveTo(sx + 4, sy + 10 + r * 18); ctx.lineTo(sx + TILE - 6, sy + 14 + r * 16); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // Worn path east from the cabin door, fading with distance.
    const pathDy = Math.abs(ty - (cy + 2));
    if (pathDy <= 1 && tx >= cx && tx <= cx + 9) {
      const fade = 1 - (tx - cx) / 10;
      ctx.fillStyle = `rgba(186,172,148,${0.22 * fade * (1 - pathDy * 0.35)})`;
      ctx.fillRect(sx, sy + 8, TILE + 1, TILE - 16);
    }
    // Trampled snow near the cabin clearing.
    const d = Math.hypot(tx - cx, ty - cy);
    if (d < 4.5) {
      ctx.fillStyle = `rgba(190,180,160,${0.20 * (1 - d / 4.5)})`;
      ctx.fillRect(sx, sy, TILE + 1, TILE + 1);
      if (r > 0.5) { ctx.fillStyle = 'rgba(140,125,100,0.30)'; ctx.fillRect(sx + 8 + r * 20, sy + 18, 10, 3); }
    }
    // M15 scatter dressing, derived from the tile hash (world-stable):
    // stumps, rock clusters, berry sprigs and grass tufts in 2–3 variants
    // each, at off-centre positions so nothing lines up with the grid.
    const dh = hash(tx * 17 + 5, ty * 23 + 9);
    if (dh > 0.86 && id !== 'frozenlake') {
      const dx = sx + 8 + hash(tx + 41, ty + 3) * 24, dy = sy + 12 + hash(tx + 7, ty + 43) * 20;
      const v = Math.floor(hash(tx * 3 + 77, ty * 5 + 55) * 3); // variant 0..2
      if (dh > 0.965) { // stump: sawn top with rings, height varies
        ctx.fillStyle = '#6e4f2c'; ctx.fillRect(dx - 5, dy - 2 - v, 10, 5 + v);
        ctx.fillStyle = '#c9a06a'; ctx.beginPath(); ctx.ellipse(dx, dy - 2 - v, 5.5, 2.4, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(90,60,25,0.6)'; ctx.beginPath(); ctx.ellipse(dx, dy - 2 - v, 2.8, 1.2, 0, 0, 7); ctx.stroke();
      } else if (dh > 0.93) { // rock cluster
        ctx.fillStyle = '#8d9299';
        ctx.beginPath(); ctx.arc(dx, dy, 3.5 + v, 0, 7); ctx.arc(dx + 6, dy + 1, 2.6 + v * 0.5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(dx - 1, dy - 3 - v * 0.4, 3, 1.4);
      } else if (dh > 0.895) { // berry sprig
        ctx.strokeStyle = '#3d5c46'; ctx.beginPath(); ctx.moveTo(dx, dy + 3); ctx.quadraticCurveTo(dx + 2, dy - 3, dx + 4, dy - 5 - v); ctx.stroke();
        ctx.fillStyle = '#c22f4d';
        ctx.beginPath(); ctx.arc(dx + 4, dy - 5 - v, 1.9, 0, 7); ctx.arc(dx + 1, dy - 2, 1.6, 0, 7); ctx.fill();
      } else { // grass tuft, three blade counts
        ctx.strokeStyle = 'rgba(122,138,96,0.75)'; ctx.lineWidth = 1.2;
        for (let b = 0; b < 3 + v; b++) {
          ctx.beginPath(); ctx.moveTo(dx + b * 2.4 - 3, dy + 3);
          ctx.quadraticCurveTo(dx + b * 2.8 - 3, dy - 2, dx + b * 3.1 - 2, dy - 4 - ((b + v) % 3)); ctx.stroke();
        }
        ctx.lineWidth = 1;
      }
    }
  }
}
