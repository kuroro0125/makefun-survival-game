// restSystem.js — EMBERFALL's rest-until-dawn (M10): at the hearth (or a
// built bedroll), Z puts the keeper down to sleep and the REAL simulation
// is fast-forwarded in stepped updates — fire, needs, weather, threats
// and the clock all resolve through their own systems, nothing is
// teleported. The keeper wakes at 06:00, or early if the fire dies AND
// warmth falls critical, or a threat closes to striking distance.
import { NUMBERS } from '../data/numbers.js';
import { distToHearth } from './fireSystem.js';

export function canRest(state) {
  if (!state || state.dead || state.won) return false;
  if (distToHearth(state) <= NUMBERS.interactRange + 40) return true;
  return (state.structures || []).some((s) => s.kind === 'bedroll'
    && Math.hypot(s.x - state.player.x, s.y - state.player.y) <= NUMBERS.interactRange + 40);
}

// Game-minutes from the current clock to the next 06:00.
export function minutesToDawn(state) {
  const m = state.minuteFloat ?? state.minute ?? 0;
  return (NUMBERS.dawnMinute - m + 1440) % 1440;
}

// step(dt) must run one ordinary simulation step (the same calls the
// live loop makes). Returns { rested, wokeEarly, reason }.
export function restUntilDawn(state, step) {
  if (!canRest(state)) return { rested: false, wokeEarly: false, reason: 'too-far' };
  const startFire = state.fire.level;
  const target = minutesToDawn(state);
  if (target < 30) return { rested: false, wokeEarly: false, reason: 'nearly-dawn' };
  state.resting = true;
  let advanced = 0, wokeEarly = false, reason = 'dawn';
  const dt = 0.25; // sim-seconds per chunk; each is ~0.69 game-minutes
  let guard = 0;
  while (advanced < target && guard < 20000) {
    guard++;
    step(dt);
    advanced += dt * NUMBERS.minutesPerSecond * (state.timeScale || 1);
    if (state.dead || state.won) { wokeEarly = true; reason = state.dead ? 'death' : 'win'; break; }
    if (!state.fire.lit && state.player.warmth < 25) { wokeEarly = true; reason = 'cold-wake'; break; }
    const threatNear = (state.threats || []).some((t) => Math.hypot(t.x - state.player.x, t.y - state.player.y) < 46);
    if (threatNear) { wokeEarly = true; reason = 'threat-wake'; break; }
  }
  state.resting = false;
  state.restInfo = { from: startFire, to: state.fire.level, wokeEarly, reason, atMinute: state.minute };
  state.events?.emit('restEnd', { wokeEarly, reason });
  return { rested: true, wokeEarly, reason };
}
