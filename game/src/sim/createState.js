// createState.js — EMBERFALL's run assembly: one fresh state object with
// the seeded rng, the event bus the systems expect, the generated valley,
// the keeper at the cabin door, a lit hearth, today's weather and
// objective, starting stores (plus any keepsake carried over), and the
// ambient wildlife. Also the snapshot pair Continue saves and restores.
import { createRng } from '../engine/rng.js';
import { createEvents } from '../engine/events.js';
import { generateWorld } from '../world/worldMap.js';
import { applyWeatherForDay } from './weatherSystem.js';
import { applyScriptedEvent } from './dayEvents.js';
import { startDayObjectives } from '../systems/objectives.js';
import { addItem } from '../systems/inventory.js';
import { getKeepsake } from '../save/saveGame.js';
import { spawnWildlife } from '../extras/wildlife.js';
import { NUMBERS } from '../data/numbers.js';

export function createState(seed = 7, mode = 'story') {
  const rng = createRng(seed);
  const world = generateWorld(rng);
  const state = {
    seed, mode, freeMode: mode === 'free', challenge: false,
    day: 1, minute: NUMBERS.startMinute, minuteFloat: NUMBERS.startMinute,
    timeScale: 1, tempMod: 0,
    rng, events: createEvents(),
    world, nodes: world.nodes,
    player: {
      x: world.cabin.x + 26, y: world.cabin.y + 84,
      hp: 100, hunger: 82, warmth: 88, stamina: 100, hydration: 90,
      facing: 'down', moving: false, action: null, actionT: 0, lastHurtT: -9, effects: [],
    },
    fire: { level: NUMBERS.fireStart, lit: true },
    weather: { kind: 'clearcold', temp: -12, wind: 0.2 },
    weatherPlan: [],
    inventory: {}, structures: [], threats: [], wildlife: [],
    stats: {
      gathered: {}, crafted: 0, built: 0, stoked: 0, kills: 0, steps: 0, nights: 0,
      minWarmth: 100, minHunger: 100, cooked: 0, discovered: 0, photos: 0,
      biomesVisited: {}, nodesVisited: {},
    },
    journal: [], toasts: [], objectives: null,
    upgradesOwned: [], discoveredRecipes: [],
    gather: null, attackCooldown: 0, threatTimer: 25, frostTimer: 0,
    dead: false, won: false, cause: null, lastHurtBy: null,
    ending: null, endingOptions: [], recorded: false,
    guideDismissed: false, heatMap: false, photos: [],
    wolfPressure: false, wolfMoon: false, longNight: false, wolfMigration: false, auroraTonight: false,
    dayEventId: null, lastRandomEvent: null,
  };
  state.events.state = state;
  addItem(state, 'firewood', 2);
  addItem(state, 'branch', 3);
  addItem(state, 'winterberry', 2);
  const keepsake = getKeepsake();
  if (keepsake) { addItem(state, keepsake, 1); state.keepsakeApplied = keepsake; }
  applyScriptedEvent(state);
  applyWeatherForDay(state);
  startDayObjectives(state);
  spawnWildlife(state);
  return state;
}

export function serializeState(state) {
  return JSON.stringify({
    seed: state.seed, mode: state.mode, day: state.day, minute: state.minute,
    rngState: state.rng.state, inventory: state.inventory,
    player: { ...state.player, effects: state.player.effects },
    fire: state.fire, structures: state.structures, stats: state.stats,
    journal: state.journal.slice(-40), upgradesOwned: state.upgradesOwned,
    discoveredRecipes: state.discoveredRecipes, weatherPlan: state.weatherPlan,
  });
}

export function restoreState(json) {
  const data = JSON.parse(json);
  const state = createState(data.seed, data.mode);
  state.day = data.day; state.minute = data.minute; state.minuteFloat = data.minute;
  state.rng.state = data.rngState;
  state.inventory = data.inventory || {};
  Object.assign(state.player, data.player || {});
  state.fire = data.fire || state.fire;
  state.structures = data.structures || [];
  state.stats = { ...state.stats, ...(data.stats || {}) };
  state.journal = data.journal || [];
  state.upgradesOwned = data.upgradesOwned || [];
  state.discoveredRecipes = data.discoveredRecipes || [];
  state.weatherPlan = data.weatherPlan || [];
  applyWeatherForDay(state);
  startDayObjectives(state);
  return state;
}
