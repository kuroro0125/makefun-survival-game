// iconArt.js — EMBERFALL's drawn icon set: every item, stat and weather
// mark in the game is a small procedural Canvas picture (log, stone,
// berry cluster, soup bowl, spear, flame, heart, bolt, drop, snowflake),
// drawn in the game's palette. No emoji or glyph font is ever rendered
// for an icon; item data carries no glyph field at all. Icons are drawn
// centred on (x, y) inside `size` px.

function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function logShape(ctx, x, y, s, wood, end) {
  ctx.fillStyle = wood; ctx.fillRect(x - 0.42 * s, y - 0.16 * s, 0.84 * s, 0.32 * s);
  circle(ctx, x + 0.42 * s, y, 0.15 * s, end);
  ctx.strokeStyle = 'rgba(60,35,15,0.7)'; ctx.beginPath(); ctx.arc(x + 0.42 * s, y, 0.08 * s, 0, 7); ctx.stroke();
}
function flameShape(ctx, x, y, s, outer = '#e07a2b', inner = '#ffd76a') {
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(x, y - 0.5 * s);
  ctx.quadraticCurveTo(x + 0.34 * s, y - 0.05 * s, x + 0.26 * s, y + 0.22 * s);
  ctx.quadraticCurveTo(x + 0.18 * s, y + 0.48 * s, x, y + 0.48 * s);
  ctx.quadraticCurveTo(x - 0.18 * s, y + 0.48 * s, x - 0.26 * s, y + 0.22 * s);
  ctx.quadraticCurveTo(x - 0.34 * s, y - 0.05 * s, x, y - 0.5 * s);
  ctx.fill();
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(x, y - 0.12 * s);
  ctx.quadraticCurveTo(x + 0.16 * s, y + 0.14 * s, x + 0.11 * s, y + 0.3 * s);
  ctx.quadraticCurveTo(x + 0.05 * s, y + 0.46 * s, x, y + 0.46 * s);
  ctx.quadraticCurveTo(x - 0.05 * s, y + 0.46 * s, x - 0.11 * s, y + 0.3 * s);
  ctx.quadraticCurveTo(x - 0.16 * s, y + 0.14 * s, x, y - 0.12 * s);
  ctx.fill();
}
function bowlShape(ctx, x, y, s, soup) {
  ctx.fillStyle = soup;
  ctx.beginPath(); ctx.ellipse(x, y - 0.08 * s, 0.4 * s, 0.12 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.moveTo(x - 0.42 * s, y - 0.08 * s); ctx.quadraticCurveTo(x, y + 0.42 * s, x + 0.42 * s, y - 0.08 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,220,200,0.55)'; ctx.beginPath();
  ctx.moveTo(x - 0.12 * s, y - 0.3 * s); ctx.quadraticCurveTo(x - 0.06 * s, y - 0.42 * s, x - 0.12 * s, y - 0.5 * s);
  ctx.moveTo(x + 0.1 * s, y - 0.3 * s); ctx.quadraticCurveTo(x + 0.16 * s, y - 0.42 * s, x + 0.1 * s, y - 0.5 * s); ctx.stroke();
}
function meatShape(ctx, x, y, s, meat) {
  ctx.fillStyle = meat; ctx.beginPath(); ctx.ellipse(x - 0.08 * s, y - 0.05 * s, 0.34 * s, 0.26 * s, -0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e0cc'; ctx.fillRect(x + 0.16 * s, y + 0.08 * s, 0.26 * s, 0.1 * s);
  circle(ctx, x + 0.44 * s, y + 0.04 * s, 0.09 * s, '#e8e0cc'); circle(ctx, x + 0.44 * s, y + 0.2 * s, 0.09 * s, '#e8e0cc');
}
function fishShape(ctx, x, y, s, body) {
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x - 0.05 * s, y, 0.36 * s, 0.18 * s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 0.26 * s, y); ctx.lineTo(x + 0.48 * s, y - 0.2 * s); ctx.lineTo(x + 0.48 * s, y + 0.2 * s); ctx.closePath(); ctx.fill();
  circle(ctx, x - 0.28 * s, y - 0.04 * s, 0.045 * s, '#10222e');
}
function leafSprig(ctx, x, y, s, leaf) {
  ctx.strokeStyle = '#4a6a34'; ctx.lineWidth = Math.max(1.5, s * 0.07);
  ctx.beginPath(); ctx.moveTo(x, y + 0.42 * s); ctx.quadraticCurveTo(x + 0.05 * s, y, x, y - 0.42 * s); ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = leaf;
  for (const [dx, dy, a] of [[-0.2, -0.1, -0.7], [0.2, -0.22, 0.7], [-0.18, -0.32, -0.5], [0.16, 0.08, 0.6]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, 0.17 * s, 0.09 * s, a, 0, 7); ctx.fill();
  }
}

const DRAW = {
  firewood: (c, x, y, s) => { logShape(c, x, y + 0.12 * s, s, '#8a5a2b', '#c9a06a'); logShape(c, x - 0.06 * s, y - 0.18 * s, s * 0.92, '#7a4e24', '#bd955c'); },
  branch: (c, x, y, s) => { c.strokeStyle = '#6a4a26'; c.lineWidth = Math.max(2, s * 0.1); c.beginPath(); c.moveTo(x - 0.4 * s, y + 0.3 * s); c.quadraticCurveTo(x, y - 0.05 * s, x + 0.4 * s, y - 0.32 * s); c.stroke(); c.lineWidth = 1; leafSprig(c, x + 0.18 * s, y - 0.18 * s, s * 0.55, '#5d7a3a'); },
  stone: (c, x, y, s) => { c.fillStyle = '#8d9299'; c.beginPath(); c.ellipse(x, y + 0.05 * s, 0.4 * s, 0.3 * s, -0.15, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(x - 0.12 * s, y - 0.08 * s, 0.16 * s, 0.08 * s, -0.3, 0, 7); c.fill(); },
  flint: (c, x, y, s) => { c.fillStyle = '#4c4f57'; c.beginPath(); c.moveTo(x, y - 0.42 * s); c.lineTo(x + 0.34 * s, y + 0.1 * s); c.lineTo(x + 0.12 * s, y + 0.42 * s); c.lineTo(x - 0.3 * s, y + 0.2 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(220,228,240,0.6)'; c.beginPath(); c.moveTo(x, y - 0.42 * s); c.lineTo(x + 0.05 * s, y + 0.05 * s); c.stroke(); },
  barkfibre: (c, x, y, s) => { c.strokeStyle = '#a9805a'; c.lineWidth = Math.max(1.5, s * 0.08); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x - 0.36 * s, y + i * 0.2 * s); c.quadraticCurveTo(x, y + i * 0.2 * s - 0.14 * s, x + 0.36 * s, y + i * 0.2 * s); c.stroke(); } c.lineWidth = 1; },
  pinecone: (c, x, y, s) => { c.fillStyle = '#7a4a21'; c.beginPath(); c.ellipse(x, y + 0.05 * s, 0.24 * s, 0.38 * s, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,22,8,0.65)'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x - 0.22 * s, y + i * 0.16 * s); c.quadraticCurveTo(x, y + i * 0.16 * s + 0.1 * s, x + 0.22 * s, y + i * 0.16 * s); c.stroke(); } },
  resin: (c, x, y, s) => { circle(c, x, y + 0.05 * s, 0.3 * s, '#d99a2b'); c.fillStyle = 'rgba(255,240,200,0.65)'; c.beginPath(); c.ellipse(x - 0.1 * s, y - 0.08 * s, 0.1 * s, 0.06 * s, -0.4, 0, 7); c.fill(); },
  winterberry: (c, x, y, s) => { leafSprig(c, x - 0.1 * s, y - 0.05 * s, s * 0.7, '#3f7a4d'); for (const [dx, dy] of [[-0.2, 0.12], [0.08, 0.02], [0.26, 0.22], [-0.02, 0.3], [0.18, -0.14]]) circle(c, x + dx * s, y + dy * s, 0.13 * s, '#c22f4d'); circle(c, x + 0.02 * s, y - 0.02 * s, 0.05 * s, 'rgba(255,255,255,0.5)'); },
  frostcap: (c, x, y, s) => { c.fillStyle = '#e8e2d2'; c.fillRect(x - 0.09 * s, y + 0.02 * s, 0.18 * s, 0.32 * s); c.fillStyle = '#9fc6d8'; c.beginPath(); c.arc(x, y + 0.04 * s, 0.4 * s, Math.PI, 0); c.closePath(); c.fill(); circle(c, x - 0.16 * s, y - 0.14 * s, 0.05 * s, 'rgba(255,255,255,0.8)'); circle(c, x + 0.14 * s, y - 0.2 * s, 0.04 * s, 'rgba(255,255,255,0.8)'); },
  bitterherb: (c, x, y, s) => leafSprig(c, x, y, s, '#3f7a4d'),
  wolfmeat: (c, x, y, s) => meatShape(c, x, y, s, '#a03a3a'),
  cookedmeat: (c, x, y, s) => meatShape(c, x, y, s, '#c47a3a'),
  frostfish: (c, x, y, s) => fishShape(c, x, y, s, '#7fb3c8'),
  cookedfish: (c, x, y, s) => { c.strokeStyle = '#8a6a42'; c.lineWidth = Math.max(1.5, s * 0.07); c.beginPath(); c.moveTo(x - 0.46 * s, y + 0.4 * s); c.lineTo(x + 0.42 * s, y - 0.38 * s); c.stroke(); c.lineWidth = 1; fishShape(c, x, y - 0.05 * s, s * 0.85, '#d8a860'); },
  berrysoup: (c, x, y, s) => { bowlShape(c, x, y, s, '#c04a6a'); circle(c, x - 0.12 * s, y - 0.1 * s, 0.07 * s, '#e05a78'); circle(c, x + 0.14 * s, y - 0.08 * s, 0.06 * s, '#e05a78'); },
  frostcapstew: (c, x, y, s) => { bowlShape(c, x, y, s, '#8aa8b8'); c.fillStyle = '#e8f2f8'; c.beginPath(); c.arc(x, y - 0.1 * s, 0.12 * s, Math.PI, 0); c.fill(); },
  herbtea: (c, x, y, s) => { c.fillStyle = '#e8e2d2'; c.beginPath(); c.moveTo(x - 0.34 * s, y - 0.22 * s); c.lineTo(x + 0.34 * s, y - 0.22 * s); c.lineTo(x + 0.26 * s, y + 0.3 * s); c.lineTo(x - 0.26 * s, y + 0.3 * s); c.closePath(); c.fill(); c.fillStyle = '#6a9a5a'; c.fillRect(x - 0.3 * s, y - 0.22 * s, 0.6 * s, 0.12 * s); c.strokeStyle = 'rgba(230,220,200,0.6)'; c.beginPath(); c.moveTo(x, y - 0.36 * s); c.quadraticCurveTo(x + 0.06 * s, y - 0.46 * s, x, y - 0.54 * s); c.stroke(); },
  smokedjerky: (c, x, y, s) => { c.fillStyle = '#8a4a2a'; for (const dx of [-0.2, 0.14]) { c.save(); c.translate(x + dx * s, y); c.rotate(0.18); c.fillRect(-0.11 * s, -0.36 * s, 0.22 * s, 0.72 * s); c.restore(); } c.strokeStyle = 'rgba(50,25,10,0.6)'; c.beginPath(); c.moveTo(x - 0.34 * s, y - 0.4 * s); c.lineTo(x + 0.34 * s, y - 0.4 * s); c.stroke(); },
  salve: (c, x, y, s) => { circle(c, x, y, 0.36 * s, '#e0c060'); c.fillStyle = '#7a5a18'; c.fillRect(x - 0.07 * s, y - 0.22 * s, 0.14 * s, 0.44 * s); c.fillRect(x - 0.22 * s, y - 0.07 * s, 0.44 * s, 0.14 * s); },
  hidepelt: (c, x, y, s) => { c.fillStyle = '#9a7a52'; c.beginPath(); c.moveTo(x - 0.3 * s, y - 0.4 * s); c.lineTo(x + 0.3 * s, y - 0.4 * s); c.lineTo(x + 0.42 * s, y + 0.3 * s); c.lineTo(x + 0.14 * s, y + 0.42 * s); c.lineTo(x - 0.14 * s, y + 0.42 * s); c.lineTo(x - 0.42 * s, y + 0.3 * s); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,240,210,0.25)'; c.fillRect(x - 0.2 * s, y - 0.3 * s, 0.4 * s, 0.14 * s); },
  bone: (c, x, y, s) => { c.strokeStyle = '#e8e0cc'; c.lineWidth = Math.max(2, s * 0.13); c.beginPath(); c.moveTo(x - 0.26 * s, y + 0.26 * s); c.lineTo(x + 0.26 * s, y - 0.26 * s); c.stroke(); c.lineWidth = 1; for (const [dx, dy] of [[-0.32, 0.32], [-0.2, 0.42], [0.32, -0.32], [0.2, -0.42]]) circle(c, x + dx * s, y + dy * s, 0.11 * s, '#e8e0cc'); },
  sinewcord: (c, x, y, s) => { c.strokeStyle = '#c8b088'; c.lineWidth = Math.max(1.5, s * 0.08); c.beginPath(); c.arc(x, y, 0.28 * s, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, 0.15 * s, 0, 7); c.stroke(); c.lineWidth = 1; },
  charcoal: (c, x, y, s) => { c.fillStyle = '#2b2b30'; c.beginPath(); c.ellipse(x - 0.12 * s, y + 0.12 * s, 0.28 * s, 0.2 * s, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 0.16 * s, y - 0.1 * s, 0.24 * s, 0.18 * s, -0.2, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x + 0.05 * s, y - 0.2 * s, 0.12 * s, 0.05 * s); },
  plank: (c, x, y, s) => { c.fillStyle = '#b8894d'; c.save(); c.translate(x, y); c.rotate(-0.12); c.fillRect(-0.44 * s, -0.15 * s, 0.88 * s, 0.3 * s); c.strokeStyle = 'rgba(90,60,25,0.6)'; c.beginPath(); c.moveTo(-0.44 * s, 0); c.lineTo(0.44 * s, 0); c.stroke(); c.restore(); },
  stoneaxe: (c, x, y, s) => { c.strokeStyle = '#8a6a42'; c.lineWidth = Math.max(2, s * 0.11); c.beginPath(); c.moveTo(x - 0.2 * s, y + 0.44 * s); c.lineTo(x + 0.16 * s, y - 0.2 * s); c.stroke(); c.lineWidth = 1; c.fillStyle = '#7a7f87'; c.beginPath(); c.moveTo(x + 0.02 * s, y - 0.42 * s); c.quadraticCurveTo(x + 0.46 * s, y - 0.3 * s, x + 0.4 * s, y + 0.02 * s); c.quadraticCurveTo(x + 0.2 * s, y - 0.08 * s, x + 0.02 * s, y - 0.05 * s); c.closePath(); c.fill(); },
  bonespear: (c, x, y, s) => { c.strokeStyle = '#8a6a42'; c.lineWidth = Math.max(2, s * 0.09); c.beginPath(); c.moveTo(x - 0.34 * s, y + 0.4 * s); c.lineTo(x + 0.22 * s, y - 0.16 * s); c.stroke(); c.lineWidth = 1; c.fillStyle = '#ddd3b8'; c.beginPath(); c.moveTo(x + 0.12 * s, y - 0.08 * s); c.lineTo(x + 0.44 * s, y - 0.46 * s); c.lineTo(x + 0.32 * s, y - 0.05 * s); c.closePath(); c.fill(); },
  torch: (c, x, y, s) => { c.strokeStyle = '#7a4e24'; c.lineWidth = Math.max(2, s * 0.11); c.beginPath(); c.moveTo(x, y + 0.46 * s); c.lineTo(x, y - 0.05 * s); c.stroke(); c.lineWidth = 1; flameShape(c, x, y - 0.22 * s, s * 0.62); },
  furcloak: (c, x, y, s) => { c.fillStyle = '#8a6a4a'; c.beginPath(); c.moveTo(x - 0.14 * s, y - 0.42 * s); c.lineTo(x + 0.14 * s, y - 0.42 * s); c.lineTo(x + 0.4 * s, y + 0.42 * s); c.lineTo(x - 0.4 * s, y + 0.42 * s); c.closePath(); c.fill(); c.fillStyle = '#d8c9a8'; c.fillRect(x - 0.3 * s, y - 0.44 * s, 0.6 * s, 0.12 * s); },
  snowshoes: (c, x, y, s) => { c.strokeStyle = '#a8845c'; c.lineWidth = Math.max(1.5, s * 0.07); for (const dx of [-0.2, 0.2]) { c.beginPath(); c.ellipse(x + dx * s, y, 0.14 * s, 0.4 * s, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + (dx - 0.12) * s, y); c.lineTo(x + (dx + 0.12) * s, y); c.stroke(); } c.lineWidth = 1; },
};

// Draws the icon for an item id, centred at (x, y), roughly `size` px
// across. Unknown ids (structures, recipes without output) get a plain
// knotted-diamond mark in the supplied colour — still drawn, never text.
export function drawItemIcon(ctx, itemId, x, y, size = 24, fallbackColor = '#c9a86a') {
  const fn = DRAW[itemId];
  if (fn) { fn(ctx, x, y, size); return; }
  ctx.fillStyle = fallbackColor;
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.36); ctx.lineTo(x + size * 0.36, y); ctx.lineTo(x, y + size * 0.36); ctx.lineTo(x - size * 0.36, y);
  ctx.closePath(); ctx.fill();
}

// A drawn five-point star (honours wall, best-run mark) — a filled star
// when earned, an outline when not. Never a font glyph.
export function drawStar(ctx, x, y, size = 14, filled = true, color = '#ffcf5c') {
  const s = size / 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? s : s * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) { ctx.fillStyle = color; ctx.fill(); }
  else { ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke(); ctx.lineWidth = 1; }
}

// The hearth flame / ember mark (title screen, fire gauge).
export function drawFlameMark(ctx, x, y, size = 30) { flameShape(ctx, x, y, size); }

// HUD stat marks: heart (health), drumstick-free meat (hunger), flame
// (warmth), bolt (stamina), drop (water) — all drawn shapes.
export function drawStatIcon(ctx, kind, x, y, size = 14) {
  const s = size;
  if (kind === 'hp') {
    ctx.fillStyle = '#e05260';
    ctx.beginPath();
    ctx.moveTo(x, y + 0.42 * s);
    ctx.bezierCurveTo(x - 0.62 * s, y + 0.02 * s, x - 0.42 * s, y - 0.48 * s, x, y - 0.16 * s);
    ctx.bezierCurveTo(x + 0.42 * s, y - 0.48 * s, x + 0.62 * s, y + 0.02 * s, x, y + 0.42 * s);
    ctx.fill();
  } else if (kind === 'hunger') meatShape(ctx, x, y, s * 1.15, '#c47a3a');
  else if (kind === 'warmth') flameShape(ctx, x, y, s * 1.1);
  else if (kind === 'stamina') {
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath();
    ctx.moveTo(x + 0.12 * s, y - 0.5 * s); ctx.lineTo(x - 0.3 * s, y + 0.12 * s); ctx.lineTo(x - 0.02 * s, y + 0.12 * s);
    ctx.lineTo(x - 0.12 * s, y + 0.5 * s); ctx.lineTo(x + 0.3 * s, y - 0.12 * s); ctx.lineTo(x + 0.02 * s, y - 0.12 * s);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'hydration') {
    ctx.fillStyle = '#6fc3e8';
    ctx.beginPath();
    ctx.moveTo(x, y - 0.5 * s);
    ctx.quadraticCurveTo(x + 0.38 * s, y + 0.08 * s, x + 0.3 * s, y + 0.26 * s);
    ctx.quadraticCurveTo(x + 0.2 * s, y + 0.48 * s, x, y + 0.48 * s);
    ctx.quadraticCurveTo(x - 0.2 * s, y + 0.48 * s, x - 0.3 * s, y + 0.26 * s);
    ctx.quadraticCurveTo(x - 0.38 * s, y + 0.08 * s, x, y - 0.5 * s);
    ctx.fill();
  }
}

// A drawn six-arm snowflake (death screen, cold weather mark).
export function drawSnowflake(ctx, x, y, size = 22, color = '#9fd4ff') {
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, size * 0.09);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * size * 0.5, y + dy * size * 0.5); ctx.stroke();
    for (const t of [0.55, 0.8]) {
      const bx = x + dx * size * 0.5 * t, by = y + dy * size * 0.5 * t;
      for (const sgn of [-1, 1]) {
        const ba = a + sgn * 0.7;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ba) * size * 0.16, by + Math.sin(ba) * size * 0.16); ctx.stroke();
      }
    }
  }
  ctx.lineWidth = 1;
}

// Small drawn weather marks for the clock dial, keyed by weather id.
export function drawWeatherMark(ctx, kind, x, y, size = 13) {
  const s = size;
  if (kind === 'snowfall' || kind === 'stormfront') drawSnowflake(ctx, x, y, s, '#cfe2f2');
  else if (kind === 'blizzard') { drawSnowflake(ctx, x, y, s, '#e8f2fc'); ctx.strokeStyle = '#cfe2f2'; ctx.beginPath(); ctx.moveTo(x - s * 0.55, y + s * 0.42); ctx.lineTo(x + s * 0.55, y + s * 0.42); ctx.stroke(); }
  else if (kind === 'whitefog') { ctx.strokeStyle = '#c8d4e4'; ctx.lineWidth = 2; for (const dy of [-0.25, 0.05, 0.35]) { ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + dy * s); ctx.lineTo(x + s * 0.45, y + dy * s); ctx.stroke(); } ctx.lineWidth = 1; }
  else if (kind === 'auroracalm') { ctx.strokeStyle = '#7fe8a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + s * 0.2); ctx.quadraticCurveTo(x, y - s * 0.55, x + s * 0.45, y + s * 0.1); ctx.stroke(); ctx.lineWidth = 1; }
  else if (kind === 'brightthaw') { circle(ctx, x, y, s * 0.26, '#ffd76a'); ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36); ctx.lineTo(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5); ctx.stroke(); } ctx.lineWidth = 1; }
  else { ctx.strokeStyle = '#9fb6cc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, s * 0.3, 0, 7); ctx.stroke(); ctx.lineWidth = 1; }
}
