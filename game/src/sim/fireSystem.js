// fireSystem.js — EMBERFALL's hearth: the fire burns down by the minute
// (slower with a hearthring, a grate, or an ember heart), goes out at zero,
// and is fed one fuel item at a time by stokeFire, which the F key and the
// autopilot both call. Fuel values come from the ITEMS table itself.
import { ITEMS } from '../data/items.js';
import { countItem, removeItem } from '../systems/inventory.js';
import { hasStructure } from '../systems/building.js';
import { hasUpgrade } from '../systems/upgradeLogic.js';
import { NUMBERS } from '../data/numbers.js';

export function hearthPos(state) { return state.world.hearth; }
export function distToHearth(state) {
  const h = hearthPos(state);
  return Math.hypot(state.player.x - h.x, state.player.y - h.y);
}
export function fireRadius(state) {
  let r = NUMBERS.fireOutWarmthRadius * (0.4 + (state.fire.level / 100) * 0.9);
  if (hasStructure(state, 'hearthring')) r *= 1.5;
  if (hasStructure(state, 'lanternpost')) r *= 1.15;
  return r;
}

// Only true fuels burn: the torch (and every other tool/gear item) is
// never consumed by stoking, whatever its table fuelValue says.
const FUEL_ORDER = ['pinecone', 'branch', 'firewood', 'charcoal'];
export function isFuel(id) {
  const def = ITEMS[id];
  return !!def && def.kind === 'fuel' && !!def.fuelValue;
}

// F14: the fuel stokeFire would consume next (first held entry in
// FUEL_ORDER), or null when the pack holds no fuel at all.
export function nextFuelId(state) {
  for (const id of FUEL_ORDER) if (isFuel(id) && countItem(state, id) > 0) return id;
  return null;
}

export function stokeFire(state, preferred) {
  if (distToHearth(state) > NUMBERS.interactRange + 40) return false;
  const order = preferred ? [preferred, ...FUEL_ORDER] : FUEL_ORDER;
  for (const id of order) {
    const def = ITEMS[id];
    if (!def || !isFuel(id) || countItem(state, id) <= 0) continue;
    // M7: never waste fuel silently. When the hearth is nearly full and
    // most of this piece would overflow, the first press only warns
    // (gauge flash + event); a second press within 2s confirms the stoke.
    const room = NUMBERS.fireMax - state.fire.level;
    const nowS = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    if (state.fire.lit && state.fire.level > 90 && def.fuelValue > room * 1.5) {
      if (!state.stokeWarn || nowS - state.stokeWarn.at > 2 || state.stokeWarn.item !== id) {
        state.stokeWarn = { at: nowS, item: id };
        state.fireGaugeFlash = nowS;
        state.events?.emit('stokeWarn', { item: id, room: Math.round(room) });
        return 'warned';
      }
    }
    state.stokeWarn = null;
    const before = state.fire.level;
    removeItem(state, id, 1);
    state.fire.level = Math.min(NUMBERS.fireMax, state.fire.level + def.fuelValue);
    state.fire.lit = true;
    const gained = Math.round(state.fire.level - before);
    state.stats.stoked = (state.stats.stoked || 0) + 1;
    state.events?.emit('stoke', { item: id, gained });
    return true;
  }
  return false;
}

export function updateFire(state, dt) {
  if (!state.fire.lit) return;
  // Game-minutes elapsed this step × the per-minute burn rate.
  let burn = NUMBERS.fireBurnPerMinute * dt * NUMBERS.minutesPerSecond;
  if (hasStructure(state, 'hearthring')) burn *= 0.85;
  if (hasUpgrade(state, 'hearthgrate')) burn *= 0.7;
  if (hasUpgrade(state, 'emberheart')) burn *= 0.7;
  state.fire.level -= burn;
  if (state.fire.level <= 0) {
    state.fire.level = 0;
    state.fire.lit = false;
    state.events?.emit('fireOut', {});
  }
}
