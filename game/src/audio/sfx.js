// sfx.js — one-shot synthesized effects bound to game events: a chop for
// gathering, knocks for crafting, a hammer for building, a wolf howl on
// spawn, a whiff for a swing into empty air, a solid thud for a hit, and
// so on through the full event list. Everything is oscillators and noise
// bursts routed through the ONE shared context in audioCore; it never
// loads samples and never throws into the game.

import { audioCore, playTone, playNoise } from './audioCore.js';

const tone = (freq, dur, type, vol, slideTo, delay) => playTone({ freq, dur, type, vol, slideTo, delay });
const noise = (dur, vol, freq, delay) => playNoise({ dur, vol, freq, delay });

const PLAY = {
  gatherDone: () => { noise(0.09, 0.30, 500); tone(120, 0.08, 'triangle', 0.18, 70); },
  craft: () => { noise(0.05, 0.22, 900); noise(0.05, 0.22, 900, 0.13); tone(300, 0.06, 'square', 0.06, null, 0.13); },
  build: () => { noise(0.07, 0.32, 700); tone(180, 0.09, 'triangle', 0.2, 90, 0.16); noise(0.07, 0.28, 700, 0.16); },
  hurt: () => { tone(90, 0.22, 'sine', 0.34, 50); noise(0.12, 0.16, 300); },
  eat: () => { tone(420, 0.07, 'sine', 0.14, 300); tone(380, 0.07, 'sine', 0.12, 260, 0.11); },
  stoke: () => { noise(0.35, 0.20, 1600); tone(220, 0.3, 'sine', 0.05, 440); },
  wolfDie: () => { tone(700, 0.35, 'sawtooth', 0.12, 160); },
  howl: () => { // the promised howl: a rising, wavering cry
    tone(520, 0.9, 'sine', 0.16, 880); tone(545, 0.9, 'sine', 0.07, 905, 0.05); tone(880, 0.5, 'sine', 0.10, 660, 0.85);
  },
  whiff: () => { playNoise({ dur: 0.14, vol: 0.14, freq: 2400, type: 'bandpass' }); },
  hit: () => { noise(0.08, 0.34, 420); tone(140, 0.10, 'triangle', 0.24, 70); },
  // M6: work sounds while gathering — chop for wood, scrape for stone,
  // rustle for plants — short, quiet, and throttled by the gather system.
  gatherTick: (d) => {
    if (d?.kind === 'chop') { noise(0.06, 0.16, 420); tone(110, 0.05, 'triangle', 0.10, 70); }
    else if (d?.kind === 'scrape') { playNoise({ dur: 0.09, vol: 0.11, freq: 1800, type: 'bandpass' }); }
    else { playNoise({ dur: 0.08, vol: 0.09, freq: 2600, type: 'highpass' }); }
  },
  step: () => { playNoise({ dur: 0.05, vol: 0.05, freq: 500 }); }, // soft snow footstep
  uiClick: () => { tone(740, 0.045, 'square', 0.05); noise(0.03, 0.06, 1200); },
  stokeWarn: () => { tone(196, 0.12, 'sine', 0.10); tone(196, 0.12, 'sine', 0.08, null, 0.16); },
  newDay: () => { tone(660, 0.18, 'sine', 0.14); tone(880, 0.24, 'sine', 0.12, null, 0.14); },
  objectiveDone: () => { tone(523, 0.14, 'triangle', 0.18); tone(784, 0.22, 'triangle', 0.18, null, 0.12); },
  death: () => { tone(196, 1.1, 'sine', 0.30, 49); tone(98, 1.2, 'triangle', 0.18, 40, 0.1); },
  win: () => { tone(523, 0.5, 'triangle', 0.16); tone(659, 0.5, 'triangle', 0.16, null, 0.08); tone(784, 0.7, 'triangle', 0.16, null, 0.16); },
};

export function playSfx(name, data) { try { PLAY[name]?.(data); } catch { /* best-effort */ } }

export function initSfx(events, state) {
  audioCore();
  if (!events || typeof events.on !== 'function') return;
  for (const name of Object.keys(PLAY)) {
    try { events.on(name, (d) => playSfx(name, d)); } catch { /* a missing bus must not break audio */ }
  }
}
