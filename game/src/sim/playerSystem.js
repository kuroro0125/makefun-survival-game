// playerSystem.js — EMBERFALL's keeper in motion: WASD/stick movement with
// deep-snow and status-effect slowing, sprinting on stamina, the Q attack
// (bare hands, axe or spear), and using pack items — eating, drinking in
// the calories, and salve for wounds.
import { NUMBERS } from '../data/numbers.js';
import { ITEMS } from '../data/items.js';
import { countItem, removeItem, addItem } from '../systems/inventory.js';
import { biomeAtPixel } from '../world/worldMap.js';
import { effectSpeedFactor, applyEffect } from './needsSystem.js';
import { damageThreat } from './threatSystem.js';
import { hasUpgrade } from '../systems/upgradeLogic.js';

const DEEP_BIOMES = new Set(['deepwoods', 'frozenlake']);

export function updatePlayer(state, dt, input) {
  const p = state.player;
  if (state.dead || state.won) { p.moving = false; return; }
  if (p.actionT != null && p.actionT > 0) { p.actionT -= dt; if (p.actionT <= 0) p.action = null; }
  state.attackCooldown = Math.max(0, (state.attackCooldown || 0) - dt);
  const v = input ? input.moveVector() : { x: 0, y: 0 };
  const moving = Math.hypot(v.x, v.y) > 0.12;
  p.moving = moving && !state.gather;
  if (p.moving) {
    if (Math.abs(v.x) > Math.abs(v.y)) p.facing = v.x < 0 ? 'left' : 'right';
    else p.facing = v.y < 0 ? 'up' : 'down';
    let speed = NUMBERS.playerSpeed * effectSpeedFactor(state);
    const biome = biomeAtPixel(state, p.x, p.y);
    const inDeep = DEEP_BIOMES.has(biome) || (state.weather?.kind === 'blizzard');
    const hasShoes = countItem(state, 'snowshoes') > 0;
    if (inDeep && !hasShoes) speed *= NUMBERS.deepSnowFactor;
    const sprinting = input?.keys?.has('ShiftLeft') && p.stamina > 5;
    if (sprinting) { speed *= NUMBERS.sprintFactor; p.stamina = Math.max(0, p.stamina - NUMBERS.staminaSprintDrain * dt); }
    const dx = v.x * speed * dt, dy = v.y * speed * dt;
    p.x = Math.max(20, Math.min(state.world.w * NUMBERS.tile - 20, p.x + dx));
    p.y = Math.max(20, Math.min(state.world.h * NUMBERS.tile - 20, p.y + dy));
    state.stats.steps = (state.stats.steps || 0) + Math.hypot(dx, dy) / 24;
    if (!state.stats.biomesVisited) state.stats.biomesVisited = {};
    state.stats.biomesVisited[biome] = true;
  }
}

export function playerAttack(state) {
  if (state.dead || state.won || (state.attackCooldown || 0) > 0) return false;
  const p = state.player;
  state.attackCooldown = NUMBERS.attackCooldown;
  p.action = 'attack'; p.actionT = 0.3;
  p.stamina = Math.max(0, p.stamina - NUMBERS.staminaAttackCost); // F13: swinging costs effort
  let dmg = NUMBERS.bareHandDamage;
  if (countItem(state, 'bonespear') > 0) dmg = NUMBERS.spearDamage;
  else if (countItem(state, 'stoneaxe') > 0) dmg = NUMBERS.axeDamage;
  const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.facing] || [0, 1];
  let best = null, bestD = NUMBERS.attackRange;
  for (const th of state.threats || []) {
    const dx = th.x - p.x, dy = th.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > bestD) continue;
    if (d > 26 && (dx * dir[0] + dy * dir[1]) / (d || 1) < 0.25) continue;
    best = th; bestD = d;
  }
  // Wildlife can be hunted too: a deer drops meat and pelt like a carcass find.
  if (!best && Array.isArray(state.wildlife)) {
    for (const a of state.wildlife) {
      if (a.kind !== 'deer') continue;
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      if (d < bestD) { best = a; bestD = d; best.__wild = true; }
    }
  }
  if (!best) { state.events?.emit('whiff', {}); return false; }
  if (best.__wild) {
    best.hp -= dmg;
    state.events?.emit('hit', { kind: 'deer' });
    best.fleeT = 3;
    if (best.hp <= 0) {
      state.wildlife.splice(state.wildlife.indexOf(best), 1);
      addItem(state, 'wolfmeat', 2); addItem(state, 'hidepelt', 1);
      state.stats.kills = (state.stats.kills || 0) + 1;
      state.events?.emit('wolfDie', { name: 'Deer' });
    }
    return true;
  }
  return damageThreat(state, best, dmg);
}

export function useItem(state, itemId) {
  const def = ITEMS[itemId];
  if (!def || countItem(state, itemId) <= 0) return false;
  const p = state.player;
  if (def.kind !== 'food') return false;
  removeItem(state, itemId, 1);
  const hunger = def.hunger || 0;
  let hp = def.hp || 0;
  if (hp > 0 && (itemId === 'salve' || itemId === 'herbtea') && hasUpgrade(state, 'herbalist')) hp = Math.round(hp * 1.5);
  p.hunger = Math.min(100, p.hunger + hunger);
  if (def.warmth) p.warmth = Math.min(100, p.warmth + def.warmth);
  if (hp) p.hp = Math.max(1, Math.min(100, p.hp + hp));
  if (['berrysoup', 'frostcapstew', 'herbtea', 'cookedfish', 'cookedmeat'].includes(itemId)) p.hydration = Math.min(100, (p.hydration ?? 100) + 30);
  if (itemId === 'winterberry' || itemId === 'frostfish') p.hydration = Math.min(100, (p.hydration ?? 100) + 10);
  if (itemId === 'wolfmeat' && state.rng.chance(0.3)) { applyEffect(state, 'feverish', 180); state.events?.emit('effect', { id: 'feverish' }); }
  p.action = 'eat'; p.actionT = 0.35;
  state.events?.emit('eat', { item: itemId });
  return true;
}

export function drinkSnow(state) {
  const p = state.player;
  p.hydration = Math.min(100, (p.hydration ?? 100) + 22);
  p.warmth = Math.max(0, p.warmth - NUMBERS.snowDrinkWarmthCost);
  state.events?.emit('eat', { item: 'winterberry' });
  return true;
}
