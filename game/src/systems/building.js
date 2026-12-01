// building.js — Turns STRUCTURES data into placed things in the world:
// it checks a structure's item cost against the pack, deducts it, and
// appends {kind, x, y} to state.structures, plus small lookups for whether
// a kind exists and how far the nearest one stands. It never renders a
// structure, never chooses where one goes, and never applies a structure's
// effect — placement choice and effects belong to the caller and engine.
import { STRUCTURES } from '../data/structures.js';
import { removeItem, countItem } from './inventory.js';

export function canPlace(state, structureId) {
  const def = STRUCTURES[structureId];
  if (!def) return false;
  for (const id of Object.keys(def.cost)) {
    if (countItem(state, id) < def.cost[id]) return false;
  }
  return true;
}

export function placeStructure(state, structureId, x, y, events) {
  const def = STRUCTURES[structureId];
  if (!def || !canPlace(state, structureId)) return false;
  for (const id of Object.keys(def.cost)) removeItem(state, id, def.cost[id]);
  if (!state.structures) state.structures = [];
  state.structures.push({ kind: structureId, x, y });
  if (!state.stats) state.stats = {};
  state.stats.built = (state.stats.built || 0) + 1;
  if (events) events.emit('build', { structureId, x, y });
  return true;
}

export function hasStructure(state, kind) {
  if (!state.structures) return false;
  return state.structures.some((s) => s.kind === kind);
}

export function nearestStructure(state, kind) {
  if (!state.structures || !state.player) return Infinity;
  let best = Infinity;
  for (const s of state.structures) {
    if (s.kind !== kind) continue;
    const dx = s.x - state.player.x;
    const dy = s.y - state.player.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < best) best = d;
  }
  return best;
}
