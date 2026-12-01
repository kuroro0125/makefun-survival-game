// threatSystem.js — EMBERFALL's teeth: wolves slip in at night (more, and
// bolder, as the days mount and when the wolf moon or a migration is up),
// a bear may wake in the deep woods by day; they stalk, chase, and bite on
// a cooldown, fear a lit hearth, slow at fence lines, and would rather
// chase a deer than a keeper when one is closer. Kills drop their table.
import { THREATS } from '../data/threats.js';
import { NUMBERS } from '../data/numbers.js';
import { addItem } from '../systems/inventory.js';
import { ITEMS } from '../data/items.js';
import { hasUpgrade } from '../systems/upgradeLogic.js';
import { isNight } from './timeSystem.js';
import { distToHearth } from './fireSystem.js';
import { biomeAtPixel } from '../world/worldMap.js';
import { applyEffect } from './needsSystem.js';

export function spawnThreat(state, kind, x, y) {
  const def = THREATS[kind];
  if (!def) return null;
  const th = { kind, x, y, hp: def.hp, maxHp: def.hp, mode: 'stalk', biteT: 0, wanderA: state.rng.range(0, Math.PI * 2) };
  state.threats.push(th);
  state.events?.emit('wolfSpawn', { name: def.name, kind });
  if (kind === 'wolf' || kind === 'alphawolf') state.events?.emit('howl', { name: def.name, kind });
  return th;
}

function spawnPos(state) {
  const a = state.rng.range(0, Math.PI * 2);
  const d = state.rng.range(430, 580);
  return {
    x: Math.max(30, Math.min(state.world.w * NUMBERS.tile - 30, state.player.x + Math.cos(a) * d)),
    y: Math.max(30, Math.min(state.world.h * NUMBERS.tile - 30, state.player.y + Math.sin(a) * d)),
  };
}

export function damageThreat(state, th, dmg) {
  th.hp -= dmg;
  th.mode = 'chase';
  const dx = th.x - state.player.x, dy = th.y - state.player.y;
  const d = Math.hypot(dx, dy) || 1;
  th.x += (dx / d) * 14; th.y += (dy / d) * 14;
  if (th.hp > 0) { state.events?.emit('hit', { kind: th.kind }); return true; }
  state.threats.splice(state.threats.indexOf(th), 1);
  const def = THREATS[th.kind] || { drops: {} };
  const mult = hasUpgrade(state, 'trapper') ? 2 : 1;
  const drops = {};
  for (const [itemId, [lo, hi]] of Object.entries(def.drops)) {
    const n = state.rng.int(lo, hi) * mult;
    if (n > 0) { addItem(state, itemId, n); drops[itemId] = n; }
  }
  // Kill drops announce themselves with floating "+N item" text.
  if (!Array.isArray(state.floaters)) state.floaters = [];
  let fi = 0;
  for (const [itemId, n] of Object.entries(drops)) {
    state.floaters.push({ x: th.x, y: th.y - 16 - fi * 16, text: `+${n} ${ITEMS[itemId]?.name || itemId}`, t: performance.now() / 1000 });
    fi++;
  }
  state.stats.kills = (state.stats.kills || 0) + 1;
  state.events?.emit('wolfDie', { name: def.name || th.kind, kind: th.kind, drops });
  return true;
}

// F6: fences STACK — each fence line within the radius multiplies the
// wolf's speed by fenceSlow, floored at fenceSlowCap (two fences = 0.25).
export function fenceSlowFactor(state, x, y) {
  let f = 1;
  for (const s of state.structures || []) {
    if (s.kind === 'fenceline' && Math.hypot(s.x - x, s.y - y) < NUMBERS.threats.fenceRadius) f *= NUMBERS.threats.fenceSlow;
  }
  return Math.max(NUMBERS.threats.fenceSlowCap, f);
}

export function updateThreats(state, dt) {
  if (state.dead || state.won) return;
  state.threatTimer = (state.threatTimer ?? 20) - dt;
  const night = isNight(state);
  if (state.threatTimer <= 0) {
    state.threatTimer = NUMBERS.wolfSpawnIntervalNight;
    if (night) {
      const cap = 1 + Math.floor(state.day * NUMBERS.wolfMaxByDay) + (state.wolfMoon ? 2 : 0) + (state.wolfPressure ? 1 : 0) + (state.wolfMigration ? 2 : 0);
      const wolves = state.threats.filter((t) => t.kind === 'wolf' || t.kind === 'alphawolf').length;
      const chance = NUMBERS.wolfBaseChance + (state.wolfPressure ? 0.2 : 0) + (state.longNight ? 0.15 : 0);
      if (wolves < cap && state.rng.chance(chance)) {
        const kind = (state.day >= 8 && state.rng.chance(0.18)) ? 'alphawolf' : 'wolf';
        const pos = spawnPos(state);
        spawnThreat(state, kind, pos.x, pos.y);
      }
    } else if (biomeAtPixel(state, state.player.x, state.player.y) === 'deepwoods' && !state.threats.some((t) => t.kind === 'bear') && state.rng.chance(NUMBERS.bearChanceDay)) {
      const pos = spawnPos(state);
      spawnThreat(state, 'bear', pos.x, pos.y);
    }
  }
  const fenceSlow = (x, y) => fenceSlowFactor(state, x, y);
  for (const th of [...state.threats]) {
    const def = THREATS[th.kind] || { speed: 1, dmg: 6 };
    // Pick a target: the closest deer, or the keeper.
    let tx = state.player.x, ty = state.player.y, targetIsPlayer = true, bestD = Math.hypot(tx - th.x, ty - th.y);
    for (const a of state.wildlife || []) {
      if (a.kind !== 'deer') continue;
      const d = Math.hypot(a.x - th.x, a.y - th.y);
      if (d < bestD - 40) { tx = a.x; ty = a.y; bestD = d; targetIsPlayer = false; }
    }
    const d = Math.hypot(tx - th.x, ty - th.y);
    th.mode = d < 240 ? 'chase' : 'stalk';
    th.biteT = Math.max(0, (th.biteT || 0) - dt);
    // A lit hearth is a wall to ordinary wolves.
    const hearthFear = th.kind === 'wolf' && state.fire.lit && Math.hypot(th.x - state.world.hearth.x, th.y - state.world.hearth.y) < NUMBERS.threats.hearthFearRadius;
    if (d > 30) {
      const speed = NUMBERS.threats.wolfSpeed * (def.speed || 1) * (th.mode === 'chase' ? 1 : NUMBERS.threats.stalkFactor) * fenceSlow(th.x, th.y);
      if (!hearthFear || !targetIsPlayer) {
        th.x += ((tx - th.x) / (d || 1)) * speed * dt;
        th.y += ((ty - th.y) / (d || 1)) * speed * dt;
      }
    } else if (targetIsPlayer && th.biteT <= 0) {
      th.biteT = NUMBERS.threatBiteCooldown;
      state.player.hp -= def.dmg;
      state.player.lastHurtT = performance.now() / 1000;
      state.lastHurtBy = th.kind === 'bear' ? 'bear' : 'wolf';
      if (th.kind === 'bear' && state.rng.chance(0.4)) applyEffect(state, 'sprained', 300);
      state.events?.emit('hurt', { kind: th.kind, dmg: def.dmg });
    } else if (!targetIsPlayer && th.biteT <= 0) {
      th.biteT = NUMBERS.threatBiteCooldown;
      const deer = (state.wildlife || []).find((a) => a.kind === 'deer' && Math.hypot(a.x - th.x, a.y - th.y) < 40);
      if (deer) { deer.hp -= def.dmg; deer.fleeT = 3; if (deer.hp <= 0) state.wildlife.splice(state.wildlife.indexOf(deer), 1); }
    }
  }
}
