// natureAudio.js — EMBERFALL's environmental ear beyond the wind: a pure
// cue function decides what the valley should sound like (dawn birds, a
// night owl, storm howl, hearth-side hush) from weather and hour, and a
// best-effort synthesized player chirps, hoots or howls it — all through
// the ONE shared context in audioCore, so the night hush applies here too.
// The cue logic is the contract; the WebAudio can never throw into the game.
import { audioCore, playTone, playNoise } from '../audio/audioCore.js';

export function natureCue(state) {
  const m = state.minute || 0;
  if (state.weather?.kind === 'blizzard' || state.weather?.kind === 'stormfront') return 'stormhowl';
  if (m >= 300 && m < 480) return 'dawnbirds';
  if (m >= 480 && m < 960 && (state.weather?.kind === 'clearcold' || state.weather?.kind === 'brightthaw')) return 'daybirds';
  if (m >= 1320 || m < 300) return 'owl';
  return 'hush';
}

let lastCueAt = -99, nextDelay = 5;
function chirp(freq, delay, slide, vol = 0.05) {
  playTone({ freq, dur: 0.16, type: 'sine', vol, slideTo: freq + slide, delay });
}

function stormHowl() {
  // S1: a real band-SWEEP — the noise filter itself travels (300→1400→
  // 380 Hz across the gust) instead of sitting at one fixed frequency.
  const { ac, master } = audioCore();
  if (ac && master) {
    try {
      const t0 = ac.currentTime;
      const len = Math.floor(ac.sampleRate * 2.6);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = ac.createBufferSource(); src.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6;
      f.frequency.setValueAtTime(300, t0);
      f.frequency.exponentialRampToValueAtTime(1400, t0 + 1.1);
      f.frequency.exponentialRampToValueAtTime(380, t0 + 2.6);
      const g = ac.createGain(); g.gain.value = 0.16;
      src.connect(f); f.connect(g); g.connect(master); src.start(t0);
    } catch { /* fall through to the tones */ }
  }
  playTone({ freq: 130, dur: 2.2, type: 'sine', vol: 0.05, slideTo: 190 });
  playTone({ freq: 196, dur: 1.4, type: 'sine', vol: 0.035, slideTo: 147, delay: 0.6 });
}

export function updateNatureAudio(state) {
  const now = performance.now() / 1000;
  const cue = natureCue(state);
  if (now - lastCueAt < nextDelay) return cue;
  lastCueAt = now;
  // Varied intervals: birds chatter irregularly, owls and storms breathe.
  nextDelay = cue === 'dawnbirds' || cue === 'daybirds' ? 3.5 + Math.random() * 6.5
    : cue === 'stormhowl' ? 6 + Math.random() * 5 : 8 + Math.random() * 6;
  const { ac } = audioCore();
  if (!ac) return cue;
  try {
    if (ac.state === 'suspended') ac.resume();
    if (cue === 'dawnbirds' || cue === 'daybirds') {
      const base = 2200 + Math.random() * 500;
      chirp(base, 0, 500); chirp(base + 400, 0.22, -400);
      if (Math.random() < 0.6) chirp(base - 200, 0.5, 300);
    } else if (cue === 'owl') { chirp(340, 0, -60); chirp(320, 0.4, -50); }
    else if (cue === 'stormhowl') stormHowl();
    // F16: 'hush' is truly silent — the old faint 180Hz blip read as a
    // glitch tone. The cue still exists (the valley holding its breath);
    // it simply plays nothing.
  } catch { /* the valley stays silent, the game plays on */ }
  return cue;
}
