// ambience.js — the living soundscape, all synthesized with WebAudio:
// filtered-noise wind whose gain follows the weather, tiny fire-crackle
// pops when the keeper stands near a lit hearth, and a hushed night bed.
// It runs on the ONE shared context from audioCore (whose master carries
// the night hush); it never plays files and never blocks the game loop.

import { audioCore, setNightHush } from './audioCore.js';

let windGain = null, windFilter = null, started = false;
let crackleTimer = 0;

function ensure() {
  const { ac, master } = audioCore();
  if (!ac || !master) return null;
  if (started) return ac;
  try {
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    windFilter = ac.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 480; windFilter.Q.value = 0.6;
    windGain = ac.createGain(); windGain.gain.value = 0.03;
    src.connect(windFilter); windFilter.connect(windGain); windGain.connect(master);
    src.start();
    started = true;
    return ac;
  } catch { return null; }
}

export function initAmbience(state) { ensure(); }

export function updateAmbience(state, dt) {
  const ac = ensure();
  if (!ac || !state) return;
  try {
    if (ac.state === 'suspended') ac.resume();
    setNightHush(state);
    const wind = state.weather?.wind ?? 0.3;
    const bliz = state.weather?.kind === 'blizzard' ? 0.09 : 0;
    const target = 0.015 + wind * 0.10 + bliz;
    windGain.gain.setTargetAtTime(target, ac.currentTime, 0.4);
    windFilter.frequency.setTargetAtTime(320 + wind * 620, ac.currentTime, 0.4);
    // Fire crackle near a lit hearth.
    crackleTimer -= dt || 0;
    if (crackleTimer <= 0) {
      crackleTimer = 0.08 + Math.random() * 0.3;
      const W = state.world?.w || 64, H = state.world?.h || 48;
      const hx = W * 20 + 70, hy = H * 20 + 46;
      const near = state.player && Math.hypot(state.player.x - hx, state.player.y - hy) < 190;
      if (near && state.fire?.lit && (state.fire.level || 0) > 0 && Math.random() < 0.55) pop(state.fire.level);
    }
  } catch { /* ambience is best-effort */ }
}

function pop(level) {
  const { ac, master } = audioCore();
  if (!ac || !master) return;
  const t0 = ac.currentTime;
  const src = ac.createBufferSource();
  const len = Math.floor(ac.sampleRate * 0.03);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900 + Math.random() * 1400;
  const g = ac.createGain(); g.gain.value = 0.05 + (level / 100) * 0.10;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}
