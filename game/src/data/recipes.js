// recipes.js — The crafting table for EMBERFALL: what goes in, what comes
// out, which station (if any) must be stood beside, and how long it takes.
// Pure declaration only: it never checks an inventory, never deducts items
// and never runs a timer — crafting.js reads this table and does the work.
export const RECIPES = [
  { id: 'sinewcord',    name: 'Twist Sinew Cord',    needs: { barkfibre: 2 },                                  gives: { sinewcord: 1 },   station: null,        seconds: 2 },
  { id: 'stripbark',    name: 'Strip Bark Fibre',    needs: { branch: 2 },                                     gives: { barkfibre: 2 },   station: null,        seconds: 3 },
  { id: 'stoneaxe',     name: 'Knapp a Stone Axe',   needs: { branch: 1, stone: 2, sinewcord: 1 },             gives: { stoneaxe: 1 },    station: null,        seconds: 6 },
  { id: 'bonespear',    name: 'Lash a Bone Spear',   needs: { branch: 1, bone: 2, sinewcord: 1 },               gives: { bonespear: 1 },   station: null,        seconds: 6 },
  { id: 'torch',        name: 'Bind a Resin Torch',  needs: { branch: 1, resin: 1, barkfibre: 1 },              gives: { torch: 1 },       station: null,        seconds: 3 },
  { id: 'torchplank',   name: 'Torch from a Plank',  needs: { plank: 1, resin: 1 },                              gives: { torch: 1 },       station: null,        seconds: 3 },
  { id: 'salve',        name: 'Grind Resin Salve',   needs: { bitterherb: 2, resin: 1, frostcap: 1 },           gives: { salve: 1 },       station: null,        seconds: 6 },
  { id: 'plank',        name: 'Saw Planks',          needs: { firewood: 1 },                                   gives: { plank: 2 },       station: 'workbench', seconds: 4 },
  { id: 'plankbranch',  name: 'Whittle a Plank',     needs: { branch: 4 },                                     gives: { plank: 1 },       station: 'workbench', seconds: 5 },
  { id: 'splitplank',   name: 'Split Plank to Firewood', needs: { plank: 1 },                                  gives: { firewood: 2 },    station: null,        seconds: 3 },
  { id: 'furcloak',     name: 'Sew a Fur Cloak',     needs: { hidepelt: 3, sinewcord: 2 },                      gives: { furcloak: 1 },    station: 'workbench', seconds: 12 },
  { id: 'snowshoes',    name: 'Frame Snowshoes',     needs: { plank: 2, sinewcord: 2, branch: 2 },             gives: { snowshoes: 1 },   station: 'workbench', seconds: 10 },
  { id: 'charcoal',     name: 'Burn Charcoal',       needs: { firewood: 2 },                                   gives: { charcoal: 1 },    station: 'hearth',     seconds: 10 },
  { id: 'charcoalbranch', name: 'Char Branchwood',   needs: { branch: 3 },                                     gives: { charcoal: 1 },    station: 'hearth',     seconds: 9 },
  { id: 'cookedmeat',   name: 'Roast Wolf Meat',     needs: { wolfmeat: 1 },                                   gives: { cookedmeat: 1 },  station: 'hearth',     seconds: 8 },
  { id: 'cookedfish',   name: 'Grill Frostfish',     needs: { frostfish: 1 },                                  gives: { cookedfish: 1 },  station: 'hearth',     seconds: 7 },
  { id: 'berrysoup',    name: 'Simmer Berry Soup',   needs: { winterberry: 3, bitterherb: 1 },                  gives: { berrysoup: 1 },   station: 'hearth',     seconds: 8 },
  { id: 'frostcapstew', name: 'Stew Frostcaps',      needs: { frostcap: 3, bitterherb: 1 },                     gives: { frostcapstew: 1 }, station: 'hearth',    seconds: 9 },
  { id: 'herbtea',      name: 'Brew Herb Tea',       needs: { bitterherb: 2 },                                 gives: { herbtea: 1 },     station: 'hearth',     seconds: 5 },
  { id: 'herbteafrost', name: 'Brew Frostcap Tea',   needs: { bitterherb: 1, frostcap: 1 },                    gives: { herbtea: 1 },     station: 'hearth',     seconds: 5 },
  { id: 'smokedjerky',  name: 'Smoke Jerky at the Hearth', needs: { wolfmeat: 2 },                             gives: { smokedjerky: 2 }, station: 'hearth',     seconds: 12 },
  { id: 'dryjerky',     name: 'Air-Dry Jerky',       needs: { wolfmeat: 1 },                                   gives: { smokedjerky: 1 }, station: null,        seconds: 14 },
];
