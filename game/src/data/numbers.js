// numbers.js — EMBERFALL's single tuning table: every speed, burn rate,
// drain rate, spawn rate and threshold the engine and sim read, in one
// place. No other engine or sim file hard-codes a tuning value; if a
// number decides how the valley feels, it lives here and is imported.
export const NUMBERS = {
  viewW: 1280, viewH: 800,
  tile: 40, worldW: 64, worldH: 48,
  minutesPerSecond: 2.75,         // game minutes per real second at 1x (day ~20% shorter than the old 2.2)
  startMinute: 480,               // 08:00 on day 1
  dawnMinute: 360,                // 06:00 — the rescue dawn check
  winDay: 15,                     // survive through day 14; dawn of 15 wins
  playerSpeed: 168,               // px per second on packed snow
  deepSnowFactor: 0.72,           // movement factor in deep-snow biomes
  sprintFactor: 1.35,
  gatherRange: 62,                // px from a node to work it
  interactRange: 92,              // px from the hearth to stoke it
  attackRange: 70,
  attackCooldown: 0.45,
  bareHandDamage: 6,
  fireStart: 62,
  fireMax: 100,
  fireBurnPerMinute: 0.16,        // level lost per game minute, before upgrades
  fireOutWarmthRadius: 150,
  warmthNearFirePerSecond: 3.4,
  warmthDrainBase: 0.55,          // per second at -10C away from the fire
  warmthPerDegree: 0.055,         // extra drain per degree below -10
  windWarmthFactor: 0.9,
  hungerPerSecond: 0.16,
  hydrationPerSecond: 0.154,      // ~30% slower drain than the old 0.22
  snowDrinkWarmthCost: 2,         // warmth lost eating snow (was a hard-coded 4)
  staminaDrainMove: 0.9,          // per second while walking (F13: the bar must visibly move)
  staminaDrainGather: 2.2,        // per second of gather work (~6 per gather; 4 gathers ≈ -25)
  staminaAttackCost: 6,           // flat cost per swing
  staminaSprintDrain: 3.0,        // extra per second while sprinting
  staminaRegenIdle: 2.2,          // per second standing still
  staminaRegenRest: 4.5,          // per second resting by the fire
  shelterWarmthFactor: 0.55,      // warmth drain multiplier under a lean-to / snow wall
  cloakWarmthFactor: 0.75,        // warmth drain multiplier wearing the fur cloak
  liningWarmthFactor: 0.75,       // warmth drain multiplier with the warm-lining upgrade
  feverStaminaDrain: 0.8,         // per second while feverish
  dehydrationHpDrain: 0.7,        // hp per second at zero hydration
  gatherToolFactor: 0.55,         // gather-time multiplier with the node's tool in hand
  sharpEdgeFactor: 0.75,          // gather-time multiplier with the sharp-edge upgrade
  stationRange: 160,              // px from a station structure to use it
  axeDamage: 12,
  spearDamage: 18,
  hpDrainWhenFreezing: 1.5,       // per second at 0 warmth
  hpDrainWhenStarving: 0.9,
  hpRegenPerSecond: 0.55,
  wolfSpawnIntervalNight: 55,     // real seconds between night wolf checks
  wolfBaseChance: 0.55,
  wolfMaxByDay: 0.16,             // extra wolves per day survived
  bearChanceDay: 0.10,
  threatBiteCooldown: 1.1,
  nodeCount: 150,
  randomEventChance: 0.3,         // per dawn
  auroraEvery: 4,                 // clear nights every Nth day shimmer
  threats: {                      // threat movement / avoidance tuning (F5)
    wolfSpeed: 118,               // px per second at full chase (times the threat's speed factor)
    stalkFactor: 0.45,            // speed multiplier while stalking rather than chasing
    hearthFearRadius: 135,        // px from a lit hearth an ordinary wolf will not cross
    fenceRadius: 60,              // px from a fence line that counts as "at the fence"
    fenceSlow: 0.5,               // speed multiplier per fence in radius (F6: stacks)
    fenceSlowCap: 0.25,           // slowest a wolf can be pushed by stacked fences
  },
};
