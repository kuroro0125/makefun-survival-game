// nodes.js — The gatherable-node table for EMBERFALL: what each kind of
// tree, bush, pile or hole in the ice yields, how many gathers it holds,
// how long a gather takes, which tool speeds it up, and how fast it grows
// back. It never spawns, depletes or regrows a node itself; the world and
// gathering systems read these declarations and do that work.
export const NODE_KINDS = {
  pinetree:       { id: 'pinetree',       name: 'Pine Tree',        yields: { firewood: [1, 2], branch: [1, 2], pinecone: [0, 2] }, amount: 4, seconds: 4, toolBonus: 'stoneaxe', regrowDays: 3 },
  deadfall:       { id: 'deadfall',       name: 'Deadfall Log',     yields: { firewood: [1, 3], branch: [1, 2] },                    amount: 3, seconds: 3, toolBonus: 'stoneaxe', regrowDays: 4 },
  berrybush:      { id: 'berrybush',      name: 'Berry Bush',       yields: { winterberry: [2, 4] },                                   amount: 3, seconds: 2, regrowDays: 2 },
  stonescatter:   { id: 'stonescatter',   name: 'Stone Scatter',    yields: { stone: [1, 3], flint: [0, 1] },                          amount: 3, seconds: 3, regrowDays: 5 },
  herbpatch:      { id: 'herbpatch',      name: 'Herb Patch',       yields: { bitterherb: [1, 3] },                                    amount: 3, seconds: 2, regrowDays: 2 },
  frostcapcluster:{ id: 'frostcapcluster', name: 'Frostcap Cluster', yields: { frostcap: [1, 3] },                                      amount: 2, seconds: 2, regrowDays: 3 },
  resinpine:      { id: 'resinpine',      name: 'Resin Pine',       yields: { resin: [1, 2], branch: [1, 1] },                         amount: 3, seconds: 3, toolBonus: 'stoneaxe', regrowDays: 3 },
  driftwood:      { id: 'driftwood',      name: 'Driftwood Pile',   yields: { branch: [2, 3], firewood: [0, 1] },                      amount: 3, seconds: 2, regrowDays: 4 },
  icehole:        { id: 'icehole',        name: 'Ice Fishing Hole', yields: { frostfish: [1, 2] },                                     amount: 4, seconds: 5, toolBonus: 'bonespear', regrowDays: 1 },
  oldcarcass:     { id: 'oldcarcass',     name: 'Old Carcass',      yields: { bone: [1, 3], hidepelt: [0, 1], wolfmeat: [0, 1] },      amount: 2, seconds: 4, regrowDays: 6 },
  coalseam:       { id: 'coalseam',       name: 'Coal Seam',        yields: { charcoal: [1, 2], stone: [0, 2], flint: [0, 1] },        amount: 3, seconds: 5, toolBonus: 'stoneaxe', regrowDays: 5 },
};
