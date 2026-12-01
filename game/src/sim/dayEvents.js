// dayEvents.js — EMBERFALL's dawns: when the clock rolls over, the old day
// is written into the journal, the new day's weather front arrives, its
// objective is set, spent nodes regrow, herb planters yield, the scripted
// day event (first blizzard, wolf moon, cold snap, the long night, the
// final storm) is armed, and a random valley event may fire.
import { DAYS } from '../data/days.js';
import { TEXTS } from '../data/texts.js';
import { startDayObjectives } from '../systems/objectives.js';
import { pushDaySummary } from '../meta/journal.js';
import { applyWeatherForDay } from './weatherSystem.js';
import { addItem } from '../systems/inventory.js';
import { rollRandomEvent } from '../extras/randomEvents.js';

export function applyScriptedEvent(state) {
  const entry = (!state.freeMode && DAYS[state.day - 1]) ? DAYS[state.day - 1] : null;
  state.dayEventId = entry?.event || null;
  state.wolfPressure = state.dayEventId === 'wolfPressure';
  state.wolfMoon = state.dayEventId === 'wolfMoon';
  state.longNight = state.dayEventId === 'longNight';
  const intro = TEXTS.dayIntros?.[state.day];
  if (intro && !state.freeMode) state.events?.emit('dayIntro', { text: intro, day: state.day });
}

// Midday scripted beats (data-level, from DAYS[].middayEvent): currently
// only day 1's chill gust — at 13:00 the temperature drops for an hour,
// with a journal line and an event the HUD toasts as a warning.
export function checkMiddayEvent(state) {
  if (state.dead || state.won) return;
  const now = state.day * 1440 + state.minute;
  if (state.chillGustUntil && now >= state.chillGustUntil) {
    state.weather.temp += state.chillGustDrop || 0;
    state.chillGustUntil = 0; state.chillGustDrop = 0;
  }
  const entry = (!state.freeMode && DAYS[state.day - 1]) ? DAYS[state.day - 1] : null;
  const beat = entry?.middayEvent;
  if (!beat || state.middayFired === beat.id) return;
  if (state.minute >= beat.minute) {
    state.middayFired = beat.id;
    state.chillGustDrop = beat.tempDrop;
    state.chillGustUntil = now + beat.durationMinutes;
    state.weather.temp -= beat.tempDrop;
    state.journal.push({ day: state.day, text: `Chill gust — the cold deepened for an hour around midday.` });
    state.events?.emit('chillGust', { text: beat.text });
  }
}

export function onDawn(state) {
  if (state.dead || state.won) return;
  pushDaySummary(state);
  state.stats.nights = (state.stats.nights || 0) + 1;
  state.tempMod = 0;
  state.wolfMigration = false;
  applyScriptedEvent(state);
  applyWeatherForDay(state);
  startDayObjectives(state);
  for (const n of state.nodes || []) {
    if ((n.amount ?? 0) <= 0 && n.regrowDay && state.day >= n.regrowDay) { n.amount = n.maxAmount; n.regrowDay = 0; }
  }
  for (const s of state.structures || []) {
    if (s.kind === 'herbplanter') addItem(state, 'bitterherb', 1);
  }
  rollRandomEvent(state);
  state.events?.emit('newDay', { day: state.day });
  state.events?.emit('dawn', { day: state.day });
}
