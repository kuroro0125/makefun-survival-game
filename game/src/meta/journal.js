// journal.js — the keeper's journal: turns run events into dated lines
// from the text templates, appends an end-of-day summary built from the
// run's coldest and hungriest moments, and diagnoses a death from the
// recorded facts. It never alters stats, inventory or the fire itself.

import { TEXTS } from '../data/texts.js';
import { ITEMS } from '../data/items.js';

function fill(tpl, detail) {
  let out = String(tpl || '');
  const d = detail || {};
  const itemName = d.item ? (ITEMS[d.item]?.name || d.item) : (d.itemName || '');
  out = out.replaceAll('{item}', itemName).replaceAll('{name}', d.name || itemName || '')
    .replaceAll('{day}', String(d.day ?? '')).replaceAll('{count}', String(d.count ?? ''))
    .replaceAll('{kind}', d.kind || '').replaceAll('{text}', d.text || '');
  return out;
}

export function recordEvent(state, kind, detail) {
  if (!state) return;
  if (!Array.isArray(state.journal)) state.journal = [];
  const templates = TEXTS.journalLines || {};
  let tpl = templates[kind];
  if (Array.isArray(tpl)) tpl = tpl[Math.floor(Math.random() * tpl.length)];
  if (!tpl) tpl = templates.default || '{text}';
  const text = fill(tpl, { ...(detail || {}), day: state.day });
  if (text.trim()) state.journal.push({ day: state.day || 1, text });
  if (state.journal.length > 200) state.journal.splice(0, state.journal.length - 200);
}

export function pushDaySummary(state) {
  if (!state) return;
  if (!Array.isArray(state.journal)) state.journal = [];
  const s = state.stats || {};
  const cold = s.minWarmth != null ? Math.round(s.minWarmth) : 100;
  const belly = s.minHunger != null ? Math.round(s.minHunger) : 100;
  const gathered = Object.values(s.gathered || {}).reduce((a, b) => a + b, 0);
  const text = `Day ${state.day} closed — coldest moment ${cold}°, lowest belly ${belly}%. Gathered ${gathered} so far, the fire still burns.`;
  state.journal.push({ day: state.day || 1, text });
  if (state.journal.length > 200) state.journal.splice(0, state.journal.length - 200);
}

export function diagnoseCause(state) {
  const cause = state?.cause || 'cold';
  const entry = (TEXTS.causes || {})[cause] || {};
  const title = typeof entry === 'string' ? entry : (entry.title || 'THE FIRE WENT OUT');
  let text = typeof entry === 'string' ? '' : (entry.text || entry.diagnosis || '');
  const s = state?.stats || {};
  const facts = [];
  facts.push(`The run lasted ${state?.day || 1} day${(state?.day || 1) === 1 ? '' : 's'}.`);
  if (s.minWarmth != null) facts.push(`Coldest the keeper ever got: ${Math.round(s.minWarmth)}% warmth.`);
  if (s.minHunger != null) facts.push(`Hungriest moment: ${Math.round(s.minHunger)}% in the belly.`);
  facts.push(`When it ended, the hearth stood at ${Math.round(state?.fire?.level || 0)}%${state?.fire?.lit ? '' : ' and dark'}.`);
  if ((s.nights || 0) > 0) facts.push(`${s.nights} night${s.nights === 1 ? '' : 's'} were seen through.`);
  if (!text) text = facts.join(' ');
  else text = `${text} ${facts.join(' ')}`;
  return { title, text };
}
