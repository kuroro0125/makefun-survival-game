// inventory.js — The keeper's pack as pure bookkeeping: adding, removing
// and counting items in state.inventory, with item kinds resolved through
// the ITEMS table. It never renders the pack, never decides what an item
// does when used, and never touches anything outside state.inventory.
import { ITEMS } from '../data/items.js';

export function addItem(state, id, n = 1) {
  if (!ITEMS[id] || n <= 0) return 0;
  if (!state.inventory) state.inventory = {};
  state.inventory[id] = (state.inventory[id] || 0) + n;
  return state.inventory[id];
}

export function removeItem(state, id, n = 1) {
  if (!ITEMS[id] || n <= 0) return false;
  if (!state.inventory || (state.inventory[id] || 0) < n) return false;
  state.inventory[id] -= n;
  if (state.inventory[id] <= 0) delete state.inventory[id];
  return true;
}

export function countItem(state, id) {
  if (!state.inventory) return 0;
  return state.inventory[id] || 0;
}

export function totalKind(state, kind) {
  if (!state.inventory) return 0;
  let total = 0;
  for (const id of Object.keys(state.inventory)) {
    if (ITEMS[id] && ITEMS[id].kind === kind) total += state.inventory[id];
  }
  return total;
}
