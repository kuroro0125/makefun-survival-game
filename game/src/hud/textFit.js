// textFit.js — shared canvas text helpers so no visible string ever clips
// mid-word: wrapText breaks on word boundaries (adding an ellipsis only
// after a whole word), fitFont shrinks a single line until it fits.

export function wrapText(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const wd of words) {
    const trial = cur ? `${cur} ${wd}` : wd;
    if (ctx.measureText(trial).width <= maxWidth || !cur) cur = trial;
    else { lines.push(cur); cur = wd; if (lines.length === maxLines) break; }
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  // If words remain unplaced, mark the last line with an ellipsis after a
  // whole word (never mid-word).
  const placed = lines.join(' ').split(/\s+/).length;
  if (placed < words.length && lines.length) {
    let last = lines[lines.length - 1];
    while (last && ctx.measureText(`${last}…`).width > maxWidth) {
      const cut = last.lastIndexOf(' ');
      if (cut <= 0) break;
      last = last.slice(0, cut);
    }
    lines[lines.length - 1] = `${last}…`;
  }
  return lines;
}

export function fitFont(ctx, text, maxWidth, basePx, minPx, weight = '') {
  let px = basePx;
  const set = () => { ctx.font = `${weight ? `${weight} ` : ''}${px}px sans-serif`; };
  set();
  while (px > minPx && ctx.measureText(String(text)).width > maxWidth) { px -= 0.5; set(); }
  return px;
}
