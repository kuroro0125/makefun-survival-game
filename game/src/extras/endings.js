// endings.js — EMBERFALL's three ending branches at the day-15 dawn:
// Rescue (always open), Settle (a real camp of five or more structures to
// stay and keep), and Escape (snowshoes in the pack to walk out over the
// pass). Each carries its own closing text; the win screen offers the
// branches the keeper actually earned and the save records those reached.
import { countItem } from '../systems/inventory.js';

export const ENDINGS = {
  rescue: {
    id: 'rescue', name: 'RESCUE — The Sled Road',
    text: 'Dawn of the fifteenth day. A sled bell through the pass, then voices, then hands hauling you up out of the snow you outlasted. Behind you the cabin stands, smoke still rising from a hearth that never went out.',
  },
  settle: {
    id: 'settle', name: 'SETTLE — Keeper of the Valley',
    text: 'The sled comes, and you wave it on. The clearing is a home now — bench, walls, racks and a hearth that has never once gone out. You send a letter with the driver, and turn back to stack the woodpile higher. The valley is yours, and you are its keeper.',
  },
  escape: {
    id: 'escape', name: 'ESCAPE — Over the Pass',
    text: 'You do not wait for the sled. Snowshoes on, pack high, you walk out at dawn under your own power, following the smoke of your own last fire down the far side of the pass. The valley lets you go because you were never its prisoner — only its guest.',
  },
};

export function endingOptions(state) {
  const options = ['rescue'];
  if ((state.structures || []).length >= 5) options.push('settle');
  if (countItem(state, 'snowshoes') > 0) options.push('escape');
  return options;
}

export function chooseEnding(state, endingId) {
  if (!state.won) return false;
  if (!endingOptions(state).includes(endingId)) return false;
  state.ending = endingId;
  state.events?.emit('endingChosen', { ending: endingId });
  return true;
}
