// challenge.js — EMBERFALL's daily-seed challenge: the seed is the date
// itself (YYYYMMDD through the string hasher), so every keeper who picks
// "Today's Challenge" on the title screen gets the identical valley, the
// identical weather plan, the identical winter — a fair race against the cold.
import { seedFromString } from '../engine/rng.js';

export function challengeSeedFor(date) {
  const d = date || new Date();
  const key = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return seedFromString(`emberfall-challenge-${key}`);
}

export function challengeLabel(date) {
  const d = date || new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
