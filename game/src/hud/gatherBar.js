// gatherBar.js — draws the in-world gather progress bar above the keeper
// (F15/F20, split out of main.js): a wide bar on a dark backing plate,
// with the node's name and a percentage, so the work reads clearly even
// over bright snow. Draw only; gathering itself lives in gatherSystem.

import { PALETTE } from '../render/palette.js';
import { NODE_KINDS } from '../data/nodes.js';

export function drawGatherBar(ctx, state, camera) {
  if (!state.gather) return;
  const x = camera.toScreenX(state.player.x), y = camera.toScreenY(state.player.y);
  const k = Math.max(0, Math.min(1, state.gather.t / state.gather.need));
  const name = NODE_KINDS[state.gather.node?.kind]?.name || 'Gathering';
  const label = `${name} — ${Math.round(k * 100)}%`;
  const bw = 118, bh = 13;
  // Dark backing plate behind label + bar.
  ctx.fillStyle = 'rgba(8,11,18,0.82)';
  ctx.fillRect(x - bw / 2 - 6, y - 66, bw + 12, 40);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(x - bw / 2 - 5.5, y - 65.5, bw + 11, 39);
  ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'center';
  ctx.fillText(label, x, y - 52);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - bw / 2, y - 46, bw, bh);
  ctx.fillStyle = PALETTE.warn; ctx.fillRect(x - bw / 2, y - 46, bw * k, bh);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.strokeRect(x - bw / 2 + 0.5, y - 45.5, bw - 1, bh - 1);
  ctx.textAlign = 'left';
}
