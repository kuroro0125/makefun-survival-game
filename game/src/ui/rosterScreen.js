// rosterScreen.js — EMBERFALL's survivor roster screen: the fictional
// keepers who held this cabin in winters before yours, from the roster
// data table, with how each of their stories ended. Reached with T.
import { PALETTE } from '../render/palette.js';
import { ROSTER } from '../extras/roster.js';
import { fitFont } from '../hud/textFit.js';

export function renderRoster(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,22,0.92)'; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(190, 60, 900, 680);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 2; ctx.strokeRect(191, 61, 898, 678); ctx.lineWidth = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px Georgia, serif'; ctx.fillStyle = PALETTE.uiInk;
  ctx.fillText('KEEPERS BEFORE YOU', 640, 116);
  ctx.font = 'italic 13px Georgia, serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText('The cabin was never empty for long. Neither, the valley hopes, will it be now.', 640, 140);
  ctx.textAlign = 'left';
  ROSTER.forEach((r, i) => {
    const y = 196 + i * 62;
    ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(224, y - 24, 832, 48);
    ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(r.name, 244, y - 2);
    ctx.font = '11px monospace'; ctx.fillStyle = PALETTE.warn;
    ctx.fillText(`${r.winters} winter${r.winters === 1 ? '' : 's'} · ${r.result}`, 244, y + 14);
    // F19: shrink-to-fit the whole flavour line — never a mid-word slice.
    ctx.fillStyle = PALETTE.uiMuted;
    const px = fitFont(ctx, r.note, 1056 - 470, 12, 8.5);
    ctx.font = `italic ${px}px Georgia, serif`;
    ctx.fillText(r.note, 470, y + 2);
  });
  ctx.font = '12px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'center';
  ctx.fillText('Esc / T — back', 640, 712);
  ctx.textAlign = 'left';
}
