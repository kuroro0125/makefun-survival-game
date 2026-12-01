// recordsScreen.js — draws the LEDGER OF KEEPERS: a table of past runs
// read from the save module (date, days, result or cause, gathered), with
// the best run highlighted and an empty-state line when no keeper has yet
// been recorded. It never writes or deletes records.

import { PALETTE } from '../render/palette.js';
import { loadRecords } from '../save/saveGame.js';
import { drawStar } from '../render/iconArt.js';

export function renderRecords(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,22,0.90)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(190, 60, 900, 680);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 2; ctx.strokeRect(191, 61, 898, 678); ctx.lineWidth = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillStyle = PALETTE.uiInk;
  ctx.fillText('LEDGER OF KEEPERS', 640, 116);
  ctx.font = 'italic 13px Georgia, serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText('Every hearth that was kept — and every one that went out.', 640, 140);
  let records = [];
  try { records = loadRecords() || []; } catch { records = []; }
  if (!Array.isArray(records)) records = [];
  ctx.textAlign = 'left';
  if (!records.length) {
    ctx.font = '15px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'center';
    ctx.fillText('No runs recorded yet. Light the first hearth — press Enter.', 640, 300);
    ctx.fillText('Your days, your cause, and all you gathered will be written here.', 640, 326);
    ctx.textAlign = 'left'; return;
  }
  const best = records.reduce((a, r) => ((r.days || 0) > (a?.days || 0) ? r : a), null);
  const cols = [230, 470, 600, 800, 950];
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  ['DATE', 'DAYS', 'RESULT', 'GATHERED', 'CRAFTED · BUILT'].forEach((h, i) => ctx.fillText(h, cols[i], 182));
  ctx.strokeStyle = PALETTE.uiBorder; ctx.beginPath(); ctx.moveTo(220, 192); ctx.lineTo(1060, 192); ctx.stroke();
  records.slice(0, 12).forEach((r, i) => {
    const y = 222 + i * 38;
    const isBest = r === best;
    if (isBest) { ctx.fillStyle = 'rgba(255,190,90,0.14)'; ctx.fillRect(214, y - 20, 852, 30); }
    const gathered = typeof r.gathered === 'number' ? r.gathered : Object.values(r.gathered || {}).reduce((a, b) => a + b, 0);
    const date = r.date ? String(r.date).slice(0, 10) : (r.when ? String(r.when).slice(0, 10) : '—');
    const result = r.result || (r.won ? 'RESCUED' : (r.cause || '—'));
    ctx.font = isBest ? 'bold 13px sans-serif' : '13px sans-serif';
    ctx.fillStyle = isBest ? '#ffd9a0' : PALETTE.uiInk;
    ctx.fillText(date, cols[0], y);
    ctx.fillText(String(r.days ?? r.day ?? '—'), cols[1], y);
    ctx.fillText(String(result).slice(0, 18), cols[2], y);
    ctx.fillText(String(gathered), cols[3], y);
    ctx.fillText(`${r.crafted || 0} · ${r.built || 0}`, cols[4], y);
    if (isBest) { drawStar(ctx, cols[4] + 68, y - 4, 13, true, PALETTE.warn); ctx.fillStyle = PALETTE.warn; ctx.font = 'bold 11px sans-serif'; ctx.fillText('BEST', cols[4] + 78, y); }
  });
  ctx.font = '12px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'center';
  ctx.fillText('Esc / J — back', 640, 712);
  ctx.textAlign = 'left';
}
