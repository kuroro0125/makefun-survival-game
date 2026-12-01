// needsSystem.js — EMBERFALL's body: warmth against the weather (eased by
// firelight, shelter, a fur cloak and warm lining), hunger and hydration
// draining, stamina for work and sprinting, health that fails when any
// need bottoms out — plus the status effects (frostbitten, feverish,
// sprained) that cold, bad food and bear claws leave behind.
import { NUMBERS } from '../data/numbers.js';
import { currentWeatherDef } from './weatherSystem.js';
import { distToHearth, fireRadius } from './fireSystem.js';
import { biomeAtPixel } from '../world/worldMap.js';
import { BIOMES } from '../data/biomes.js';
import { countItem } from '../systems/inventory.js';
import { hasUpgrade } from '../systems/upgradeLogic.js';

export function applyEffect(state, id, minutes) {
  const p = state.player;
  if (!Array.isArray(p.effects)) p.effects = [];
  const existing = p.effects.find((e) => e.id === id);
  if (existing) existing.until = Math.max(existing.until, state.day * 1440 + state.minute + minutes);
  else p.effects.push({ id, until: state.day * 1440 + state.minute + minutes });
}

export function hasEffect(state, id) {
  const now = state.day * 1440 + state.minute;
  return (state.player.effects || []).some((e) => e.id === id && e.until > now);
}

export function effectSpeedFactor(state) {
  let f = 1;
  if (hasEffect(state, 'frostbitten')) f *= 0.8;
  if (hasEffect(state, 'sprained')) f *= 0.7;
  if (hasEffect(state, 'feverish')) f *= 0.9;
  return f;
}

export function ambientTemp(state) {
  const biome = BIOMES[biomeAtPixel(state, state.player.x, state.player.y)] || {};
  return (state.weather?.temp ?? -8) + (biome.tempMod || 0);
}

export function updateNeeds(state, dt) {
  const p = state.player;
  if (state.dead || state.won) return;
  const now = state.day * 1440 + state.minute;
  p.effects = (p.effects || []).filter((e) => e.until > now);
  const wdef = currentWeatherDef(state);
  const temp = ambientTemp(state);
  const nearFire = state.fire.lit && distToHearth(state) < fireRadius(state);
  // Warmth.
  if (nearFire) {
    p.warmth += NUMBERS.warmthNearFirePerSecond * dt;
  } else {
    let drain = NUMBERS.warmthDrainBase + NUMBERS.warmthPerDegree * Math.max(0, -10 - temp);
    drain *= 1 + (state.weather?.wind ?? 0.3) * NUMBERS.windWarmthFactor;
    const sheltered = (state.structures || []).some((s) => (s.kind === 'leanto' || s.kind === 'snowwall') && Math.hypot(s.x - p.x, s.y - p.y) < 90);
    if (sheltered) drain *= NUMBERS.shelterWarmthFactor;
    if (countItem(state, 'furcloak') > 0) drain *= NUMBERS.cloakWarmthFactor;
    if (hasUpgrade(state, 'warmlining')) drain *= NUMBERS.liningWarmthFactor;
    if (hasEffect(state, 'feverish')) drain *= 0.9;
    p.warmth -= drain * dt;
  }
  p.warmth = Math.max(0, Math.min(100, p.warmth));
  // Frostbite gathers while warmth is critical.
  if (p.warmth < 15) {
    state.frostTimer = (state.frostTimer || 0) + dt;
    if (state.frostTimer > 20 && !hasEffect(state, 'frostbitten')) { applyEffect(state, 'frostbitten', 240); state.events?.emit('effect', { id: 'frostbitten' }); }
  } else state.frostTimer = 0;
  // Hunger & hydration.
  p.hunger = Math.max(0, p.hunger - NUMBERS.hungerPerSecond * (wdef.hungerMod || 1) * dt * (p.moving ? 1.5 : 1));
  p.hydration = Math.max(0, Math.min(100, (p.hydration ?? 100) - NUMBERS.hydrationPerSecond * dt * (p.moving ? 1.4 : 1)));
  // Stamina (F13: work must visibly cost — gathering drains per second of
  // work, walking drains slightly, standing or fireside rest restores).
  if (state.gather) p.stamina = Math.max(0, p.stamina - NUMBERS.staminaDrainGather * dt);
  else if (p.moving) p.stamina = Math.max(0, p.stamina - NUMBERS.staminaDrainMove * dt);
  else p.stamina = Math.min(100, p.stamina + (nearFire ? NUMBERS.staminaRegenRest : NUMBERS.staminaRegenIdle) * dt);
  if (hasEffect(state, 'feverish')) p.stamina = Math.max(0, p.stamina - NUMBERS.feverStaminaDrain * dt);
  // Health follows the needs.
  let hpDelta = 0;
  if (p.warmth <= 0) { hpDelta -= NUMBERS.hpDrainWhenFreezing; state.lastHurtBy = 'cold'; }
  if (p.hunger <= 0) { hpDelta -= NUMBERS.hpDrainWhenStarving; if (state.lastHurtBy !== 'cold') state.lastHurtBy = 'starvation'; }
  if (p.hydration <= 0) { hpDelta -= NUMBERS.dehydrationHpDrain; if (!state.lastHurtBy) state.lastHurtBy = 'starvation'; }
  if (hpDelta === 0 && p.warmth > 40 && p.hunger > 25) hpDelta += NUMBERS.hpRegenPerSecond;
  if (hpDelta < 0) { p.hp += hpDelta * dt; p.lastHurtT = performance.now() / 1000; }
  else p.hp = Math.min(100, p.hp + hpDelta * dt);
  // Records for the journal and the autopsy.
  state.stats.minWarmth = Math.min(state.stats.minWarmth ?? 100, p.warmth);
  state.stats.minHunger = Math.min(state.stats.minHunger ?? 100, p.hunger);
}
