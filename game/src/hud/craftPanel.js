// craftPanel.js — draws the crafting and building panels (recipe and
// structure lists with have/need colours and station tags) and exports
// hit-tests that share the exact same layout constants AND the same
// scroll offset, so a click always lands on the row it visually points
// at. F1: the list scrolls (mouse wheel, ArrowUp/ArrowDown while open,
// and the drawn scrollbar / arrow indicators) — with 22 recipes and only
// 12 visible rows, nothing is unreachable. It never crafts or builds.

import { PALETTE } from '../render/palette.js';
import { RECIPES } from '../data/recipes.js';
import { STRUCTURES } from '../data/structures.js';
import { ITEMS } from '../data/items.js';
import { countItem } from '../systems/inventory.js';
import { canCraft, recipeById } from '../systems/crafting.js';
import { canPlace } from '../systems/building.js';
import { visibleRecipes } from '../extras/discovery.js';
import { drawItemIcon } from '../render/iconArt.js';

export const PANEL = { x: 866, y: 150, w: 400, rowH: 44, headH: 40, maxRows: 12 };
const PANEL_BG = 'rgba(13,18,28,0.97)'; // F12: near-opaque, no world bleed-through

// One scroll offset per panel kind, shared by draw + hit-test.
const scroll = { craft: 0, build: 0 };
export function panelScroll(kind) { return scroll[kind] || 0; }
export function panelScrollBy(kind, delta, totalRows) {
  const max = Math.max(0, (totalRows || 0) - PANEL.maxRows);
  scroll[kind] = Math.max(0, Math.min(max, (scroll[kind] || 0) + delta));
  return scroll[kind];
}
export function panelRowsTotal(state, kind) {
  return kind === 'craft' ? rowsOf(visibleRecipes(state)).length : rowsOf(STRUCTURES).length;
}
function clampScroll(kind, totalRows) {
  const max = Math.max(0, totalRows - PANEL.maxRows);
  scroll[kind] = Math.max(0, Math.min(max, scroll[kind] || 0));
  return scroll[kind];
}

function rowsOf(table) {
  return Array.isArray(table) ? table.map((r) => [r.id, r]) : Object.entries(table || {});
}
function needsOf(entry) { return entry.needs || entry.cost || entry.requires || {}; }
function givesText(entry) {
  if (entry.gives) return Object.entries(entry.gives).map(([k, v]) => `${ITEMS[k]?.name || k} ×${v}`).join(', ');
  if (entry.output) return `${ITEMS[entry.output]?.name || entry.output} ×${entry.count || 1}`;
  return entry.name || '';
}
function triangle(ctx, cx, cy, s, up, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (up) { ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s, cy + s); ctx.lineTo(cx - s, cy + s); }
  else { ctx.moveTo(cx, cy + s); ctx.lineTo(cx + s, cy - s); ctx.lineTo(cx - s, cy - s); }
  ctx.closePath(); ctx.fill();
}

function drawPanel(ctx, state, kind, title, rows, checkFn) {
  const { x, y, w, rowH, headH, maxRows } = PANEL;
  const off = clampScroll(kind, rows.length);
  const shown = rows.slice(off, off + maxRows);
  const overflow = rows.length > maxRows;
  const h = headH + shown.length * rowH + 10;
  ctx.fillStyle = PANEL_BG; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.uiBorder; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.lineWidth = 1;
  ctx.fillStyle = PALETTE.uiInk; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(title, x + 14, y + 26);
  ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
  ctx.fillText(overflow ? 'click a ready row · wheel/↑↓ scrolls' : 'click a ready row · Esc closes', x + 118, y + 26);
  shown.forEach(([id, entry], i) => {
    const ry = y + headH + i * rowH;
    let ok = false; try { ok = !!checkFn(state, id); } catch { ok = false; }
    ctx.fillStyle = ok ? 'rgba(255,190,90,0.13)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(x + 8, ry, w - 16, rowH - 5);
    ctx.strokeStyle = ok ? PALETTE.warn : 'rgba(255,255,255,0.14)'; ctx.strokeRect(x + 8.5, ry + 0.5, w - 17, rowH - 6);
    // Drawn icon of what the row makes (first given item), never a glyph.
    const iconId = entry.gives ? Object.keys(entry.gives)[0] : (entry.output || id);
    drawItemIcon(ctx, iconId, x + 25, ry + 19, 20, entry.color || PALETTE.uiInk);
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText(entry.name || id, x + 40, ry + 16);
    ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    const gives = givesText(entry);
    ctx.fillText(gives.length > 34 ? `${gives.slice(0, gives.lastIndexOf(' ', 33))}…` : gives, x + 40, ry + 31);
    if (entry.station) { ctx.fillStyle = PALETTE.warn; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'right'; ctx.fillText(`@${entry.station}`, x + w - 22, ry + 14); ctx.textAlign = 'left'; }
    // Needs with have/need colours. F19: the whole needs string is shrunk
    // to fit its slot (fitFont), so the @station tag and later needs are
    // never clipped mid-item.
    const needs = Object.entries(needsOf(entry));
    if (needs.length) {
      const parts = needs.map(([itemId, need]) => ({ label: `${ITEMS[itemId]?.name || itemId} ${countItem(state, itemId)}/${need}  `, ok: countItem(state, itemId) >= need }));
      ctx.font = '9px monospace';
      const totalW = parts.reduce((a, p) => a + ctx.measureText(p.label).width, 0);
      const availW = (x + w - 66) - (x + 196);
      const scale = totalW > availW ? Math.max(0.62, availW / totalW) : 1;
      ctx.font = `${Math.round(9 * scale * 2) / 2}px monospace`;
      let nx = x + 196;
      for (const p of parts) { ctx.fillStyle = p.ok ? PALETTE.good : PALETTE.bad; ctx.fillText(p.label, nx, ry + 27); nx += ctx.measureText(p.label).width; }
    }
    if (ok) { ctx.fillStyle = PALETTE.good; ctx.font = 'bold 10px sans-serif'; ctx.fillText('READY', x + w - 52, ry + 31); }
  });
  if (overflow) {
    // Scrollbar on the panel's right edge + more indicators (F1).
    const trackX = x + w - 13, trackY = y + headH, trackH = shown.length * rowH - 5;
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(trackX, trackY, 5, trackH);
    const thumbH = Math.max(24, trackH * (maxRows / rows.length));
    const thumbY = trackY + (trackH - thumbH) * (rows.length - maxRows === 0 ? 0 : off / (rows.length - maxRows));
    ctx.fillStyle = PALETTE.warn; ctx.fillRect(trackX, thumbY, 5, thumbH);
    if (off > 0) triangle(ctx, x + w - 24, y + headH - 8, 5, true, PALETTE.warn);
    if (off + maxRows < rows.length) triangle(ctx, x + w - 24, y + h - 4, 5, false, PALETTE.warn);
    ctx.font = '9px sans-serif'; ctx.fillStyle = PALETTE.uiMuted; ctx.textAlign = 'right';
    ctx.fillText(`${off + 1}–${off + shown.length} of ${rows.length}`, x + w - 34, y + 26);
    ctx.textAlign = 'left';
  }
  return h;
}

export function drawCraftPanel(ctx, state) { return drawPanel(ctx, state, 'craft', 'CRAFTING', rowsOf(visibleRecipes(state)), (s, id) => canCraft(s, recipeById(id))); }
export function drawBuildPanel(ctx, state) { return drawPanel(ctx, state, 'build', 'BUILDING', rowsOf(STRUCTURES), (s, id) => canPlace(s, id)); }

function hit(kind, rows, mx, my) {
  const { x, y, w, rowH, headH, maxRows } = PANEL;
  if (mx < x || mx > x + w || my < y + headH) return null;
  const off = clampScroll(kind, rows.length);
  const idx = Math.floor((my - y - headH) / rowH);
  const shown = rows.slice(off, off + maxRows);
  if (idx < 0 || idx >= shown.length) return null;
  return shown[idx][0];
}
export function craftPanelHit(state, mx, my) { return hit('craft', rowsOf(visibleRecipes(state)), mx, my); }
export function buildPanelHit(state, mx, my) { return hit('build', rowsOf(STRUCTURES), mx, my); }
// Test/debug surface: the row a point maps to, plus scroll controls.
export function panelHitAt(kind, state, mx, my) { return kind === 'craft' ? craftPanelHit(state, mx, my) : buildPanelHit(state, mx, my); }
