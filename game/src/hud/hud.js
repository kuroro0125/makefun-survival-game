// hud.js — composes the whole in-play HUD from its parts: stat bars
// top-left, clock dial top-right, fire gauge under the bars, objective
// card top-centre, inventory strip along the bottom, toasts down the
// right, the open craft/build panel centre-right, and a controls hint.
// It draws only; input and panel state belong to main.

import { PALETTE } from '../render/palette.js';
import { drawStatBars } from './statBars.js';
import { drawClockDial } from './clockDial.js';
import { drawFireGauge } from './fireGauge.js';
import { drawInventoryBar } from './inventoryBar.js';
import { drawObjectiveCard } from './objectiveCard.js';
import { drawToasts } from './toastLog.js';
import { drawCraftPanel, drawBuildPanel } from './craftPanel.js';

export function renderHud(ctx, state, ui) {
  drawStatBars(ctx, state);
  drawClockDial(ctx, state);
  drawFireGauge(ctx, state);
  drawObjectiveCard(ctx, state);
  drawInventoryBar(ctx, state);
  if (ui?.panel === 'craft') drawCraftPanel(ctx, state);
  else if (ui?.panel === 'build') drawBuildPanel(ctx, state);
  drawToasts(ctx, state, ui); // offset left whenever a right-side panel is open
  const touch = typeof window !== 'undefined' && 'ontouchstart' in window;
  // M1: the hint strip is radically shortened and right-aligned INSIDE the
  // screen with a hard width cap, wrapping to a second line if needed, and
  // it sits above the pack bar's right end — clear of the centred
  // Keeper's-tip bar (which lives at x≈470, y≈686-708).
  // The strip lives bottom-left, below the mode tag and left of the pack
  // bar — a corner nothing else ever occupies, panel open or not.
  ctx.font = '10.5px sans-serif'; ctx.textAlign = 'left';
  const hintLines = touch
    ? ['Left stick move', 'Buttons: gather / stoke', 'attack / craft / build']
    : ['WASD move · E gather', 'F stoke · Q attack', 'C craft · B build · Z rest'];
  const tw = Math.max(...hintLines.map((ln) => ctx.measureText(ln).width));
  const hx = 10, hy = 744;
  ctx.fillStyle = 'rgba(10,14,22,0.88)'; // F9: solid backing so hints read over snow
  ctx.fillRect(hx - 4, hy - 13, tw + 10, hintLines.length * 14 + 5);
  ctx.fillStyle = PALETTE.uiMuted;
  hintLines.forEach((ln, i) => ctx.fillText(ln, hx, hy + i * 14));
  ctx.textAlign = 'left';
  // Mode tag bottom-left, on its own backed line ABOVE the pack bar so it
  // is never clipped behind it.
  ctx.font = 'bold 10px sans-serif';
  const modeText = state.mode === 'free' ? 'FREE MODE — survive as long as you can' : 'STORY — keep the hearth lit for 14 days';
  const mw = ctx.measureText(modeText).width;
  ctx.fillStyle = 'rgba(10,14,22,0.88)'; ctx.fillRect(8, 800 - 96, mw + 12, 17);
  ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText(modeText, 14, 800 - 84);
}
