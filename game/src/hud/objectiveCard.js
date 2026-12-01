// objectiveCard.js — draws the top-centre objective card: the day title,
// the current objective text, its live progress, and a DONE stamp once
// complete. Progress is read from the objectives system; this module
// never completes, advances or rewrites an objective.

import { PALETTE } from '../render/palette.js';
import { objectiveProgress } from '../systems/objectives.js';
import { fitFont } from './textFit.js';

export const OBJ_PANEL = { x: 440, y: 14, w: 400, h: 74 };

export function drawObjectiveCard(ctx, state) {
  const { x, y, w, h } = OBJ_PANEL;
  const obj = state.objectives || {};
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = obj.done ? PALETTE.good : PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.textAlign = 'center';
  ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText(`— DAY ${state.day || 1} · OBJECTIVE —`, x + w / 2, y + 16);
  ctx.fillStyle = PALETTE.uiInk;
  const text = obj.text || 'Keep the hearth lit.';
  fitFont(ctx, text, w - 24, 13, 9, 'bold');
  ctx.fillText(text, x + w / 2, y + 36);
  let prog = null; try { prog = objectiveProgress(state); } catch { prog = null; }
  if (prog && typeof prog === 'object' && prog.need) {
    const have = Math.min(prog.need, prog.have || 0);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + 70, y + 48, w - 140, 9);
    ctx.fillStyle = PALETTE.warn; ctx.fillRect(x + 70, y + 48, (w - 140) * have / prog.need, 9);
    ctx.font = '10px monospace'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText(`${have} / ${prog.need}`, x + w / 2, y + 68);
  } else if (typeof prog === 'string') {
    ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.fillText(prog, x + w / 2, y + 62);
  }
  if (obj.done) {
    ctx.save(); ctx.translate(x + w - 44, y + 20); ctx.rotate(-0.22);
    ctx.strokeStyle = PALETTE.good; ctx.lineWidth = 2; ctx.strokeRect(-26, -11, 52, 22);
    ctx.fillStyle = PALETTE.good; ctx.font = 'bold 13px sans-serif'; ctx.fillText('DONE', 0, 5);
    ctx.restore(); ctx.lineWidth = 1;
  }
  ctx.textAlign = 'left';
}
