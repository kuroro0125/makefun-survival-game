// gatherSystem.js — EMBERFALL's gathering: stand by a node, hold E, and a
// timed work bar (sped by the node's tool and a sharp edge) fills; on
// completion the node's yields are rolled on the run's rng into the pack,
// the node depletes, and its regrow day is set from the node table.
import { NODE_KINDS } from '../data/nodes.js';
import { ITEMS } from '../data/items.js';
import { NUMBERS } from '../data/numbers.js';
import { addItem, countItem } from '../systems/inventory.js';
import { hasUpgrade } from '../systems/upgradeLogic.js';

export function nearestNode(state, range = NUMBERS.gatherRange) {
  let best = null, bestD = range;
  for (const n of state.nodes || []) {
    if ((n.amount ?? 0) <= 0) continue;
    const d = Math.hypot(n.x - state.player.x, n.y - state.player.y);
    if (d < bestD) { best = n; bestD = d; }
  }
  return best;
}

export function gatherDuration(state, node) {
  const def = NODE_KINDS[node.kind] || { seconds: 3 };
  let seconds = def.seconds || 3;
  if (def.toolBonus && countItem(state, def.toolBonus) > 0) seconds *= NUMBERS.gatherToolFactor;
  if (hasUpgrade(state, 'sharpedge')) seconds *= NUMBERS.sharpEdgeFactor;
  return seconds;
}

export function completeGather(state, node) {
  const def = NODE_KINDS[node.kind];
  if (!def) return {};
  const got = {};
  for (const [itemId, [lo, hi]] of Object.entries(def.yields)) {
    const n = state.rng.int(lo, hi);
    if (n > 0) { addItem(state, itemId, n); got[itemId] = n; }
  }
  node.amount = Math.max(0, (node.amount ?? 1) - 1);
  if (node.amount <= 0) node.regrowDay = state.day + (def.regrowDays || 3);
  if (!state.stats.gathered) state.stats.gathered = {};
  for (const [itemId, n] of Object.entries(got)) {
    state.stats.gathered[itemId] = (state.stats.gathered[itemId] || 0) + n;
    state.events?.emit('gather', { item: itemId, count: n, nodeKind: node.kind });
  }
  if (!state.stats.nodesVisited) state.stats.nodesVisited = {};
  state.stats.nodesVisited[node.kind] = true;
  state.player.action = 'gather'; state.player.actionT = 0.3;
  // One gather sound per completion, however many item types it yielded.
  state.events?.emit('gatherDone', { items: got, nodeKind: node.kind });
  return got;
}

export function pushFloater(state, x, y, text) {
  if (!Array.isArray(state.floaters)) state.floaters = [];
  state.floaters.push({ x, y, text, t: performance.now() / 1000 });
  if (state.floaters.length > 8) state.floaters.shift();
}

// Which work sound a node kind makes while it is being gathered (M6).
export function gatherWorkKind(nodeKind) {
  if (['pinetree', 'deadfall', 'resinpine', 'driftwood'].includes(nodeKind)) return 'chop';
  if (['stonescatter', 'coalseam'].includes(nodeKind)) return 'scrape';
  return 'rustle';
}

export function updateGather(state, dt, holding) {
  if (state.dead || state.won) { state.gather = null; state.gatherResume = null; return; }
  const nowS = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  const node = holding ? nearestNode(state) : null;
  if (!node) {
    // M8: leaving the node (or releasing E) no longer erases progress at
    // once — the partial work is kept for ~3s and the same node resumes
    // from it; the progress ring fades over the grace window.
    if (state.gather && state.gather.t > 0) {
      state.gatherResume = { node: state.gather.node, t: state.gather.t, need: state.gather.need, at: nowS };
    }
    state.gather = null;
    return;
  }
  if (!state.gather || state.gather.node !== node) {
    const res = state.gatherResume;
    const resumed = res && res.node === node && nowS - res.at <= 3;
    state.gather = { node, t: resumed ? res.t : 0, need: gatherDuration(state, node), tickT: 0 };
    if (resumed) state.gatherResume = null;
  }
  state.gather.t += dt;
  // M6: per-node work sounds tied to progress — a tick every ~0.45s of
  // work, throttled in the sfx layer too.
  state.gather.tickT = (state.gather.tickT || 0) + dt;
  if (state.gather.tickT >= 0.45) {
    state.gather.tickT = 0;
    state.events?.emit('gatherTick', { kind: gatherWorkKind(node.kind), nodeKind: node.kind });
  }
  if (state.gather.t >= state.gather.need) {
    const got = completeGather(state, node);
    // The reward moment, made visible: one floating "+N item" per gain.
    let i = 0;
    for (const [itemId, n] of Object.entries(got)) {
      pushFloater(state, node.x, node.y - 14 - i * 16, `+${n} ${ITEMS[itemId]?.name || itemId}`);
      i++;
    }
    state.gather = null;
    state.gatherResume = null;
  }
}
