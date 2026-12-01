// main.js — EMBERFALL's bootstrap and screen state machine: it builds the
// canvas, owns the current run state, wires events to journal / toasts /
// sounds / achievements / the save, runs title → play → death/win →
// records, routes every key and click (panels through the shared
// craftPanel hit-tests), and honours ?shot=, ?seed= and ?selftest=1.
import { createState, serializeState, restoreState } from './sim/createState.js';
import { createCamera } from './engine/camera.js';
import { createInput } from './engine/input.js';
import { startLoop } from './engine/gameLoop.js';
import { updateTime } from './sim/timeSystem.js';
import { updateFire, stokeFire, distToHearth } from './sim/fireSystem.js';
import { updateNeeds } from './sim/needsSystem.js';
import { updatePlayer, playerAttack, useItem, drinkSnow } from './sim/playerSystem.js';
import { updateGather, pushFloater } from './sim/gatherSystem.js';
import { canRest, restUntilDawn, minutesToDawn } from './sim/restSystem.js';
import { NUMBERS } from './data/numbers.js';
import { updateThreats } from './sim/threatSystem.js';
import { checkWinLose } from './sim/winLoseSystem.js';
import { refreshObjectives, startDayObjectives } from './systems/objectives.js';
import { craft } from './systems/crafting.js';
import { placeStructure, hasStructure } from './systems/building.js';
import { buyUpgrade, hasUpgrade } from './systems/upgradeLogic.js';
import { ITEMS } from './data/items.js';
import { renderWorld } from './render/worldRenderer.js';
import { renderHud } from './hud/hud.js';
import { craftPanelHit, buildPanelHit, panelScrollBy, panelRowsTotal } from './hud/craftPanel.js';
import { drawUpgradesPanel, upgradesPanelHit } from './hud/upgradesPanel.js';
import { drawNeedsStrip } from './hud/needsStrip.js';
import { drawGatherBar } from './hud/gatherBar.js';
import { drawTouchButtons } from './hud/touchButtons.js';
import { noteToast } from './hud/toastLog.js';
import { renderTitle } from './ui/titleScreen.js';
import { renderDeath } from './ui/deathScreen.js';
import { renderWin } from './ui/winScreen.js';
import { renderRecords } from './ui/recordsScreen.js';
import { renderAchievements } from './ui/achievementsScreen.js';
import { renderRoster } from './ui/rosterScreen.js';
import { recordEvent } from './meta/journal.js';
import { applyShot } from './meta/shots.js';
import { initSfx } from './audio/sfx.js';
import { initAmbience, updateAmbience } from './audio/ambience.js';
import { updateMusic } from './audio/music.js';
import { updateNatureAudio } from './extras/natureAudio.js';
import { recordRun, saveSnapshot, loadSnapshot, recordEnding, setKeepsake } from './save/saveGame.js';
import { checkDiscovery } from './extras/discovery.js';
import { checkAchievements } from './extras/achievements.js';
import { TIPS, tipFor } from './extras/tips.js';
import { ENDINGS, chooseEnding } from './extras/endings.js';
import { challengeSeedFor, challengeLabel } from './extras/challenge.js';
import { drawSkyGlow } from './extras/skyGlow.js';
import { drawForecastChip } from './extras/forecastChip.js';
import { shouldShowGuide, drawGuidePanel, GUIDE_BOX } from './extras/guidePanel.js';
import { drawResultsBreakdown, drawCompactBreakdown } from './extras/resultsBreakdown.js';
import { drawAutopsy } from './extras/autopsy.js';
import { dangerZones, drawHeatMap } from './extras/heatMap.js';
import { drawCampProps } from './extras/campProps.js';
import { updateWildlife, drawWildlife } from './extras/wildlife.js';
import { runSelftest, drawSelftest } from './sim/selftest.js';
import { PALETTE } from './render/palette.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const errors = [];
window.addEventListener('error', (e) => { errors.push(String(e.message || e)); });

const camera = createCamera();
const input = createInput(canvas);
input.attach();

let screen = 'title';
let lastScreen = 'title';
let fade = 0; // ~300ms screen-transition fade, set on every screen change
let returnScreen = 'title';
let state = createState(Number(params.get('seed')) || 7, 'story');
let ui = { panel: null };
let elapsed = 0;
let tipIndex = 0;
let lastPhotoImg = null;

function gatheredTotal(s) { return Object.values(s.stats?.gathered || {}).reduce((a, b) => a + b, 0); }

function recordFinishedRun(wonGame) {
  if (state.recorded) return;
  state.recorded = true;
  recordRun({
    days: state.day, won: wonGame,
    result: wonGame ? `RESCUED · ${(ENDINGS[state.ending]?.name || 'RESCUE').split(' ')[0]}` : state.cause,
    cause: wonGame ? null : state.cause,
    gathered: gatheredTotal(state), gatheredTotal: gatheredTotal(state),
    crafted: state.stats.crafted || 0, built: state.stats.built || 0,
  });
}

function wireEvents(s) {
  const ev = s.events;
  // F2: achievements are checked the moment the action lands (gather,
  // craft, build, stoke) — not only at dawn — so unlock toasts fire live.
  ev.on('gather', (d) => { recordEvent(s, 'gather', { item: d.item }); checkDiscovery(s); checkAchievements(s); });
  ev.on('craft', (d) => {
    recordEvent(s, 'craft', { item: Object.keys(d.recipe?.gives || {})[0] });
    const gives = Object.keys(d.recipe?.gives || {});
    if (d.recipe?.station === 'hearth' && gives.some((g) => ITEMS[g]?.kind === 'food')) s.stats.cooked = (s.stats.cooked || 0) + 1;
    checkDiscovery(s);
    checkAchievements(s);
  });
  ev.on('build', (d) => { recordEvent(s, 'build', { name: d.structureId }); checkAchievements(s); });
  ev.on('eat', (d) => recordEvent(s, 'eat', { item: d.item }));
  ev.on('stoke', (d) => {
    recordEvent(s, 'stoke', {});
    checkAchievements(s);
    if (d?.item) {
      // M7: the floater shows the ACTUAL fire gained after clamping.
      noteToast(s, `Stoked with ${ITEMS[d.item]?.name || d.item} (+${d.gained ?? ITEMS[d.item]?.fuelValue ?? 0} fire)`);
      pushFloater(s, s.world.hearth.x, s.world.hearth.y - 30, `+${d.gained ?? 0} fire`);
    }
  });
  ev.on('stokeWarn', () => noteToast(s, 'The hearth is nearly full — press F again to stoke anyway.'));
  ev.on('chillGust', (d) => noteToast(s, d.text));
  ev.on('hurt', () => recordEvent(s, 'hurt', {}));
  ev.on('wolfSpawn', () => recordEvent(s, 'wolfSpawn', {}));
  ev.on('wolfDie', (d) => { recordEvent(s, 'wolfDie', { name: d.name }); checkAchievements(s); if (d.drops) for (const [itemId, n] of Object.entries(d.drops)) noteToast(s, `+${n} ${ITEMS[itemId]?.name || itemId}`); });
  ev.on('objectiveDone', (d) => { recordEvent(s, 'objectiveDone', { name: d.text }); noteToast(s, `Objective done: ${d.text}`); });
  ev.on('dayIntro', (d) => noteToast(s, `Day ${d.day} — ${d.text}`.slice(0, 90)));
  ev.on('randomEvent', (d) => { noteToast(s, `${d.name}: ${d.text}`.slice(0, 90)); s.journal.push({ day: s.day, text: `${d.name} — ${d.text}` }); });
  ev.on('discovery', (d) => noteToast(s, `Discovered recipe: ${d.name}!`));
  ev.on('achievement', (d) => noteToast(s, `Achievement unlocked: ${d.name}`));
  ev.on('effect', (d) => noteToast(s, d.id === 'frostbitten' ? 'Frostbitten — your feet slow.' : d.id === 'sprained' ? 'Sprained ankle — you limp.' : 'Feverish — rest by the fire.'));
  ev.on('fireOut', () => noteToast(s, 'THE HEARTH HAS GONE OUT. Stoke it back to life!'));
  ev.on('dawn', () => { try { saveSnapshot(serializeState(s)); } catch { /* snapshot is a courtesy */ } checkAchievements(s); });
  ev.on('newDay', () => checkAchievements(s));
  ev.on('death', () => { recordFinishedRun(false); screen = 'dead'; ui.panel = null; });
  ev.on('win', () => { screen = 'won'; ui.panel = null; checkAchievements(s); });
  ev.on('endingChosen', (d) => { recordEnding(d.ending); recordFinishedRun(true); });
  initSfx(ev, s);
}

function startRun(kind) {
  const mode = kind === 'free' ? 'free' : 'story';
  let seed = Number(params.get('seed')) || 7;
  let challenge = false;
  if (kind === 'challenge') { seed = challengeSeedFor(new Date()); challenge = true; }
  if (kind === 'continue') {
    const snap = loadSnapshot();
    if (snap) {
      try { state = restoreState(snap); wireEvents(state); screen = 'play'; ui = { panel: null }; camera.follow(state); return; } catch { /* fall through to a fresh run */ }
    }
  }
  state = createState(seed, mode);
  state.challenge = challenge;
  wireEvents(state);
  initAmbience(state);
  screen = 'play';
  ui = { panel: null };
  camera.follow(state);
  noteToast(state, challenge ? `Daily challenge — ${challengeLabel(new Date())}. Same valley for everyone today.` : mode === 'free' ? 'Free mode — survive as long as you can.' : 'Day 1 — light nothing; the hearth is lit. Gather wood before dark.');
  if (state.keepsakeApplied) noteToast(state, `Your keepsake came with you: ${ITEMS[state.keepsakeApplied]?.name || state.keepsakeApplied}.`);
}

const api = {
  setMode(m) {
    if (m === 'title') screen = 'title';
    else if (m === 'dead') screen = 'dead';
    else if (m === 'won') screen = 'won';
    else if (m === 'play') screen = 'play';
  },
  startRun(kind) { startRun(kind === 'play' ? 'story' : kind); },
};

function capturePhoto() {
  const url = canvas.toDataURL('image/jpeg', 0.62);
  state.photos.push(url);
  if (state.photos.length > 6) state.photos.shift();
  state.stats.photos = (state.stats.photos || 0) + 1;
  lastPhotoImg = new Image();
  lastPhotoImg.src = url;
  noteToast(state, 'Photo pressed into the journal (this run only).');
  checkAchievements(state);
  return url;
}

function inventoryEntries() { return Object.entries(state.inventory || {}).filter(([, c]) => c > 0); }

// M10: rest until dawn. The fast-forward steps the very same systems the
// live loop runs (player idle), so fire, needs, threats and the clock all
// resolve honestly while the keeper sleeps.
const IDLE_INPUT = { moveVector: () => ({ x: 0, y: 0 }), keys: new Set() };
function restStep(dt) {
  updatePlayer(state, dt, IDLE_INPUT);
  updateGather(state, dt, false);
  updateFire(state, dt);
  updateNeeds(state, dt);
  updateThreats(state, dt);
  updateWildlife(state, dt);
  updateTime(state, dt);
  refreshObjectives(state);
  checkWinLose(state);
}
// F3: rest guard. Resting from the morning asks the fire to span ~22h,
// which it silently cannot — so before resting, project the burn to dawn
// (same modifiers updateFire applies). If the fire would die first, the
// first Z only warns with the projected cost and the hour the fire dies;
// a second Z within 3s rests anyway.
let restArmAt = -99;
function projectedBurnPerMinute(s) {
  let burn = NUMBERS.fireBurnPerMinute;
  if (hasStructure(s, 'hearthring')) burn *= 0.85;
  if (hasUpgrade(s, 'hearthgrate')) burn *= 0.7;
  if (hasUpgrade(s, 'emberheart')) burn *= 0.7;
  return burn;
}
function clockLabel(minuteOfDay) {
  const m = ((Math.round(minuteOfDay) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
function startRest() {
  if (!canRest(state)) { noteToast(state, 'Rest needs the hearth\u2019s glow — or a built bedroll.'); return; }
  const mins = minutesToDawn(state);
  if (mins >= 30 && state.fire.lit) {
    const cost = projectedBurnPerMinute(state) * mins;
    const fireAtDawn = state.fire.level - cost;
    const nowS = performance.now() / 1000;
    if (fireAtDawn <= 0) {
      const dieAt = clockLabel((state.minuteFloat ?? state.minute) + state.fire.level / projectedBurnPerMinute(state));
      if (nowS - restArmAt > 3) {
        restArmAt = nowS;
        noteToast(state, `Resting till dawn costs ~${Math.round(cost)} fire — the fire will die around ${dieAt}. Press Z again to rest anyway.`);
        return;
      }
    } else {
      noteToast(state, `Resting till dawn costs ~${Math.round(cost)} fire — about ${Math.round(fireAtDawn)} left at dawn.`);
    }
    restArmAt = -99;
  }
  const res = restUntilDawn(state, restStep);
  if (!res.rested) { noteToast(state, res.reason === 'nearly-dawn' ? 'Dawn is nearly here — no rest needed.' : 'Too far from rest.'); return; }
  state.restFadeAt = performance.now() / 1000;
  state.events?.emit('uiClick', {});
  if (state.dead || state.won) return;
  // F3: every early wake names its reason.
  noteToast(state, res.wokeEarly
    ? (res.reason === 'threat-wake' ? 'You wake with a start — something is right beside you in the dark!' : 'You wake freezing — the fire is out. Stoke it, quickly!')
    : 'You wake at dawn, stiff and alive.');
}

// Panel exclusivity: opening any panel dismisses the day-1 guide and
// turns the heat map off; turning the heat map on closes any open panel.
function openPanel(name) {
  ui.panel = ui.panel === name ? null : name;
  if (ui.panel) { state.guideDismissed = true; state.heatMap = false; state.events?.emit('uiClick', {}); }
  input.buttonsActive = !ui.panel; // F17: touch buttons yield to panels
}

function handlePlayKeys() {
  const p = input.pressed;
  if (p.has('KeyC')) openPanel('craft');
  if (p.has('KeyB')) openPanel('build');
  if (p.has('KeyU')) openPanel('upgrades');
  if (p.has('Escape')) { ui.panel = null; input.buttonsActive = true; }
  // F1: scroll the open list panel — mouse wheel and ↑/↓ while it is open.
  if (ui.panel === 'craft' || ui.panel === 'build') {
    const kind = ui.panel;
    if (input.wheel) { panelScrollBy(kind, input.wheel * 3, panelRowsTotal(state, kind)); }
    if (p.has('ArrowDown')) panelScrollBy(kind, 1, panelRowsTotal(state, kind));
    if (p.has('ArrowUp')) panelScrollBy(kind, -1, panelRowsTotal(state, kind));
    if (p.has('PageDown')) panelScrollBy(kind, 12, panelRowsTotal(state, kind));
    if (p.has('PageUp')) panelScrollBy(kind, -12, panelRowsTotal(state, kind));
  }
  input.wheel = 0;
  if (p.has('KeyF')) { if (!stokeFire(state)) noteToast(state, distToHearth(state) > 130 ? 'Too far from the hearth to stoke it.' : 'No fuel in the pack to stoke with.'); }
  if (p.has('KeyZ')) startRest();
  if (p.has('KeyQ')) playerAttack(state);
  if (p.has('KeyR')) drinkSnow(state);
  if (p.has('KeyM')) { state.heatMap = !state.heatMap; if (state.heatMap) ui.panel = null; noteToast(state, state.heatMap ? 'Danger heat map on.' : 'Danger heat map off.'); }
  if (p.has('KeyP')) capturePhoto();
  if (p.has('KeyG')) state.guideDismissed = true;
  if (p.has('KeyJ')) { returnScreen = 'play'; screen = 'records'; }
  // Honours and the roster are reachable in play too: V and T (A is
  // move-left in play, so A opens Honours only on the title screen).
  if (p.has('KeyV')) { returnScreen = 'play'; screen = 'achievements'; }
  if (p.has('KeyT')) { returnScreen = 'play'; screen = 'roster'; }
  for (let i = 1; i <= 9; i++) {
    if (p.has(`Digit${i}`)) {
      const entries = inventoryEntries();
      const entry = entries[i - 1];
      if (entry && !useItem(state, entry[0])) noteToast(state, `${ITEMS[entry[0]]?.name || entry[0]} is not for eating.`);
    }
  }
  if (input.mouse.clicked) {
    if (shouldShowGuide(state, screen) && input.mouse.x >= GUIDE_BOX.x && input.mouse.x <= GUIDE_BOX.x + GUIDE_BOX.w && input.mouse.y >= GUIDE_BOX.y && input.mouse.y <= GUIDE_BOX.y + GUIDE_BOX.h) state.guideDismissed = true;
    if (ui.panel === 'craft') {
      const id = craftPanelHit(state, input.mouse.x, input.mouse.y);
      if (id) { if (craft(state, id, state.events)) { noteToast(state, 'Crafted.'); state.events?.emit('uiClick', {}); } else noteToast(state, 'Not ready — check the needs and the station.'); }
    } else if (ui.panel === 'build') {
      const id = buildPanelHit(state, input.mouse.x, input.mouse.y);
      if (id) {
        const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[state.player.facing] || [0, 1];
        const x = state.player.x + dir[0] * 52, y = state.player.y + dir[1] * 52;
        if (placeStructure(state, id, x, y, state.events)) noteToast(state, 'Built. The clearing grows.');
        else noteToast(state, 'Not enough in the pack to build that.');
      }
    } else if (ui.panel === 'upgrades') {
      const u = upgradesPanelHit(state, input.mouse.x, input.mouse.y);
      if (u) {
        if (buyUpgrade(state, u.id, state.events)) { state.stats.upgrades = (state.stats.upgrades || 0) + 1; noteToast(state, `Upgrade: ${u.name}`); checkAchievements(state); }
        else noteToast(state, 'Not enough in the pack for that upgrade.');
      }
    }
  }
}

let selftestReport = null;
if (params.get('selftest') === '1') {
  screen = 'selftest';
  // M11: the selftest plays real runs against the real save — snapshot
  // EVERY localStorage key first and restore them afterwards, so a live
  // session after a selftest shows only genuinely earned progress.
  let savedKeys = null;
  try {
    savedKeys = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); savedKeys[k] = localStorage.getItem(k); }
  } catch { savedKeys = null; }
  try { selftestReport = runSelftest({ capturePhoto: () => canvas.toDataURL('image/jpeg', 0.62) }); }
  catch (err) { selftestReport = { results: [{ name: 'selftest crashed', pass: false, error: String(err && err.message || err) }], passed: 0, total: 1, pass: false }; }
  if (savedKeys) {
    try {
      localStorage.clear();
      for (const [k, v] of Object.entries(savedKeys)) localStorage.setItem(k, v);
    } catch { /* storage unavailable: nothing to restore */ }
  }
  console.log(selftestReport.pass ? 'SELFTEST PASS' : 'SELFTEST FAIL', `${selftestReport.passed}/${selftestReport.total}`);
  for (const r of selftestReport.results) console.log(r.pass ? 'PASS' : 'FAIL', r.name, r.error || '');
}

const shotName = params.get('shot');
if (shotName) {
  wireEvents(state);
  const shotTarget = state;
  applyShot(state, api, shotName);
  // applyShot stages its scene on the state it was handed; startRun swapped
  // in a fresh run state, so transplant the staged scene onto the live one.
  if (shotTarget !== state) Object.assign(state, shotTarget);
  if (shotName === 'play' || shotName === 'night') startDayObjectives(state);
  if (shotName === 'play') ui.panel = 'craft';
  camera.follow(state);
}

function update(dt) {
  elapsed += dt;
  if (screen !== lastScreen) { fade = 1; lastScreen = screen; }
  if (fade > 0) fade = Math.max(0, fade - dt / 0.3);
  updateMusic(state, screen, dt);
  if (Math.floor(elapsed * 2) !== Math.floor((elapsed - dt) * 2)) tipIndex = Math.floor(elapsed / 9);
  if (screen === 'title') {
    updateTime(state, dt * 0.35);
    updateFire(state, dt * 0.35);
    updateWildlife(state, dt);
    state.player.x = state.world.hearth.x - 60; state.player.y = state.world.hearth.y + 30;
    // S3: for the title cover shot, bias the camera so the keeper and
    // the lit hearth stand visible at the title panel's right side
    // instead of hidden behind it at screen centre. (A bias inside the
    // follow target — subtracting from camera.x after follow would
    // accumulate through the lerp and fling the view off the world.)
    camera.biasX = shotName === 'start' ? -330 : 0;
    camera.follow(state);
    if (input.pressed.has('Enter')) startRun('story');
    else if (input.pressed.has('KeyF')) startRun('free');
    else if (input.pressed.has('KeyC')) startRun('challenge');
    else if (input.pressed.has('KeyL')) startRun('continue');
    else if (input.pressed.has('KeyJ')) { returnScreen = 'title'; screen = 'records'; }
    else if (input.pressed.has('KeyA')) { returnScreen = 'title'; screen = 'achievements'; }
    else if (input.pressed.has('KeyT')) { returnScreen = 'title'; screen = 'roster'; }
  } else if (screen === 'play') {
    handlePlayKeys();
    updatePlayer(state, dt, input);
    updateGather(state, dt, input.keys.has('KeyE') || !!state.shotHoldGather);
    updateFire(state, dt);
    updateNeeds(state, dt);
    updateThreats(state, dt);
    updateWildlife(state, dt);
    updateTime(state, dt);
    refreshObjectives(state);
    checkWinLose(state);
    // M6: soft snow footsteps while the keeper moves — sparse and quiet.
    if (state.player.moving) {
      state._stepT = (state._stepT || 0) + dt;
      if (state._stepT >= 0.38) { state._stepT = 0; state.events?.emit('step', {}); }
    } else state._stepT = 0.2;
    camera.follow(state);
    updateAmbience(state, dt);
    updateNatureAudio(state);
  } else if (screen === 'dead') {
    for (let i = 1; i <= 9; i++) {
      if (input.pressed.has(`Digit${i}`)) {
        const entry = inventoryEntries()[i - 1];
        if (entry) { setKeepsake(entry[0]); state.keepsakeChosen = entry[0]; noteToast(state, `Keepsake: ${ITEMS[entry[0]]?.name || entry[0]} will greet the next keeper.`); }
      }
    }
    if (input.pressed.has('KeyR') || input.pressed.has('Enter')) startRun(state.freeMode ? 'free' : 'story');
    else if (input.pressed.has('KeyJ')) { returnScreen = 'dead'; screen = 'records'; }
  } else if (screen === 'won') {
    const opts = state.endingOptions && state.endingOptions.length ? state.endingOptions : ['rescue'];
    for (let i = 0; i < opts.length; i++) {
      if (input.pressed.has(`Digit${i + 1}`) && !state.ending) chooseEnding(state, opts[i]);
    }
    if (input.pressed.has('KeyF')) {
      if (!state.recorded) { state.ending = state.ending || 'rescue'; recordEnding(state.ending); recordFinishedRun(true); }
      state.won = false; state.freeMode = true; state.mode = 'free'; screen = 'play';
      noteToast(state, 'Free mode — the valley is yours now.');
    } else if (input.pressed.has('Enter')) {
      if (!state.recorded) { state.ending = state.ending || 'rescue'; recordEnding(state.ending); recordFinishedRun(true); }
      startRun('story');
    }
  } else if (screen === 'records' || screen === 'achievements' || screen === 'roster') {
    if (input.pressed.has('Escape') || input.pressed.has('KeyJ') || input.pressed.has('KeyA') || input.pressed.has('KeyV') || input.pressed.has('KeyT')) screen = returnScreen;
    if (input.pressed.has('Enter') && screen === 'records' && returnScreen === 'title') startRun('story');
  }
  input.endFrame();
  if (statusEl) statusEl.textContent = `EMBERFALL mode=${screen} day=${state.day} minute=${state.minute} fire=${Math.round(state.fire.level)} lit=${state.fire.lit} hp=${Math.round(state.player.hp)} inv=${inventoryEntries().length} threats=${state.threats.length} errors=${errors.length}${selftestReport ? ` selftest=${selftestReport.pass ? 'PASS' : 'FAIL'} ${selftestReport.passed}/${selftestReport.total}` : ''}`;
  window.__emberfall = { screen, state, errors, selftest: selftestReport, ui, input };
}

function render() {
  if (screen === 'selftest') { if (selftestReport) drawSelftest(ctx, selftestReport); return; }
  renderWorld(ctx, state, camera);
  drawCampProps(ctx, state, camera);
  drawWildlife(ctx, state, camera);
  drawSkyGlow(ctx, state, elapsed);
  if (screen === 'play') {
    if (state.heatMap) drawHeatMap(ctx, state, camera);
    renderHud(ctx, state, ui);
    drawForecastChip(ctx, state);
    drawNeedsStrip(ctx, state);
    drawGatherBar(ctx, state, camera);
    drawTouchButtons(ctx, input);
    if (ui.panel === 'upgrades') drawUpgradesPanel(ctx, state);
    if (ui.panel) {
      ctx.font = 'italic 12px Georgia, serif'; ctx.fillStyle = PALETTE.uiInk; ctx.textAlign = 'center';
      const tip = `Keeper\u2019s tip: ${tipFor(tipIndex + state.day)}`;
      const tw = ctx.measureText(tip).width;
      const tipCx = 470; // left of the open panel, clear of the controls hint
      ctx.fillStyle = 'rgba(10,14,22,0.9)'; ctx.fillRect(tipCx - tw / 2 - 10, 686, tw + 20, 22);
      ctx.fillStyle = PALETTE.uiInk;
      ctx.fillText(tip, tipCx, 701);
      ctx.textAlign = 'left';
    }
    if (shouldShowGuide(state, screen)) drawGuidePanel(ctx, state);
    // M10: the "Resting…" fade — a dark veil that lifts just after a rest.
    if (state.restFadeAt != null) {
      const age = performance.now() / 1000 - state.restFadeAt;
      if (age < 1.4) {
        ctx.fillStyle = `rgba(4,6,14,${(0.82 * (1 - age / 1.4)).toFixed(3)})`; ctx.fillRect(0, 0, 1280, 800);
        ctx.font = 'italic 22px Georgia, serif'; ctx.fillStyle = '#c8d4e4'; ctx.textAlign = 'center';
        ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
        ctx.fillText('Resting…', 640, 396);
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
      }
    }
  } else if (screen === 'title') {
    renderTitle(ctx, state);
    // F9: the three footer lines live on one navy backing band, stacked
    // with clear spacing — never overlapping, never floating over snow.
    ctx.fillStyle = 'rgba(7,11,20,0.92)'; ctx.fillRect(0, 652, 1280, 148);
    ctx.strokeStyle = PALETTE.uiBorder; ctx.beginPath(); ctx.moveTo(0, 652.5); ctx.lineTo(1280, 652.5); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '13px sans-serif'; ctx.fillStyle = '#ffd9a0';
    ctx.fillText(`Today\u2019s Challenge: ${challengeLabel(new Date())} — start it with C above`, 640, 684);
    ctx.font = '11.5px sans-serif'; ctx.fillStyle = PALETTE.uiInk;
    ctx.fillText('In play: C craft · B build · U upgrades · M heat map · P photo · V honours · T keepers · J records · Z rest', 640, 712);
    ctx.font = '11px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
    ctx.fillText('On this screen: Enter story · F free mode · C challenge · A honours · T keepers · J records · L continue', 640, 738);
    ctx.textAlign = 'left';
  } else if (screen === 'dead') {
    renderDeath(ctx, state);
    drawAutopsy(ctx, state, 580);
    drawCompactBreakdown(ctx, state, 690);
    ctx.font = '12px sans-serif'; ctx.fillStyle = PALETTE.warn; ctx.textAlign = 'center';
    ctx.fillText(state.keepsakeChosen ? `Keepsake set: ${ITEMS[state.keepsakeChosen]?.name || state.keepsakeChosen} — it will greet the next keeper.` : 'Name a keepsake for the next keeper: press 1–9 for a pack item.', 640, 534);
    ctx.textAlign = 'left';
  } else if (screen === 'won') {
    renderWin(ctx, state);
    drawResultsBreakdown(ctx, state, 500);
    const opts = state.endingOptions && state.endingOptions.length ? state.endingOptions : ['rescue'];
    ctx.textAlign = 'center';
    if (!state.ending) {
      ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#2a2118';
      ctx.fillText(`Choose your ending: ${opts.map((o, i) => `${i + 1} — ${ENDINGS[o].name}`).join('   ·   ')}`, 640, 676);
    } else {
      ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#2a2118';
      ctx.fillText(ENDINGS[state.ending].name, 640, 668);
      ctx.font = '12px Georgia, serif';
      const words = ENDINGS[state.ending].text.split(' '); const lines = [''];
      for (const wd of words) { if ((lines[lines.length - 1] + ' ' + wd).length > 92) lines.push(wd); else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + wd; }
      lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 640, 690 + i * 16));
    }
    ctx.textAlign = 'left';
  } else if (screen === 'records') {
    renderRecords(ctx, state);
    if (state.photos && state.photos.length && lastPhotoImg && lastPhotoImg.complete) {
      ctx.drawImage(lastPhotoImg, 896, 556, 160, 100);
      ctx.strokeStyle = PALETTE.uiBorder; ctx.strokeRect(896.5, 556.5, 159, 99);
      ctx.font = '10px sans-serif'; ctx.fillStyle = PALETTE.uiMuted;
      ctx.fillText('LAST PHOTO — this run only (P)', 896, 672);
    }
  } else if (screen === 'achievements') {
    renderAchievements(ctx, state);
  } else if (screen === 'roster') {
    renderRoster(ctx, state);
  }
  if (fade > 0) { ctx.fillStyle = `rgba(4,6,12,${(fade * 0.9).toFixed(3)})`; ctx.fillRect(0, 0, 1280, 800); }
}

if (screen !== 'selftest' && !shotName) wireEvents(state);
startLoop(update, render);
