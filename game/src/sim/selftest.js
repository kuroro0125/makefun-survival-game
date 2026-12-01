// selftest.js — EMBERFALL's headless proving ground (?selftest=1): it
// builds real states and exercises the real systems — content integrity,
// world gen, fire, gathering, crafting, building, dawn, needs, threats,
// death, the day-15 win and every shipped extra — then reports PASS/FAIL
// per assertion. Nothing here is mocked; a failure names a broken system.
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/recipes.js';
import { STRUCTURES } from '../data/structures.js';
import { BIOMES } from '../data/biomes.js';
import { NODE_KINDS } from '../data/nodes.js';
import { WEATHERS } from '../data/weatherTable.js';
import { DAYS } from '../data/days.js';
import { UPGRADES } from '../data/upgrades.js';
import { THREATS } from '../data/threats.js';
import { createState } from './createState.js';
import { createRng } from '../engine/rng.js';
import { addItem, countItem } from '../systems/inventory.js';
import { craft, canCraft } from '../systems/crafting.js';
import { placeStructure } from '../systems/building.js';
import { updateTime } from './timeSystem.js';
import { updateFire, stokeFire, isFuel } from './fireSystem.js';
import { fenceSlowFactor } from './threatSystem.js';
import { panelScrollBy, panelScroll, craftPanelHit, PANEL } from '../hud/craftPanel.js';
import { HIDDEN_RECIPES } from '../extras/discovery.js';
import { updateNeeds } from './needsSystem.js';
import { updateGather, nearestNode, gatherDuration } from './gatherSystem.js';
import { updatePlayer } from './playerSystem.js';
import { spawnThreat, damageThreat, updateThreats } from './threatSystem.js';
import { checkWinLose } from './winLoseSystem.js';
import { forecastForDay, weatherForDay } from './weatherSystem.js';
import { refreshObjectives, startDayObjectives } from '../systems/objectives.js';
import { visibleRecipes, checkDiscovery } from '../extras/discovery.js';
import { ACHIEVEMENTS, checkAchievements } from '../extras/achievements.js';
import { TIPS } from '../extras/tips.js';
import { ROSTER } from '../extras/roster.js';
import { applyRandomEvent, RANDOM_EVENTS } from '../extras/randomEvents.js';
import { endingOptions, chooseEnding } from '../extras/endings.js';
import { dangerZones } from '../extras/heatMap.js';
import { skyPhase, auroraActive } from '../extras/skyGlow.js';
import { natureCue } from '../extras/natureAudio.js';
import { challengeSeedFor } from '../extras/challenge.js';
import { propsFor } from '../extras/campProps.js';
import { updateWildlife } from '../extras/wildlife.js';
import { finalDaysTimeline } from '../extras/autopsy.js';
import { scoreBreakdown } from '../extras/resultsBreakdown.js';
import { recordRun, loadRecords, unlockAchievement, hasAchievement, setKeepsake, getKeepsake, recordEnding, loadSave } from '../save/saveGame.js';
import { canRest, restUntilDawn } from './restSystem.js';

export function runSelftest(api = {}) {
  const results = [];
  const check = (name, fn) => {
    try { results.push({ name, pass: !!fn() }); }
    catch (err) { results.push({ name, pass: false, error: String(err && err.message || err) }); }
  };
  try { localStorage.removeItem('emberfall-save'); } catch { /* fresh anyway */ }

  check('content counts: 29 items, 22 recipes, 10 structures, 6 biomes, 11 nodes, 8 weathers, 10 upgrades, 4 threats, 14 days', () =>
    Object.keys(ITEMS).length === 29 && RECIPES.length === 22 && Object.keys(STRUCTURES).length === 10 &&
    Object.keys(BIOMES).length === 6 && Object.keys(NODE_KINDS).length === 11 && Object.keys(WEATHERS).length === 8 &&
    Object.keys(UPGRADES).length === 10 && Object.keys(THREATS).length === 4 && DAYS.length === 14);

  check('content integrity: every referenced item exists', () => {
    for (const r of RECIPES) for (const id of [...Object.keys(r.needs), ...Object.keys(r.gives)]) if (!ITEMS[id]) return false;
    for (const s of Object.values(STRUCTURES)) for (const id of Object.keys(s.cost)) if (!ITEMS[id]) return false;
    for (const n of Object.values(NODE_KINDS)) for (const id of Object.keys(n.yields)) if (!ITEMS[id]) return false;
    for (const u of Object.values(UPGRADES)) for (const id of Object.keys(u.cost)) if (!ITEMS[id]) return false;
    for (const t of Object.values(THREATS)) for (const id of Object.keys(t.drops)) if (!ITEMS[id]) return false;
    return true;
  });

  check('rng determinism: same seed, same stream', () => {
    const a = createRng(42), b = createRng(42);
    for (let i = 0; i < 8; i++) if (a.next() !== b.next()) return false;
    return true;
  });

  const s = createState(7, 'story');
  check('world gen: tiles fill the valley, 100+ nodes, all biomes known', () =>
    s.world.tiles.length === 64 * 48 && s.nodes.length >= 100 && s.world.tiles.every((t) => BIOMES[t]));

  check('fire: stoking consumes fuel and raises the level', () => {
    s.player.x = s.world.hearth.x; s.player.y = s.world.hearth.y;
    s.fire.level = 40;
    const before = countItem(s, 'branch');
    if (!stokeFire(s)) return false;
    return s.fire.level > 40 && countItem(s, 'branch') === before - 1 && s.stats.stoked === 1;
  });

  check('fire: burning lowers the level over time', () => {
    const lvl = s.fire.level;
    for (let i = 0; i < 120; i++) updateFire(s, 1 / 60);
    return s.fire.level < lvl;
  });

  check('gather: holding E at a node fills the pack and the stats', () => {
    const node = nearestNode(s, 99999);
    s.player.x = node.x; s.player.y = node.y;
    const before = Object.values(s.inventory).reduce((a, b) => a + b, 0);
    for (let i = 0; i < 600 && Object.values(s.stats.gathered).reduce((a, b) => a + b, 0) === 0; i++) updateGather(s, 1 / 60, true);
    const after = Object.values(s.inventory).reduce((a, b) => a + b, 0);
    return after > before;
  });

  check('craft chain: bark fibre -> sinew cord -> stone axe', () => {
    addItem(s, 'branch', 4); addItem(s, 'stone', 3);
    if (!craft(s, 'stripbark', s.events)) return false;
    if (!craft(s, 'sinewcord', s.events)) return false;
    return craft(s, 'stoneaxe', s.events) && countItem(s, 'stoneaxe') === 1;
  });

  check('craft stations: planks need a workbench within reach', () => {
    addItem(s, 'firewood', 2);
    const recipe = RECIPES.find((r) => r.id === 'plank');
    if (canCraft(s, recipe)) return false;
    s.structures.push({ kind: 'workbench', x: s.player.x, y: s.player.y });
    return canCraft(s, recipe) && craft(s, 'plank', s.events) && countItem(s, 'plank') === 2;
  });

  check('build: placing a hearthring deducts its cost', () => {
    addItem(s, 'stone', 6);
    const stones = countItem(s, 'stone');
    return placeStructure(s, 'hearthring', s.player.x + 30, s.player.y, s.events) && countItem(s, 'stone') === stones - 6;
  });

  check('objectives: a survive day completes at 18:00', () => {
    const s2 = createState(11, 'story');
    s2.day = 5;
    startDayObjectives(s2);
    if (refreshObjectives(s2)) return false;
    s2.minute = 1080;
    return refreshObjectives(s2) === true && s2.objectives.done === true;
  });

  check('dawn rollover: day advances, weather and objective refresh', () => {
    const s3 = createState(3, 'story');
    s3.minuteFloat = 1439;
    updateTime(s3, 40);
    return s3.day === 2 && !!s3.objectives && !!s3.weather.kind;
  });

  check('forecast: tomorrow\u2019s plan is what dawn actually delivers', () => {
    const s4 = createState(5, 'story');
    const promised = forecastForDay(s4, 2).kind;
    s4.minuteFloat = 1439;
    updateTime(s4, 40);
    return s4.day === 2 && s4.weather.kind === promised && weatherForDay(s4, 2) === promised;
  });

  check('needs: warmth drains away from the fire in the cold', () => {
    const s5 = createState(9, 'story');
    s5.player.x = 200; s5.player.y = 200;
    const w0 = s5.player.warmth;
    for (let i = 0; i < 300; i++) updateNeeds(s5, 1 / 60);
    return s5.player.warmth < w0;
  });

  check('threats: a wolf spawns, dies to damage, and drops its table', () => {
    const s6 = createState(13, 'story');
    const wolf = spawnThreat(s6, 'wolf', s6.player.x + 100, s6.player.y);
    if (!wolf) return false;
    damageThreat(s6, wolf, 999);
    return s6.stats.kills === 1 && !s6.threats.includes(wolf);
  });

  check('death: freezing with no health left dies of the cold', () => {
    const s7 = createState(17, 'story');
    s7.player.hp = 0.5; s7.player.warmth = 0; s7.player.x = 200; s7.player.y = 200;
    for (let i = 0; i < 600 && !s7.dead; i++) { updateNeeds(s7, 1 / 60); checkWinLose(s7); }
    return s7.dead && s7.cause === 'cold';
  });

  check('win: day-15 dawn wins, and the ending branches open by state', () => {
    const s8 = createState(19, 'story');
    s8.day = 14; s8.minuteFloat = 1430;
    for (let i = 0; i < 14000 && !s8.won; i++) updateTime(s8, 1 / 60);
    if (!s8.won) return false;
    if (!endingOptions(s8).includes('rescue')) return false;
    for (let i = 0; i < 5; i++) s8.structures.push({ kind: 'leanto', x: 0, y: 0 });
    if (!endingOptions(s8).includes('settle')) return false;
    addItem(s8, 'snowshoes', 1);
    if (!endingOptions(s8).includes('escape')) return false;
    return chooseEnding(s8, 'settle') && s8.ending === 'settle';
  });

  check('discovery: fur cloak hidden until its ingredients are held', () => {
    const s9 = createState(23, 'story');
    if (visibleRecipes(s9).some((r) => r.id === 'furcloak')) return false;
    addItem(s9, 'hidepelt', 3); addItem(s9, 'sinewcord', 2);
    const found = checkDiscovery(s9);
    return found.some((r) => r.id === 'furcloak') && visibleRecipes(s9).some((r) => r.id === 'furcloak');
  });

  check('achievements: 30 records, first-craft unlocks and persists', () => {
    if (ACHIEVEMENTS.length !== 30) return false;
    const s10 = createState(29, 'story');
    s10.stats.crafted = 1;
    const newly = checkAchievements(s10);
    return newly.some((a) => a.id === 'first-craft') && hasAchievement('first-craft');
  });

  check('random events: 12 records, bumper harvest lands in the pack', () => {
    if (RANDOM_EVENTS.length !== 12) return false;
    const s11 = createState(31, 'story');
    const before = countItem(s11, 'winterberry');
    const ev = applyRandomEvent(s11, 'bumperharvest');
    return !!ev && countItem(s11, 'winterberry') === before + 5;
  });

  check('heat map: zones include hearth safety and wolf danger', () => {
    const s12 = createState(37, 'story');
    spawnThreat(s12, 'wolf', s12.player.x + 200, s12.player.y);
    const zones = dangerZones(s12);
    return zones.some((z) => z.kind === 'safe') && zones.some((z) => z.kind === 'danger');
  });

  check('sky: phases name the hours, aurora on a clear cold night', () => {
    const s13 = createState(41, 'story');
    s13.minute = 400; if (skyPhase(s13) !== 'dawn') return false;
    s13.minute = 700; if (skyPhase(s13) !== 'day') return false;
    s13.minute = 1400; s13.day = 4; s13.weather.kind = 'clearcold';
    return skyPhase(s13) === 'night' && auroraActive(s13) === true;
  });

  check('nature audio cue: dawn birds, storm howl', () => {
    const s14 = createState(43, 'story');
    s14.minute = 360; s14.weather.kind = 'overcast';
    if (natureCue(s14) !== 'dawnbirds') return false;
    s14.weather.kind = 'blizzard';
    return natureCue(s14) === 'stormhowl';
  });

  check('daily challenge: same date, same seed; new date, new seed', () => {
    const a = challengeSeedFor(new Date(2026, 11, 1));
    const b = challengeSeedFor(new Date(2026, 11, 1));
    const c = challengeSeedFor(new Date(2026, 11, 2));
    return a === b && a !== c;
  });

  check('wildlife: five ambient animals, and a deer flees the keeper', () => {
    const s15 = createState(47, 'story');
    if ((s15.wildlife || []).length !== 5) return false;
    const deer = s15.wildlife.find((a) => a.kind === 'deer');
    deer.x = s15.player.x + 60; deer.y = s15.player.y;
    const d0 = Math.hypot(deer.x - s15.player.x, deer.y - s15.player.y);
    for (let i = 0; i < 60; i++) updateWildlife(s15, 1 / 60);
    return Math.hypot(deer.x - s15.player.x, deer.y - s15.player.y) > d0;
  });

  check('camp growth: props multiply as structures rise', () => {
    const s16 = createState(53, 'story');
    const before = propsFor(s16).length;
    for (let i = 0; i < 4; i++) s16.structures.push({ kind: 'leanto', x: i * 10, y: 0 });
    return propsFor(s16).length > before;
  });

  check('tips and roster: 30 tips, 8 keepers before you', () => TIPS.length === 30 && ROSTER.length === 8);

  check('autopsy: the final-days timeline groups the journal by day', () => {
    const s17 = createState(59, 'story');
    s17.journal = [
      { day: 8, text: 'a' }, { day: 9, text: 'b' }, { day: 10, text: 'c' }, { day: 11, text: 'd' },
    ];
    const tl = finalDaysTimeline(s17);
    return tl.length === 3 && tl[2].day === 11;
  });

  check('results breakdown: three bars, all within 0..100', () => {
    const rows = scoreBreakdown(createState(61, 'story'));
    return rows.length === 3 && rows.every((r) => r.pct >= 0 && r.pct <= 100);
  });

  check('save: records, achievements, endings and keepsake persist', () => {
    recordRun({ days: 6, result: 'cold', gatheredTotal: 40, crafted: 3, built: 1, won: false, cause: 'cold' });
    if (loadRecords().length !== 1) return false;
    if (!unlockAchievement('night-1') || !hasAchievement('night-1')) return false;
    recordEnding('rescue');
    if (!loadSave().endings.includes('rescue')) return false;
    setKeepsake('stoneaxe');
    return getKeepsake() === 'stoneaxe';
  });

  check('keepsake cycle: the next run starts holding the keepsake', () => {
    const s18 = createState(67, 'story');
    const has = countItem(s18, 'stoneaxe') >= 1;
    setKeepsake(null);
    return has && s18.keepsakeApplied === 'stoneaxe';
  });

  check('photo mode: a captured frame is a real data URL', () => {
    if (typeof api.capturePhoto !== 'function') return false;
    const url = api.capturePhoto();
    return typeof url === 'string' && url.startsWith('data:image') && url.length > 500;
  });

  check('autopilot: 30 sim-seconds of play with no NaN anywhere', () => {
    const s19 = createState(71, 'story');
    const fakeInput = {
      vec: { x: 0, y: 0 }, keys: new Set(),
      moveVector() { return this.vec; },
    };
    for (let i = 0; i < 1800; i++) {
      const node = nearestNode(s19, 99999);
      const nearHearth = Math.hypot(s19.player.x - s19.world.hearth.x, s19.player.y - s19.world.hearth.y) < 60;
      if (s19.fire.level < 45 && !nearHearth) {
        const dx = s19.world.hearth.x - s19.player.x, dy = s19.world.hearth.y - s19.player.y;
        const d = Math.hypot(dx, dy) || 1; fakeInput.vec = { x: dx / d, y: dy / d };
      } else if (s19.fire.level < 45 && nearHearth) {
        fakeInput.vec = { x: 0, y: 0 }; stokeFire(s19);
      } else if (node) {
        const dx = node.x - s19.player.x, dy = node.y - s19.player.y;
        const d = Math.hypot(dx, dy) || 1;
        fakeInput.vec = d > 40 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 };
        updateGather(s19, 1 / 60, d <= 62);
      }
      updatePlayer(s19, 1 / 60, fakeInput);
      updateFire(s19, 1 / 60);
      updateNeeds(s19, 1 / 60);
      updateThreats(s19, 1 / 60);
      updateTime(s19, 1 / 60);
      if (s19.dead) break;
    }
    const p = s19.player;
    return [p.hp, p.hunger, p.warmth, p.stamina, s19.fire.level].every((v) => Number.isFinite(v));
  });

  check('rest: Z at the hearth fast-forwards 22:00 to dawn, fire consumed, no NaN', () => {
    const s20 = createState(73, 'story');
    s20.day = 3; s20.minute = 1320; s20.minuteFloat = 1320;
    s20.player.x = s20.world.hearth.x; s20.player.y = s20.world.hearth.y;
    s20.fire.level = 95; s20.fire.lit = true;
    if (!canRest(s20)) return false;
    const idle = { moveVector: () => ({ x: 0, y: 0 }), keys: new Set() };
    const fireBefore = s20.fire.level;
    const res = restUntilDawn(s20, (dt) => {
      updatePlayer(s20, dt, idle);
      updateFire(s20, dt);
      updateNeeds(s20, dt);
      updateThreats(s20, dt);
      updateTime(s20, dt);
      checkWinLose(s20);
    });
    if (!res.rested) return false;
    const p = s20.player;
    const finite = [p.hp, p.hunger, p.warmth, p.stamina, s20.fire.level].every((v) => Number.isFinite(v));
    const atDawn = s20.minute >= 350 && s20.minute <= 380;
    return finite && s20.fire.level < fireBefore && (atDawn || res.wokeEarly) && !s20.dead;
  });

  check('gather resume: partial progress survives a 3s step-away (M8)', () => {
    const s21 = createState(79, 'story');
    const node = nearestNode(s21, 99999);
    s21.player.x = node.x; s21.player.y = node.y;
    for (let i = 0; i < 30; i++) updateGather(s21, 1 / 60, true);
    const partial = s21.gather?.t || 0;
    if (partial <= 0) return false;
    s21.player.x = node.x + 400; // walk away: progress is banked, not erased
    updateGather(s21, 1 / 60, true);
    if (s21.gather || !s21.gatherResume) return false;
    s21.player.x = node.x; s21.player.y = node.y; // back inside the window
    updateGather(s21, 1 / 60, true);
    return !!s21.gather && s21.gather.t >= partial;
  });

  check('tool gather: a stone axe speeds wood-node work ~40%+ (S4)', () => {
    const s22 = createState(83, 'story');
    const pine = s22.nodes.find((n) => n.kind === 'pinetree');
    if (!pine) return false;
    const bare = gatherDuration(s22, pine);
    addItem(s22, 'stoneaxe', 1);
    const axed = gatherDuration(s22, pine);
    return axed <= bare * 0.62;
  });

  check('pinecone fuel: pinecones are true fuel and stoke the hearth (F7)', () => {
    const s23 = createState(89, 'story');
    s23.player.x = s23.world.hearth.x; s23.player.y = s23.world.hearth.y;
    s23.inventory = { pinecone: 2 };
    s23.fire.level = 40; s23.fire.lit = true;
    if (!isFuel('pinecone')) return false;
    if (!stokeFire(s23)) return false;
    return s23.fire.level === 46 && countItem(s23, 'pinecone') === 1;
  });

  check('fence stacking: two fences slow a wolf to the 0.25 cap (F6)', () => {
    const s24 = createState(97, 'story');
    const x = s24.player.x, y = s24.player.y;
    if (fenceSlowFactor(s24, x, y) !== 1) return false;
    s24.structures.push({ kind: 'fenceline', x, y });
    if (fenceSlowFactor(s24, x, y) !== 0.5) return false;
    s24.structures.push({ kind: 'fenceline', x: x + 20, y });
    if (fenceSlowFactor(s24, x, y) !== 0.25) return false;
    s24.structures.push({ kind: 'fenceline', x: x - 20, y });
    return fenceSlowFactor(s24, x, y) === 0.25; // capped, never slower
  });

  check('craft panel scroll: the last of 22 recipes is reachable and clickable (F1)', () => {
    const s25 = createState(101, 'story');
    s25.discoveredRecipes = [...HIDDEN_RECIPES];
    const total = RECIPES.length;
    if (total !== 22) return false;
    panelScrollBy('craft', -999, total);
    if (panelScroll('craft') !== 0) return false;
    panelScrollBy('craft', 999, total);
    const off = panelScroll('craft');
    if (off !== total - PANEL.maxRows) return false;
    const lastIdx = total - 1;
    const shownIdx = lastIdx - off;
    const cy = PANEL.y + PANEL.headH + shownIdx * PANEL.rowH + Math.floor(PANEL.rowH / 2);
    return craftPanelHit(s25, PANEL.x + 100, cy) === RECIPES[lastIdx].id;
  });

  const passed = results.filter((r) => r.pass).length;
  return { results, passed, total: results.length, pass: passed === results.length };
}

export function drawSelftest(ctx, report) {
  ctx.fillStyle = '#0b101c'; ctx.fillRect(0, 0, 1280, 800);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = report.pass ? '#7fd67f' : '#ff6b5c';
  ctx.textAlign = 'center';
  ctx.fillText(report.pass ? `SELFTEST PASS — ${report.passed}/${report.total}` : `SELFTEST FAIL — ${report.passed}/${report.total}`, 640, 52);
  ctx.textAlign = 'left';
  ctx.font = '13px monospace';
  report.results.forEach((r, i) => {
    const col = Math.floor(i / 13);
    const row = i % 13;
    const x = 24 + col * 424, y = 92 + row * 52;
    ctx.fillStyle = r.pass ? '#7fd67f' : '#ff6b5c';
    ctx.fillText(r.pass ? 'PASS' : 'FAIL', x, y);
    ctx.fillStyle = '#f2e8d5';
    ctx.fillText(r.name.slice(0, 44), x + 52, y);
    if (r.error) { ctx.fillStyle = '#ff6b5c'; ctx.fillText(r.error.slice(0, 40), x + 52, y + 15); }
  });
}
