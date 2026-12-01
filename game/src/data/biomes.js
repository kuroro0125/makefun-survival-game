// biomes.js — The valley's ground types for EMBERFALL: how cold each place
// bites, what colour its snow and earth render as, and which gather nodes
// are likely to appear there. It never spawns a node, never moves the
// player and never draws the ground; it is a lookup table for those systems.
export const BIOMES = {
  clearing:    { id: 'clearing',    name: 'Cabin Clearing', tempMod: 0,   ground: ['#dfe8ee', '#c9d6de'], nodeWeights: { deadfall: 3, stonescatter: 2, herbpatch: 1 }, desc: 'Trampled snow around the cabin, stacked wood, and the smoke of home.' },
  pineforest:  { id: 'pineforest',  name: 'Pine Forest',    tempMod: -2,  ground: ['#cfdde2', '#aebfc0'], nodeWeights: { pinetree: 5, resinpine: 3, deadfall: 3, frostcapcluster: 2 }, desc: 'Straight pines in blue shadow, resin on the wind.' },
  deepwoods:   { id: 'deepwoods',   name: 'Deep Woods',     tempMod: -5,  ground: ['#bccdd4', '#93a8ae'], nodeWeights: { pinetree: 4, frostcapcluster: 3, oldcarcass: 2, resinpine: 2 }, desc: 'The trees close in and the light goes thin. Things hunt here.' },
  frozenlake:  { id: 'frozenlake',  name: 'Frozen Lake',    tempMod: -7,  ground: ['#eaf4f8', '#cfe2ec'], nodeWeights: { icehole: 5, driftwood: 3, stonescatter: 1 }, desc: 'A white plain of groaning ice, wind-scoured and treeless.' },
  berrythicket:{ id: 'berrythicket', name: 'Berry Thicket', tempMod: -1,  ground: ['#d8e2da', '#bccbb8'], nodeWeights: { berrybush: 6, herbpatch: 3, deadfall: 1 }, desc: 'Low canes bowed with berries the frost has sweetened.' },
  rockyrise:   { id: 'rockyrise',   name: 'Rocky Rise',     tempMod: -4,  ground: ['#d4d4d0', '#a9a9a2'], nodeWeights: { stonescatter: 5, coalseam: 3, herbpatch: 1 }, desc: 'Broken rock above the treeline, where flint and coal show through.' },
};
