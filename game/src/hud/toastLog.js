// toastLog.js — the HUD's own event toast feed: noteToast appends a line
// into state.toasts (created lazily, capped at twelve) and drawToasts
// fades the last four down the right side of the screen. It never raises
// events and never touches any other part of state.

import { PALETTE } from '../render/palette.js';
import { wrapText } from './textFit.js';

export function noteToast(state, text) {
  if (!state) return;
  if (!Array.isArray(state.toasts)) state.toasts = [];
  state.toasts.push({ text: String(text), t: performance.now() / 1000 });
  if (state.toasts.length > 12) state.toasts.splice(0, state.toasts.length - 12);
}

export function createToasts() {
  const list = [];
  return {
    push(text) { list.push({ text: String(text), t: performance.now() / 1000 }); if (list.length > 12) list.shift(); },
    draw(ctx) { drawToastList(ctx, list); },
    list,
  };
}

function drawToastList(ctx, list, panelOpen = false) {
  const now = performance.now() / 1000;
  const live = list.filter((e) => now - e.t < 6).slice(-4);
  live.forEach((e, i) => {
    const age = now - e.t;
    const alpha = age < 4.5 ? 1 : Math.max(0, 1 - (age - 4.5) / 1.5);
    // M3: while a right-side panel (craft/build/upgrades, x>=806) is open,
    // the toast stack shifts left of it and narrows, so no toast is ever
    // half-buried behind the panel.
    const y = 150 + i * 46, w = panelOpen ? 210 : 252, x = panelOpen ? 586 : 1014;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.uiBg; ctx.fillRect(x, y, w, 40);
    ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 39);
    ctx.fillStyle = PALETTE.warn; ctx.fillRect(x, y, 3, 40);
    ctx.fillStyle = PALETTE.uiInk; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
    wrapText(ctx, e.text, w - 24, 2).forEach((ln, li) => ctx.fillText(ln, x + 12, y + 16 + li * 14));
    ctx.globalAlpha = 1;
  });
}

export function drawToasts(ctx, state, ui = null) {
  if (!Array.isArray(state?.toasts)) return;
  drawToastList(ctx, state.toasts, !!ui?.panel);
}
