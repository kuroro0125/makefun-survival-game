// guidePanel.js — EMBERFALL's day-1 guide: a dismissible overlay that
// tells a first-time keeper the goal, the keys, and the first three things
// to do, in the game's own hearth vocabulary. It shows only on day 1 of a
// story run until dismissed; shouldShowGuide is the testable contract.
// The panel is DOCKED compactly in the bottom-left corner, above the pack
// bar, so the keeper and the world stay visible while it is up.
export function shouldShowGuide(state, screenMode) {
  return screenMode === 'play' && !state.freeMode && state.day === 1 && !state.guideDismissed && !state.dead;
}

export const GUIDE_BOX = { x: 14, y: 548, w: 448, h: 168 };

export function drawGuidePanel(ctx, state) {
  const { x, y, w, h } = GUIDE_BOX;
  ctx.fillStyle = 'rgba(12,17,28,0.92)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.lineWidth = 1;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('KEEP THE HEARTH LIT — a keeper\u2019s first day', x + 16, y + 26);
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#f2e8d5';
  ctx.fillText('Survive 14 days of winter. If the hearth dies, the cold comes in.', x + 16, y + 46);
  const lines = [
    '1.  Walk with WASD. Hold E by a pine or deadfall to gather wood.',
    '2.  Stand at the hearth and press F to stoke it. Z rests to dawn.',
    '3.  Eat from the pack with number keys. Craft C, build B.',
    '4.  Watch the fire gauge and the forecast. Night brings wolves.',
    '5.  Q swings your tool. A stone axe speeds wood gathers.',
  ];
  ctx.font = '11.5px sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, x + 16, y + 68 + i * 17));
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#ffcf5c';
  ctx.fillText('G puts this away · V honours · T keepers · J journal', x + 16, y + h - 10);
  ctx.textAlign = 'left';
}
