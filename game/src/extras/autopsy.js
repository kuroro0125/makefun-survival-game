// autopsy.js — EMBERFALL's death autopsy strip: groups the journal by day
// and lays the final three days side by side on the death screen, so the
// keeper can read exactly how the end was written, day by day.
import { PALETTE } from '../render/palette.js';
import { fitFont } from '../hud/textFit.js';

export function finalDaysTimeline(state, count = 3) {
  const byDay = new Map();
  for (const entry of state.journal || []) {
    if (!byDay.has(entry.day)) byDay.set(entry.day, []);
    byDay.get(entry.day).push(entry.text);
  }
  const days = [...byDay.keys()].sort((a, b) => a - b).slice(-count);
  return days.map((day) => ({ day, lines: byDay.get(day).slice(-3) }));
}

export function drawAutopsy(ctx, state, y) {
  const timeline = finalDaysTimeline(state);
  const x = 190, w = 900;
  ctx.fillStyle = 'rgba(10,14,22,0.8)'; ctx.fillRect(x, y, w, 104);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 103);
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'left';
  ctx.fillText('AUTOPSY — THE FINAL DAYS', x + 14, y + 18);
  if (!timeline.length) {
    ctx.font = '11px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText('The journal is blank. The cold took the pen first.', x + 14, y + 44);
    return y + 104;
  }
  const colW = (w - 28) / timeline.length;
  timeline.forEach((d, i) => {
    const cx = x + 14 + i * colW;
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = PALETTE.warn;
    ctx.fillText(`DAY ${d.day}`, cx, y + 40);
    ctx.fillStyle = PALETTE.uiMuted;
    // Shrink-to-fit per line: the whole journal line shows, never a
    // mid-word clip.
    d.lines.forEach((ln, j) => { fitFont(ctx, ln, colW - 10, 10, 7); ctx.fillText(String(ln), cx, y + 58 + j * 14); });
  });
  return y + 104;
}
