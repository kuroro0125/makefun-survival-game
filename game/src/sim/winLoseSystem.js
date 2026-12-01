// winLoseSystem.js — EMBERFALL's endings of a run: death when health fails
// (the cause read from what hurt the keeper last — cold, starvation, wolf
// or bear) and victory at the day-15 dawn, where the ending branches are
// computed and offered. Both fire once, through state.events.
import { endingOptions } from '../extras/endings.js';

export function die(state, cause) {
  if (state.dead || state.won) return;
  state.dead = true;
  state.cause = cause || state.lastHurtBy || 'cold';
  if (!['cold', 'starvation', 'wolf', 'bear'].includes(state.cause)) state.cause = 'cold';
  state.player.hp = 0;
  state.events?.emit('death', { cause: state.cause });
}

export function triggerWin(state) {
  if (state.dead || state.won) return;
  state.won = true;
  state.endingOptions = endingOptions(state);
  state.ending = null;
  state.events?.emit('win', {});
}

export function checkWinLose(state) {
  if (state.dead || state.won) return;
  if (state.player.hp <= 0) {
    let cause = state.lastHurtBy || 'cold';
    if (state.player.warmth <= 0 && cause !== 'wolf' && cause !== 'bear') cause = 'cold';
    else if (state.player.hunger <= 0 && cause !== 'wolf' && cause !== 'bear') cause = 'starvation';
    die(state, cause);
  }
}
