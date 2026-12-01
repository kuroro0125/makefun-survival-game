// rng.js — EMBERFALL's seeded random source: a mulberry32 generator whose
// whole state is one integer, so a run can be saved, restored and replayed
// from its seed alone. Every sim system draws from the state's rng, never
// from Math.random, so the daily challenge seed deals everyone the same valley.
export function createRng(seed) {
  let s = (seed >>> 0) || 1;
  const api = {
    get state() { return s; },
    set state(v) { s = (v >>> 0) || 1; },
    next() {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(a, b) { return a + api.next() * (b - a); },
    int(a, b) { return a + Math.floor(api.next() * (b - a + 1)); },
    pick(list) { return list[Math.floor(api.next() * list.length) % list.length]; },
    chance(p) { return api.next() < p; },
  };
  return api;
}

export function seedFromString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
