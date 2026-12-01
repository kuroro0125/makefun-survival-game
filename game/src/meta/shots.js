// shots.js — drives the REAL game into screenshot-worthy states for the
// four catalogue shots: it starts genuine runs through the supplied api
// and then sets plain state fields (day, minute, inventory, structures,
// threats, fire) to compose each scene. It never draws anything fake and
// never bypasses the game's own startRun or mode switching.

import { addItem } from '../systems/inventory.js';

export const SHOT_SCENES = ['start', 'play', 'night', 'end'];

function give(state, items) {
  for (const [id, n] of Object.entries(items)) {
    try { addItem(state, id, n); } catch { state.inventory[id] = (state.inventory[id] || 0) + n; }
  }
}
function cabinAnchor(state) {
  const W = state.world?.w || 64, H = state.world?.h || 48;
  return { x: W * 20, y: H * 20 };
}
function place(state, kind, dx, dy) {
  const a = cabinAnchor(state);
  if (!Array.isArray(state.structures)) state.structures = [];
  if (!state.structures.some((s) => s.kind === kind)) state.structures.push({ kind, x: a.x + dx, y: a.y + dy });
}

export function applyShot(state, api, name) {
  if (!state || !api) return false;
  if (name === 'start') {
    api.setMode('title');
    if (state.fire) { state.fire.level = 85; state.fire.lit = true; }
    state.minute = 900; state.minuteFloat = 900; // bright late afternoon: the keeper and hearth read beside the panel
    if (state.weather) { state.weather.kind = 'clearcold'; state.weather.temp = -9; }
    return true;
  }
  if (name === 'play') {
    api.startRun('play');
    state.day = 3; state.minute = 600; state.minuteFloat = 600;
    if (state.weather) { state.weather.kind = 'snowfall'; state.weather.temp = -11; state.weather.wind = 0.35; }
    give(state, { firewood: 6, winterberry: 4, stone: 3, branch: 2, bitterherb: 2, charcoal: 1 });
    place(state, 'leanto', -110, 60); place(state, 'workbench', 120, 70); place(state, 'lanternpost', 90, -30);
    if (state.fire) { state.fire.level = 80; state.fire.lit = true; }
    const pine = (state.nodes || []).find((n) => n.kind === 'pinetree');
    if (pine && state.player) { state.player.x = pine.x + 34; state.player.y = pine.y + 6; state.player.facing = 'left'; }
    if (state.player) { state.player.action = 'gather'; state.player.actionT = 0.22; state.player.moving = false; }
    // Mid-gather: the targeted node carries its highlight and progress ring.
    if (pine) { state.gather = { node: pine, t: 1.1, need: 3 }; state.shotHoldGather = true; }
    state.objectives = { ...(state.objectives || {}), text: state.objectives?.text || 'Gather 8 firewood before dark', done: false };
    return true;
  }
  if (name === 'night') {
    api.startRun('play');
    state.day = 9; state.minute = 1380; state.minuteFloat = 1380;
    // An AURORA night: aurora-calm weather plus the promised aurora flag.
    if (state.weather) { state.weather.kind = 'auroracalm'; state.weather.temp = -14; state.weather.wind = 0.15; }
    state.auroraTonight = true;
    if (state.fire) { state.fire.level = 45; state.fire.lit = true; }
    give(state, { bonespear: 1, firewood: 3, cookedmeat: 2, torch: 1, stone: 2 });
    const a = cabinAnchor(state);
    place(state, 'lanternpost', -80, 40); place(state, 'snowwall', 60, 90);
    if (state.player) { state.player.x = a.x + 52; state.player.y = a.y + 52; state.player.facing = 'right'; state.player.warmth = 58; state.player.hp = 76; }
    if (!Array.isArray(state.threats)) state.threats = [];
    state.threats.push(
      // M16 restage: the near wolf stands a few steps inside the
      // firelight's edge (hearth is at cabin +70/+46, pool ≈121px at
      // this fire level) so its fire-facing rim light reads on camera.
      { kind: 'wolf', x: a.x + 178, y: a.y + 36, hp: 30, maxHp: 30, mode: 'stalk' },
      { kind: 'wolf', x: a.x + 245, y: a.y + 92, hp: 30, maxHp: 30, mode: 'chase' },
    );
    return true;
  }
  if (name === 'end') {
    api.startRun('play');
    state.day = 11; state.minute = 1410; state.minuteFloat = 1410;
    state.dead = true;
    if (state.player) { state.player.hp = 0; state.player.warmth = 0; state.player.hunger = 12; }
    if (state.fire) { state.fire.level = 0; state.fire.lit = false; }
    state.cause = 'cold';
    state.stats = {
      ...(state.stats || {}),
      gathered: { firewood: 46, winterberry: 18, stone: 21, branch: 12 },
      crafted: 9, built: 5, kills: 3, steps: 8123, minWarmth: 0, minHunger: 9, nights: 10,
      biomesVisited: { pineforest: true, clearing: true, frozenlake: true }, nodesVisited: { pinetree: true, berrybush: true },
    };
    if (!Array.isArray(state.journal)) state.journal = [];
    // F10: journal entries on THREE distinct final days (9, 10, 11) so
    // the autopsy strip shows its full final-three-days timeline.
    if (!state.journal.length) state.journal.push(
      { day: 9, text: 'Day 9 closed — the aurora came; the wolves kept their distance.' },
      { day: 10, text: 'Day 10 closed — coldest moment 14°, lowest belly 22%.' },
      { day: 11, text: 'The wind took the last ember before dawn.' },
      { day: 11, text: 'If anyone finds this: the woodpile is by the lean-to.' },
    );
    api.setMode('dead');
    return true;
  }
  return false;
}
