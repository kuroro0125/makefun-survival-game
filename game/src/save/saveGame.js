// saveGame.js — EMBERFALL's localStorage progression: the Ledger of
// Keepers (every finished run), the best run, unlocked achievements,
// endings reached, the designated keepsake, settings, and a dawn snapshot
// of the current run that the title screen's Continue restores. One key,
// one JSON object; every read is defensive so a corrupt save never bricks the game.
const KEY = 'emberfall-save';

function blankSave() {
  return { records: [], achievements: [], endings: [], keepsake: null, settings: { sfx: true }, currentRun: null, lastRun: null };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blankSave();
    const parsed = JSON.parse(raw);
    return { ...blankSave(), ...parsed, records: Array.isArray(parsed.records) ? parsed.records : [] };
  } catch { return blankSave(); }
}

export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage full/blocked: play on */ }
}

export function loadRecords() { return loadSave().records; }

export function bestRecord() {
  const records = loadRecords();
  if (!records.length) return null;
  return records.reduce((a, r) => ((r.days || 0) > (a?.days || 0) ? r : a), records[0]);
}

export function lastRecord() {
  const save = loadSave();
  return save.lastRun || (save.records.length ? save.records[save.records.length - 1] : null);
}

export function recordRun(entry) {
  const save = loadSave();
  const rec = { date: new Date().toISOString(), ...entry };
  save.records.push(rec);
  if (save.records.length > 40) save.records.splice(0, save.records.length - 40);
  save.lastRun = rec;
  save.currentRun = null;
  storeSave(save);
  return rec;
}

export function unlockAchievement(id) {
  const save = loadSave();
  if (save.achievements.includes(id)) return false;
  save.achievements.push(id);
  storeSave(save);
  return true;
}

export function hasAchievement(id) { return loadSave().achievements.includes(id); }

export function recordEnding(endingId) {
  const save = loadSave();
  if (!save.endings.includes(endingId)) save.endings.push(endingId);
  storeSave(save);
}

export function setKeepsake(itemId) {
  const save = loadSave();
  save.keepsake = itemId || null;
  storeSave(save);
}

export function getKeepsake() { return loadSave().keepsake; }

export function saveSnapshot(snapshot) {
  const save = loadSave();
  save.currentRun = snapshot;
  storeSave(save);
}

export function loadSnapshot() { return loadSave().currentRun; }
