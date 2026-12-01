// structures.js — The placeable-buildings table for EMBERFALL: what each
// structure costs and the effect flags/numbers the engine reads off it.
// It never places anything, never checks costs and never renders a sprite;
// building.js and the engine interpret these declarations.
export const STRUCTURES = {
  hearthring:  { id: 'hearthring',  name: 'Hearthstone Ring', cost: { stone: 6 },                          desc: 'A ring of river stones that holds a bigger, steadier fire.', effect: { fireRadius: 1.5, station: 'hearth' } },
  leanto:      { id: 'leanto',      name: 'Lean-To Shelter',  cost: { plank: 3, branch: 4 },               desc: 'A slanted roof of planks and boughs. Standing under it, the wind forgets you.', effect: { warmthShelter: 0.5 } },
  workbench:   { id: 'workbench',   name: 'Workbench',        cost: { plank: 4, stone: 2 },                desc: 'A scarred bench of sawn planks. Planks, cloaks and snowshoes are made here.', effect: { station: 'workbench' } },
  dryingrack:  { id: 'dryingrack',  name: 'Drying Rack',      cost: { branch: 4, sinewcord: 2 },           desc: 'Meat hung here cures in the cold air, no fire needed.', effect: { driesJerky: true } },
  storagecrate:{ id: 'storagecrate', name: 'Storage Crate',   cost: { plank: 3 },                            desc: 'A lidded crate that keeps the pack tidy and the stores in order.', effect: { storage: true } },
  fenceline:   { id: 'fenceline',   name: 'Fence Line',       cost: { branch: 3, plank: 1 },                desc: 'A bristling run of sharpened branches. Wolves pick their way through it slowly.', effect: { wolfSlow: 0.5 } },
  lanternpost: { id: 'lanternpost', name: 'Lantern Post',     cost: { plank: 2, resin: 2, flint: 1 },      desc: 'A post with a resin lantern that pushes the dark back a little further.', effect: { lightRadius: 1.4 } },
  bedroll:     { id: 'bedroll',     name: 'Bedroll',          cost: { hidepelt: 2, barkfibre: 2 },          desc: 'Pelts and fibre stuffed thick. Sleep through the night and wake at dawn.', effect: { canSleep: true } },
  snowwall:    { id: 'snowwall',    name: 'Snow Wall',        cost: { stone: 2, branch: 2 },               desc: 'Packed snow blocks that break the wind before it reaches the cabin.', effect: { windShield: 0.6 } },
  herbplanter: { id: 'herbplanter', name: 'Herb Planter',     cost: { plank: 2, bitterherb: 2 },           desc: 'A sheltered box of soil. A bitter herb pushes up here every morning.', effect: { dailyItem: 'bitterherb', dailyCount: 1 } },
};
