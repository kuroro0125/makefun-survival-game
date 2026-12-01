// upgradeLogic.js (system) — The buying and owning of permanent upgrades: it
// checks an upgrade's item cost from the UPGRADES data table, deducts it,
// and records the id in state.upgradesOwned so the engine's hasUpgrade
// lookups can grant its effect. It never applies an effect itself, never
// renders a shop, and never offers an upgrade the keeper already owns.
import { UPGRADES } from '../data/upgrades.js';
import { removeItem, countItem } from './inventory.js';

export function hasUpgrade(state, id) {
  if (!state.upgradesOwned) return false;
  return state.upgradesOwned.includes(id);
}

export function buyUpgrade(state, id, events) {
  const def = UPGRADES[id];
  if (!def || hasUpgrade(state, id)) return false;
  for (const itemId of Object.keys(def.cost)) {
    if (countItem(state, itemId) < def.cost[itemId]) return false;
  }
  for (const itemId of Object.keys(def.cost)) removeItem(state, itemId, def.cost[itemId]);
  if (!state.upgradesOwned) state.upgradesOwned = [];
  state.upgradesOwned.push(id);
  if (events) events.emit('upgrade', { upgradeId: id, upgrade: def });
  return true;
}

export function availableUpgrades(state) {
  return Object.values(UPGRADES).filter((u) => !hasUpgrade(state, u.id));
}
