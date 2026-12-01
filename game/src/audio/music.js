// music.js — EMBERFALL's small synthesized score: a slow minor-key motif
// (A minor pentatonic over a low tonic drone) for the title screen, and a
// sparser, lower variant at night in play. Notes are scheduled through the
// shared audioCore context, kept quiet, and silenced in ordinary daytime
// play so the wind stays the day's voice. Never throws into the game.

import { audioCore } from './audioCore.js';
import { isNightMinute } from '../render/palette.js';

// A–C–D–E–G pentatonic-minor motif, one phrase of eight slow notes.
const TITLE_PHRASE = [220, 261.63, 329.63, 392, 329.63, 261.63, 293.66, 220];
const NIGHT_PHRASE = [110, 164.81, 196, 164.81];
let timer = 0, step = 0;

// F16: a sustained low pad under the motif — two soft detuned triangle
// oscillators (A2 + E3) through a lowpass, started once per title/night
// session and left running while the motif plays over it.
let pad = null;
function ensurePad(ac, master, night) {
  if (pad && pad.night === night) return;
  stopPad();
  try {
    const g = ac.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(night ? 0.016 : 0.022, ac.currentTime + 2.5);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 0.4;
    const oscs = [110, 164.81].map((fr, i) => {
      const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = fr; o.detune.value = i === 0 ? -6 : 6;
      o.connect(f); o.start();
      return o;
    });
    f.connect(g); g.connect(master);
    pad = { oscs, g, night };
  } catch { pad = null; }
}
function stopPad() {
  if (!pad) return;
  try {
    const t = pad.g.context.currentTime;
    pad.g.gain.cancelScheduledValues(t);
    pad.g.gain.setValueAtTime(pad.g.gain.value, t);
    pad.g.gain.linearRampToValueAtTime(0, t + 0.8);
    const oscs = pad.oscs;
    setTimeout(() => { try { oscs.forEach((o) => o.stop()); } catch { /* already gone */ } }, 900);
  } catch { /* pad is decoration */ }
  pad = null;
}

export function updateMusic(state, screen, dt) {
  timer -= dt || 0;
  if (timer > 0) return;
  const night = screen === 'play' && isNightMinute(state?.minute ?? 720);
  if (screen !== 'title' && !night) { stopPad(); timer = 0.5; return; }
  const { ac, master } = audioCore();
  if (!ac || !master) { timer = 1; return; }
  try {
    if (ac.state === 'suspended') ac.resume();
    ensurePad(ac, master, night);
    const phrase = night ? NIGHT_PHRASE : TITLE_PHRASE;
    const freq = phrase[step % phrase.length];
    step++;
    const beat = night ? 2.6 : 1.9;
    timer = beat;
    const g = ac.createGain(); g.gain.value = night ? 0.05 : 0.07; g.connect(master);
    const o = ac.createOscillator(), og = ac.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    const t0 = ac.currentTime;
    og.gain.setValueAtTime(0, t0);
    og.gain.linearRampToValueAtTime(1, t0 + 0.25);
    og.gain.exponentialRampToValueAtTime(0.001, t0 + beat * 0.95);
    o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + beat);
    // S2: a detuned second voice a fifth up, a breath quieter — warmth
    // in the motif without new volume.
    const o3 = ac.createOscillator(), g3 = ac.createGain();
    o3.type = 'sine'; o3.frequency.value = freq * 1.5; o3.detune.value = 7;
    g3.gain.setValueAtTime(0, t0);
    g3.gain.linearRampToValueAtTime(0.35, t0 + 0.4);
    g3.gain.exponentialRampToValueAtTime(0.001, t0 + beat * 0.9);
    o3.connect(g3); g3.connect(g); o3.start(t0); o3.stop(t0 + beat);
    // A soft tonic fifth underneath every fourth note.
    if (step % 4 === 1) {
      const o2 = ac.createOscillator(), g2 = ac.createGain();
      o2.type = 'sine'; o2.frequency.value = night ? 55 : 110;
      g2.gain.setValueAtTime(0.5, t0); g2.gain.exponentialRampToValueAtTime(0.001, t0 + beat * 2);
      o2.connect(g2); g2.connect(g); o2.start(t0); o2.stop(t0 + beat * 2);
    }
  } catch { /* music is decoration */ }
}
