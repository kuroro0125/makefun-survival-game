// forecastChip.js — EMBERFALL's forecast HUD: tomorrow's front, read from
// the same seeded weather plan the dawn will deliver, drawn as a chip
// under the objective card on the main play screen, with today's remaining
// hours beside it. Planning a gather around it is the point of the game.
import { PALETTE } from '../render/palette.js';
import { forecastForDay } from '../sim/weatherSystem.js';

export function drawForecastChip(ctx, state) {
  const f = forecastForDay(state, (state.day || 1) + 1);
  const x = 440, y = 96, w = 400, h = 30;
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = PALETTE.warn; ctx.textAlign = 'left';
  ctx.fillText('TOMORROW:', x + 10, y + 19);
  ctx.fillStyle = PALETTE.uiInk;
  ctx.fillText(`${f.name}  ${Math.round(f.temp)}°C  ·  wind ${(f.wind * 10).toFixed(0)}`, x + 92, y + 19);
  ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'right';
  const left = Math.max(0, 1440 - (state.minute || 0));
  ctx.fillText(`${Math.floor(left / 60)}h ${String(left % 60).padStart(2, '0')}m left`, x + w - 8, y + 19);
  ctx.textAlign = 'left';
}
