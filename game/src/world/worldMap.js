// worldMap.js — EMBERFALL's valley generation: from the run's seed it lays
// biome tiles (clearing at the centre, lake to the north-east, deep woods
// to the south-west, thicket, rise and pine forest between) and scatters
// gather nodes by each biome's node weights. Same seed, same valley.
import { BIOMES } from '../data/biomes.js';
import { NODE_KINDS } from '../data/nodes.js';
import { NUMBERS } from '../data/numbers.js';

function biomeAt(tx, ty, w, h) {
  const cx = w / 2, cy = h / 2;
  const dCentre = Math.hypot(tx - cx, ty - cy);
  if (dCentre < 4.5) return 'clearing';
  const lakeD = Math.hypot(tx - w * 0.78, ty - h * 0.2);
  if (lakeD < 6.5) return 'frozenlake';
  const woodsD = Math.hypot(tx - w * 0.16, ty - h * 0.82);
  if (woodsD < 8) return 'deepwoods';
  const thicketD = Math.hypot(tx - w * 0.82, ty - h * 0.8);
  if (thicketD < 5.5) return 'berrythicket';
  const riseD = Math.hypot(tx - w * 0.14, ty - h * 0.14);
  if (riseD < 5.5) return 'rockyrise';
  return 'pineforest';
}

export function biomeAtPixel(state, x, y) {
  const tx = Math.max(0, Math.min(state.world.w - 1, Math.floor(x / NUMBERS.tile)));
  const ty = Math.max(0, Math.min(state.world.h - 1, Math.floor(y / NUMBERS.tile)));
  return state.world.tiles[ty * state.world.w + tx] || 'clearing';
}

export function generateWorld(rng) {
  const w = NUMBERS.worldW, h = NUMBERS.worldH;
  const tiles = new Array(w * h);
  for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) tiles[ty * w + tx] = biomeAt(tx, ty, w, h);
  const cabin = { x: (w / 2) * NUMBERS.tile, y: (h / 2) * NUMBERS.tile };
  const hearth = { x: cabin.x + 70, y: cabin.y + 46 };
  const nodes = [];
  let attempts = 0;
  while (nodes.length < NUMBERS.nodeCount && attempts < 4000) {
    attempts++;
    const tx = rng.int(2, w - 3), ty = rng.int(2, h - 3);
    const biome = BIOMES[tiles[ty * w + tx]];
    if (!biome) continue;
    const weights = biome.nodeWeights || {};
    const kinds = Object.keys(weights);
    if (!kinds.length) continue;
    let total = 0; for (const k of kinds) total += weights[k];
    let roll = rng.next() * total, kind = kinds[0];
    for (const k of kinds) { roll -= weights[k]; if (roll <= 0) { kind = k; break; } }
    const def = NODE_KINDS[kind];
    if (!def) continue;
    const x = tx * NUMBERS.tile + rng.int(6, 34);
    const y = ty * NUMBERS.tile + rng.int(6, 34);
    if (Math.hypot(x - cabin.x, y - cabin.y) < 110) continue;
    if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 46)) continue;
    nodes.push({ kind, x, y, amount: def.amount, maxAmount: def.amount, regrowDay: 0 });
  }
  return { w, h, tiles, nodes, cabin, hearth };
}
