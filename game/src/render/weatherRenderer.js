// weatherRenderer.js — draws falling snow (wind-drifted), blizzard streaks,
// fog bands and aurora ribbons, with particle counts scaled by the current
// precipitation. Particles are recycled screen-space motes owned by this
// module; it never changes the weather itself.

import { PALETTE } from './palette.js';
import { isNightMinute } from './palette.js';

const flakes = [];
for (let i = 0; i < 420; i++) flakes.push({ x: Math.random() * 1280, y: Math.random() * 800, s: 0.6 + Math.random() * 1.8, ph: Math.random() * 7 });
let t = 0;

export function drawWeather(ctx, state, camera, tt) {
  t = tt || (t + 1 / 60);
  const w = state.weather || {};
  const kind = w.kind || 'clear';
  const precip = kind === 'blizzard' ? 1 : kind === 'snow' || kind === 'snowfall' ? 0.6 : kind === 'sleet' ? 0.45 : kind === 'overcast' ? 0.12 : 0;
  const wind = w.wind ?? 0.3;
  if (kind === 'aurora' || w.aurora || (isNightMinute(state.minute || 0) && kind === 'clear' && (state.day || 1) % 4 === 0)) {
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = b % 2 ? PALETTE.auroraB : PALETTE.auroraA;
      ctx.beginPath(); ctx.moveTo(0, 40 + b * 34);
      for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 40 + b * 34 + Math.sin(x * 0.006 + t * 0.5 + b * 1.7) * 22);
      for (let x = 1280; x >= 0; x -= 80) ctx.lineTo(x, 92 + b * 34 + Math.sin(x * 0.006 + t * 0.5 + b * 1.7) * 22);
      ctx.closePath(); ctx.fill();
    }
  }
  if (precip > 0) {
    const n = Math.floor(flakes.length * precip);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < n; i++) {
      const f = flakes[i];
      f.y += f.s * (kind === 'blizzard' ? 3.2 : 1.4); f.x += wind * (kind === 'blizzard' ? 7 : 2.2) + Math.sin(t * 2 + f.ph) * 0.5;
      if (f.y > 806) { f.y = -6; f.x = Math.random() * 1280; }
      if (f.x > 1286) f.x = -6; if (f.x < -6) f.x = 1286;
      if (kind === 'blizzard') { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(0.5); ctx.fillRect(-7, -1, 14, 2); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, 7); ctx.fill(); }
    }
  }
  if (kind === 'fog') {
    ctx.fillStyle = 'rgba(200,212,228,0.16)';
    for (let i = 0; i < 5; i++) { const y = 90 + i * 140 + Math.sin(t * 0.3 + i * 2) * 16; ctx.beginPath(); ctx.ellipse(640 + Math.sin(t * 0.2 + i) * 90, y, 760, 42, 0, 0, 7); ctx.fill(); }
  }
}
