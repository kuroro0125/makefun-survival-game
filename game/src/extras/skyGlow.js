// skyGlow.js — EMBERFALL's time-of-day sky layer, drawn over the world:
// dawn and dusk amber gradients at the horizon hours, a star field on
// clear nights, and aurora ribbons when the night is clear-cold or an
// aurora event is promised. skyPhase names the hour so tests can verify it.
export function skyPhase(state) {
  const m = state.minute || 0;
  if (m >= 300 && m < 480) return 'dawn';
  if (m >= 480 && m < 960) return 'day';
  if (m >= 960 && m < 1140) return 'dusk';
  if (m >= 1140 && m < 1320) return 'evening';
  return 'night';
}

export function auroraActive(state) {
  const phase = skyPhase(state);
  if (phase !== 'night' && phase !== 'evening') return false;
  return state.auroraTonight || state.weather?.kind === 'auroracalm' || (state.weather?.kind === 'clearcold' && (state.day || 1) % 4 === 0);
}

export function drawSkyGlow(ctx, state, t) {
  const phase = skyPhase(state);
  if (phase === 'dawn' || phase === 'dusk') {
    const g = ctx.createLinearGradient(0, 0, 0, 800);
    const warm = phase === 'dawn' ? '232,168,124' : '200,110,80';
    g.addColorStop(0, `rgba(${warm},0)`);
    g.addColorStop(1, `rgba(${warm},0.20)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  }
  if (phase === 'night' || phase === 'evening') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % 1280, y = (i * 97) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.globalAlpha = tw * 0.8;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  if (auroraActive(state)) {
    // M16: translucent ribbons — each band is a vertical gradient that
    // fades to nothing at its lower edge, layered thin over thin.
    for (let b = 0; b < 4; b++) {
      const top = 18 + b * 26, bot = top + 64;
      const rgb = b % 2 ? '150,120,255' : '90,255,170';
      const g = ctx.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, `rgba(${rgb},${b % 2 ? 0.05 : 0.075})`);
      g.addColorStop(0.45, `rgba(${rgb},${b % 2 ? 0.11 : 0.15})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, top);
      for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, top + Math.sin(x * 0.006 + t * 0.5 + b * 1.7) * 20);
      for (let x = 1280; x >= 0; x -= 64) ctx.lineTo(x, bot + Math.sin(x * 0.006 + t * 0.5 + b * 1.7) * 20);
      ctx.closePath(); ctx.fill();
    }
  }
}
