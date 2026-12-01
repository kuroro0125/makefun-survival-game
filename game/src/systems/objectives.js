// objectives.js — The day's errand, kept honestly: startDayObjectives
// copies today's entry from DAYS (or FREE_DAY in free mode) into
// state.objectives and snapshots the gather/craft/build/stoke counters so
// progress is measured from dawn, not from the start of the run;
// refreshObjectives re-evaluates that check against live state and reports
// completion once. It never advances the day, never grants a reward and
// never renders the objective — it only tracks and reports.
import { DAYS, FREE_DAY } from '../data/days.js';
import { countItem } from './inventory.js';

function snapshotBase(state) {
  const stats = state.stats || {};
  return {
    gathered: { ...(stats.gathered || {}) },
    crafted: stats.crafted || 0,
    built: stats.built || 0,
    stoked: stats.stoked || 0,
  };
}

export function startDayObjectives(state) {
  const entry = state.freeMode ? FREE_DAY : (DAYS[state.day - 1] || FREE_DAY);
  state.objectives = {
    text: entry.objective,
    title: entry.title,
    check: entry.check,
    done: false,
    base: snapshotBase(state),
  };
  return state.objectives;
}

function evaluate(state) {
  const obj = state.objectives;
  if (!obj || !obj.check) return { done: false, have: 0, need: 0 };
  const check = obj.check;
  const base = obj.base || { gathered: {}, crafted: 0, built: 0, stoked: 0 };
  const stats = state.stats || {};
  let have = 0;
  if (check.kind === 'gather') {
    have = ((stats.gathered || {})[check.item] || 0) - (base.gathered[check.item] || 0);
  } else if (check.kind === 'craft') {
    have = (stats.crafted || 0) - base.crafted;
  } else if (check.kind === 'build') {
    if (check.structure) {
      have = (state.structures || []).some((s) => s.kind === check.structure) ? check.count : 0;
    } else {
      have = (stats.built || 0) - base.built;
    }
  } else if (check.kind === 'stock') {
    have = countItem(state, check.item);
  } else if (check.kind === 'stoke') {
    have = (stats.stoked || 0) - base.stoked;
  } else if (check.kind === 'survive') {
    have = (typeof state.minute === 'number' && state.minute >= 18 * 60) ? check.count : 0;
  }
  return { done: have >= check.count, have: Math.max(0, have), need: check.count };
}

export function refreshObjectives(state) {
  if (!state.objectives) startDayObjectives(state);
  const obj = state.objectives;
  const wasDone = obj.done;
  const result = evaluate(state);
  obj.done = result.done;
  obj.have = result.have;
  if (obj.done && !wasDone && state.events) {
    state.events.emit('objectiveDone', { text: obj.text, check: obj.check });
  }
  return obj.done;
}

export function objectiveProgress(state) {
  if (!state.objectives) return '';
  const check = state.objectives.check;
  if (!check) return '';
  const result = evaluate(state);
  const have = Math.min(result.have, result.need);
  if (check.kind === 'survive') return have >= check.count ? 'survived' : 'survive the day';
  const label = check.item || check.structure || '';
  return label ? `${have}/${result.need} ${label}` : `${have}/${result.need}`;
}
