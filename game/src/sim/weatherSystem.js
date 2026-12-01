// weatherSystem.js — EMBERFALL's weather fronts: a seeded per-day plan
// (biased by each scripted day's weatherBias) so tomorrow's front is known
// today and the forecast HUD reads the same plan the sky will actually
// deliver. applyWeatherForDay moves the current front onto state.weather.
import { WEATHERS } from '../data/weatherTable.js';
import { DAYS } from '../data/days.js';

const ALL_KINDS = Object.keys(WEATHERS);

export function weatherForDay(state, day) {
  if (!state.weatherPlan) state.weatherPlan = [];
  while (state.weatherPlan.length < day) {
    const d = state.weatherPlan.length + 1;
    const bias = (!state.freeMode && DAYS[d - 1]) ? DAYS[d - 1].weatherBias : null;
    let kind;
    if (state.forcedWeather && state.forcedWeatherDay === d) kind = state.forcedWeather;
    else if (bias && WEATHERS[bias] && state.rng.chance(0.7)) kind = bias;
    else kind = state.rng.pick(ALL_KINDS);
    state.weatherPlan.push(kind);
  }
  return state.weatherPlan[day - 1];
}

export function forecastForDay(state, day) {
  const kind = weatherForDay(state, day);
  const def = WEATHERS[kind] || {};
  return { kind, name: def.name || kind, temp: def.temp ?? -8, wind: def.wind ?? 0.3, def };
}

export function applyWeatherForDay(state) {
  const f = forecastForDay(state, state.day);
  state.weather = { kind: f.kind, temp: f.temp + (state.tempMod || 0), wind: f.wind };
  if (state.dayEventId === 'coldSnap') state.weather.temp -= 6;
  return state.weather;
}

export function currentWeatherDef(state) {
  return WEATHERS[state.weather?.kind] || {};
}
