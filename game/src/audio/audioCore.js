// audioCore.js — ONE shared AudioContext and master gain for every sound
// in EMBERFALL (sfx, ambience, nature, music). The night hush lives here:
// setNightHush pulls the single master down after 22:00, so no module can
// bypass it with a private context. Everything is failure-guarded.

let ac = null, master = null;

export function audioCore() {
  if (ac) return { ac, master };
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(ac.destination);
    return { ac, master };
  } catch { ac = null; master = null; return { ac: null, master: null }; }
}

export function setNightHush(state) {
  const { ac: ctx, master: m } = audioCore();
  if (!ctx || !m || !state) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const night = state.minute >= 1320 || state.minute < 300;
    m.gain.setTargetAtTime(night ? 0.36 : 0.5, ctx.currentTime, 0.8);
  } catch { /* best-effort */ }
}

export function playTone({ freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0, dest = null }) {
  const { ac: ctx, master: m } = audioCore();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(dest || m); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch { /* best-effort */ }
}

export function playNoise({ dur, vol = 0.2, freq = 800, type = 'lowpass', delay = 0, dest = null }) {
  const { ac: ctx, master: m } = audioCore();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(dest || m); src.start(t0);
  } catch { /* best-effort */ }
}
