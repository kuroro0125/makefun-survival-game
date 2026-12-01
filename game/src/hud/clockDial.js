// clockDial.js — draws the top-right day/clock dial: DAY n, a circular
// sun-and-moon dial positioned by the minute, the temperature in big
// numerals, and the weather name with its one-line description. It never
// advances time and never rolls the weather.

import { PALETTE } from '../render/palette.js';
import { WEATHERS } from '../data/weatherTable.js';
import { nightFactor } from '../sim/timeSystem.js';
import { wrapText } from './textFit.js';
import { drawWeatherMark } from '../render/iconArt.js';

export const CLOCK_PANEL = { x: 1014, y: 14, w: 252, h: 118 };

export function drawClockDial(ctx, state) {
  const { x, y, w, h } = CLOCK_PANEL;
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = PALETTE.uiInk; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`DAY ${state.day || 1}`, x + 14, y + 24);
  const hh = String(Math.floor((state.minute || 0) / 60)).padStart(2, '0');
  const mm = String(Math.floor((state.minute || 0) % 60)).padStart(2, '0');
  ctx.font = '12px monospace'; ctx.fillStyle = PALETTE.uiMuted; ctx.fillText(`${hh}:${mm}`, x + 14, y + 42);
  // Dial.
  const cx = x + 52, cy = y + 82, r = 26;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = PALETTE.uiBorder; ctx.stroke();
  let nf = 0; try { nf = nightFactor(state); } catch { nf = 0; }
  const a = ((state.minute || 0) / 1440) * Math.PI * 2 - Math.PI / 2;
  ctx.fillStyle = nf > 0.5 ? '#e8ecf5' : '#ffd76a';
  ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8), 5, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.uiMuted; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(nf > 0.5 ? 'NIGHT' : 'DAY', cx, cy + 3); ctx.textAlign = 'left';
  // Temperature + weather.
  const wthr = WEATHERS[state.weather?.kind] || {};
  const temp = Math.round(state.weather?.temp ?? wthr.temp ?? -8);
  ctx.fillStyle = temp <= -18 ? '#9fd4ff' : PALETTE.uiInk; ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${temp}°C`, x + 96, y + 58);
  ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = PALETTE.uiInk;
  drawWeatherMark(ctx, state.weather?.kind, x + 103, y + 76, 13);
  ctx.fillText(wthr.name || state.weather?.kind || 'Clear', x + 114, y + 80);
  ctx.font = '9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  const desc = wthr.desc || wthr.description || '';
  wrapText(ctx, desc, w - 108, 2).forEach((ln, li) => ctx.fillText(ln, x + 96, y + 96 + li * 12));
  // (Wind and built count live on the forecast chip, so this panel stays
  // uncluttered and nothing crowds its bottom edge.)
}
