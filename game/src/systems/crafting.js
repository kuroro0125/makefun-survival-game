// crafting.js — Turns RECIPES data into made things: it checks that the
// keeper holds every needed item and, for station recipes, stands within
// 160px of a matching structure, then swaps needs for gives in the
// inventory and records the make in state.stats. It never renders a
// crafting menu, never runs the recipe's timer, and never invents recipes
// of its own — timing and presentation belong to the caller.
import { RECIPES } from '../data/recipes.js';
import { NUMBERS } from '../data/numbers.js';
import { addItem, removeItem, countItem } from './inventory.js';

const STATION_KINDS = {
  hearth: ['hearth', 'hearthring'],
  workbench: ['workbench'],
};

export function recipeById(recipeId) {
  return RECIPES.find((r) => r.id === recipeId) || null;
}

export function stationInRange(state, station) {
  if (!station) return true;
  const kinds = STATION_KINDS[station] || [station];
  if (!state.structures || !state.player) return false;
  for (const s of state.structures) {
    if (!kinds.includes(s.kind)) continue;
    const dx = s.x - state.player.x;
    const dy = s.y - state.player.y;
    if (Math.sqrt(dx * dx + dy * dy) <= NUMBERS.stationRange) return true;
  }
  return false;
}

export function canCraft(state, recipe) {
  if (!recipe) return false;
  for (const id of Object.keys(recipe.needs)) {
    if (countItem(state, id) < recipe.needs[id]) return false;
  }
  return stationInRange(state, recipe.station);
}

export function craft(state, recipeId, events) {
  const recipe = recipeById(recipeId);
  if (!recipe || !canCraft(state, recipe)) return false;
  for (const id of Object.keys(recipe.needs)) removeItem(state, id, recipe.needs[id]);
  for (const id of Object.keys(recipe.gives)) addItem(state, id, recipe.gives[id]);
  if (!state.stats) state.stats = {};
  state.stats.crafted = (state.stats.crafted || 0) + 1;
  if (events) events.emit('craft', { recipeId: recipe.id, recipe });
  return true;
}
