// timeSystem.js — EMBERFALL's clock: advances state.minute at the tuned
// rate, rolls the dawn (delegating the new day's work to dayEvents), and
// spots the rescue dawn — day 15 at 06:00 in story mode — that wins the run.
// Also exports nightFactor, the 0..1 darkness the clock dial reads.
import { NUMBERS } from '../data/numbers.js';
import { onDawn, checkMiddayEvent } from './dayEvents.js';
import { triggerWin } from './winLoseSystem.js';

export function nightFactor(state) {
  const m = state.minute || 0;
  if (m >= 1320 || m < 300) return 1;
  if (m >= 480 && m < 960) return 0;
  if (m >= 300 && m < 480) return 1 - (m - 300) / 180;
  if (m >= 960 && m < 1140) return (m - 960) / 180 * 0.55;
  return 0.55 + (m - 1140) / 180 * 0.45;
}

export function isNight(state) { return nightFactor(state) > 0.6; }

export function updateTime(state, dt) {
  if (state.dead || state.won) return;
  state.minuteFloat = (state.minuteFloat ?? state.minute) + dt * NUMBERS.minutesPerSecond * (state.timeScale || 1);
  while (state.minuteFloat >= 1440) {
    state.minuteFloat -= 1440;
    state.day += 1;
    onDawn(state);
    if (state.dead || state.won) return;
  }
  state.minute = Math.floor(state.minuteFloat);
  checkMiddayEvent(state);
  if (!state.freeMode && state.day >= NUMBERS.winDay && state.minute >= NUMBERS.dawnMinute) triggerWin(state);
}
