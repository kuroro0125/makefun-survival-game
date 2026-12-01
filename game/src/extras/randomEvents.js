// randomEvents.js — EMBERFALL's twelve valley surprises: a data table of
// dawn events (storm surge, bumper harvest, driftwood ashore, wolf
// migration, aurora night and friends), each with an apply function the
// dawn roll fires through dayEvents, announced by toast and journal alike.
import { NUMBERS } from '../data/numbers.js';
import { addItem } from '../systems/inventory.js';

export const RANDOM_EVENTS = [
  { id: 'stormsurge', name: 'Storm Surge', text: 'The night storm stripped the pines bare — branches everywhere.', apply(state) { addItem(state, 'branch', 4); } },
  { id: 'coldsnap', name: 'Cold Snap', text: 'The temperature falls off a cliff today.', apply(state) { state.tempMod = (state.tempMod || 0) - 6; if (state.weather) state.weather.temp -= 6; } },
  { id: 'bumperharvest', name: 'Bumper Harvest', text: 'The berry canes bow under a second flush of fruit.', apply(state) { addItem(state, 'winterberry', 5); } },
  { id: 'driftwood', name: 'Driftwood Ashore', text: 'The lake threw clean driftwood onto the ice in the night.', apply(state) { addItem(state, 'firewood', 3); } },
  { id: 'wolfmigration', name: 'Wolf Migration', text: 'A whole pack is moving through the valley. Tonight will be loud.', apply(state) { state.wolfMigration = true; } },
  { id: 'auroranight', name: 'Clear Aurora Night', text: 'The sky promises green fire tonight — and a gentler cold.', apply(state) { state.tempMod = (state.tempMod || 0) + 3; if (state.weather) state.weather.temp += 3; state.auroraTonight = true; } },
  { id: 'thawday', name: 'Sudden Thaw', text: 'Dripping eaves, soft snow, an almost-kind day.', apply(state) { state.tempMod = (state.tempMod || 0) + 5; if (state.weather) state.weather.temp += 5; } },
  { id: 'fallenpine', name: 'A Pine Falls', text: 'A dead pine came down near the clearing in the night.', apply(state) { addItem(state, 'firewood', 2); addItem(state, 'pinecone', 2); } },
  { id: 'crowgift', name: 'The Crow\u2019s Gift', text: 'A crow left something shiny by the door. It is flint. It counts.', apply(state) { addItem(state, 'flint', 1); } },
  { id: 'deepfreeze', name: 'Deep Freeze', text: 'The cold deepens; the fire will want feeding early and often.', apply(state) { state.tempMod = (state.tempMod || 0) - 4; if (state.weather) state.weather.temp -= 4; } },
  { id: 'goodforage', name: 'Good Forage', text: 'Herbs push up through the snow on the sunny slope.', apply(state) { addItem(state, 'bitterherb', 3); addItem(state, 'frostcap', 2); } },
  { id: 'quietday', name: 'A Quiet Day', text: 'Nothing stirs. The valley, for once, rests — and so may you.', apply(state) { state.player.stamina = Math.min(100, state.player.stamina + 25); } },
];

export function applyRandomEvent(state, eventId) {
  const ev = RANDOM_EVENTS.find((e) => e.id === eventId);
  if (!ev) return null;
  ev.apply(state);
  state.lastRandomEvent = ev.id;
  state.events?.emit('randomEvent', { id: ev.id, name: ev.name, text: ev.text });
  return ev;
}

export function rollRandomEvent(state) {
  state.auroraTonight = false;
  if (!state.rng.chance(NUMBERS.randomEventChance)) return null;
  const ev = state.rng.pick(RANDOM_EVENTS);
  return applyRandomEvent(state, ev.id);
}
