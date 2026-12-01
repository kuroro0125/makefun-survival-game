// upgrades.js (data) — The permanent-upgrade table for EMBERFALL: each
// upgrade's id, cost in gathered goods, and a plain description of the
// effect the engine grants while the id sits in state.upgradesOwned.
// It never sells, owns or applies an upgrade; systems/upgradeLogic.js handles
// purchase and lookup, and the engine reads the effect keys named here.
export const UPGRADES = {
  warmlining:    { id: 'warmlining',    name: 'Warm Lining',    cost: { hidepelt: 2, barkfibre: 2 }, desc: 'Pelt lining sewn into your coat. Warmth drains 25% slower.', effect: 'warmthRetention' },
  sharpedge:     { id: 'sharpedge',     name: 'Sharp Edge',     cost: { flint: 3, stone: 2 },        desc: 'A knapped edge on every tool. Gathering is 25% faster.', effect: 'gatherSpeed' },
  quickhands:    { id: 'quickhands',    name: 'Quick Hands',    cost: { sinewcord: 2, resin: 1 },     desc: 'Fingers that know the work. Crafting is 30% faster.', effect: 'craftSpeed' },
  insulatedboots:{ id: 'insulatedboots', name: 'Insulated Boots', cost: { hidepelt: 1, plank: 2 },    desc: 'Felted, pelt-wrapped boots. You move at full pace through deep snow.', effect: 'snowSpeed' },
  hearthgrate:   { id: 'hearthgrate',   name: 'Hearth Grate',   cost: { stone: 4, charcoal: 2 },      desc: 'An iron-less stone grate that breathes for the fire. Fuel lasts 30% longer.', effect: 'fuelEfficiency' },
  herbalist:     { id: 'herbalist',     name: "Herbalist's Hand", cost: { bitterherb: 4, frostcap: 2 }, desc: 'You know which leaf heals. Salves and herb teas restore 50% more.', effect: 'herbalPotency' },
  trapper:       { id: 'trapper',       name: 'Trapper',        cost: { bone: 3, sinewcord: 2 },      desc: 'Nothing of a kill is wasted. Wolves and bears drop twice as much.', effect: 'doubleDrops' },
  nighteyes:     { id: 'nighteyes',     name: 'Night Eyes',     cost: { resin: 2, pinecone: 3 },      desc: 'Eyes schooled by long dark. Your sight reaches further at night.', effect: 'nightVision' },
  thickgloves:   { id: 'thickgloves',   name: 'Thick Gloves',   cost: { hidepelt: 1, barkfibre: 3 },  desc: 'Gloves that laugh at the wind. You can gather even in a blizzard.', effect: 'blizzardGather' },
  emberheart:    { id: 'emberheart',    name: 'Ember Heart',    cost: { charcoal: 3, resin: 2 },      desc: 'A bed of deep embers at the hearth\u2019s heart. The fire decays 30% slower.', effect: 'slowFireDecay' },
};
