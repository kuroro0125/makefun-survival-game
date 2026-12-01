// discovery.js — EMBERFALL's recipe discovery: eight recipes start hidden
// from the craft panel; the moment the keeper first holds every ingredient
// one needs, it is discovered — toast, journal line, and the row appears.
// Every other recipe is visible from the start, so discovery never blocks
// the basic craft chain (cord, axe, torch, planks all stay open).
import { RECIPES } from '../data/recipes.js';
import { countItem } from '../systems/inventory.js';

export const HIDDEN_RECIPES = new Set(['salve', 'furcloak', 'snowshoes', 'charcoal', 'bonespear', 'berrysoup', 'frostcapstew', 'smokedjerky']);

export function isDiscovered(state, recipeId) {
  if (!HIDDEN_RECIPES.has(recipeId)) return true;
  return (state.discoveredRecipes || []).includes(recipeId);
}

export function visibleRecipes(state) {
  return RECIPES.filter((r) => isDiscovered(state, r.id));
}

export function checkDiscovery(state) {
  if (!Array.isArray(state.discoveredRecipes)) state.discoveredRecipes = [];
  const newly = [];
  for (const recipe of RECIPES) {
    if (!HIDDEN_RECIPES.has(recipe.id) || state.discoveredRecipes.includes(recipe.id)) continue;
    const holdsAll = Object.entries(recipe.needs).every(([id, n]) => countItem(state, id) >= n);
    if (holdsAll) {
      state.discoveredRecipes.push(recipe.id);
      state.stats.discovered = (state.stats.discovered || 0) + 1;
      newly.push(recipe);
      state.events?.emit('discovery', { recipeId: recipe.id, name: recipe.name });
    }
  }
  return newly;
}
