// resultsBreakdown.js — EMBERFALL's results arithmetic: from a finished
// run's stats it computes the three scored bars (days survived,
// self-sufficiency, exploration) and the deltas against the saved best and
// last runs, and draws them as a small bar chart on the end screens.
import { PALETTE } from '../render/palette.js';
import { bestRecord, lastRecord } from '../save/saveGame.js';

export function scoreBreakdown(state) {
  const s = state.stats || {};
  const gathered = Object.values(s.gathered || {}).reduce((a, b) => a + b, 0);
  const made = (s.crafted || 0) + (s.built || 0);
  const daysPct = Math.min(100, Math.round(((state.day || 1) / 14) * 100));
  const selfPct = gathered + made === 0 ? 0 : Math.min(100, Math.round((made / Math.max(1, gathered)) * 220));
  const biomes = Object.keys(s.biomesVisited || {}).length;
  const nodeKinds = Object.keys(s.nodesVisited || {}).length;
  const explorePct = Math.min(100, Math.round((biomes / 6) * 60 + (nodeKinds / 11) * 40));
  return [
    { label: 'DAYS SURVIVED', pct: daysPct, note: `${state.day || 1} of 14 days` },
    { label: 'SELF-SUFFICIENCY', pct: selfPct, note: `${made} made · ${gathered} gathered` },
    { label: 'EXPLORATION', pct: explorePct, note: `${biomes} of 6 biomes · ${nodeKinds} of 11 node kinds` },
  ];
}

export function runDeltas(state) {
  const best = bestRecord();
  const last = lastRecord();
  const out = [];
  if (last && last !== undefined) out.push(`Days vs last run: ${(state.day || 1) - (last.days || 0) >= 0 ? '+' : ''}${(state.day || 1) - (last.days || 0)}`);
  if (best) out.push(`Best run so far: ${best.days || 0} days${best.won ? ' — RESCUED' : ''}`);
  const gathered = Object.values(state.stats?.gathered || {}).reduce((a, b) => a + b, 0);
  if (last) out.push(`Gathered vs last run: ${gathered - (last.gatheredTotal ?? last.gathered ?? gathered) >= 0 ? '+' : ''}${gathered - (last.gatheredTotal ?? last.gathered ?? gathered)}`);
  return out;
}

export function drawCompactBreakdown(ctx, state, y) {
  const rows = scoreBreakdown(state);
  const x = 290, w = 700;
  ctx.fillStyle = 'rgba(10,14,22,0.78)'; ctx.fillRect(x, y, w, 54);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 53);
  rows.forEach((r, i) => {
    const bx = x + 14 + i * 232;
    ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'left';
    ctx.fillText(r.label, bx, y + 14);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx, y + 20, 150, 9);
    ctx.fillStyle = i === 0 ? PALETTE.warn : i === 1 ? PALETTE.good : PALETTE.stamina;
    ctx.fillRect(bx, y + 20, 150 * r.pct / 100, 9);
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(`${r.pct}%`, bx + 158, y + 29);
    ctx.font = '9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(r.note, bx, y + 44);
  });
  return y + 54;
}

export function drawResultsBreakdown(ctx, state, y) {
  const rows = scoreBreakdown(state);
  const x = 400, w = 480;
  ctx.fillStyle = 'rgba(10,14,22,0.78)'; ctx.fillRect(x, y, w, 118);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 117);
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'left';
  ctx.fillText('THE KEEPER\u2019S MEASURE', x + 14, y + 18);
  rows.forEach((r, i) => {
    const ry = y + 30 + i * 28;
    ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(r.label, x + 14, ry + 9);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + 130, ry, 210, 10);
    ctx.fillStyle = i === 0 ? PALETTE.warn : i === 1 ? PALETTE.good : PALETTE.stamina;
    ctx.fillRect(x + 130, ry, 210 * r.pct / 100, 10);
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(`${r.pct}%`, x + 348, ry + 10);
    ctx.font = '8px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(r.note, x + 130, ry + 23);
  });
  const deltas = runDeltas(state);
  ctx.font = 'italic 11px Georgia, serif'; ctx.fillStyle = '#ffd9a0'; ctx.textAlign = 'center';
  if (deltas.length) { const joined = deltas.join('   ·   '); ctx.fillText(joined.length > 96 ? `${joined.slice(0, joined.lastIndexOf(' ', 95))}…` : joined, 640, y + 112 + 20); }
  ctx.textAlign = 'left';
  return y + 118;
}
