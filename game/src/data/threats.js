// threats.js — The threat table for EMBERFALL: the valley's predators as
// numbers (health, bite, pace, what their bodies yield, whether they only
// come at night), plus 'the Cold' as a documented non-creature entry whose
// hp of 0 marks it as the environment itself. It never spawns, moves or
// bites anything; the threat system performs from these declarations.
export const THREATS = {
  wolf:     { id: 'wolf',     name: 'Wolf',       hp: 30,  dmg: 8,  speed: 1.0, drops: { wolfmeat: [1, 2], hidepelt: [1, 1], bone: [0, 1] }, nightOnly: true,  desc: 'Lean, grey, and patient. It has been watching the smoke for days.' },
  alphawolf:{ id: 'alphawolf', name: 'Alpha Wolf', hp: 70, dmg: 14, speed: 1.15, drops: { wolfmeat: [2, 3], hidepelt: [2, 2], bone: [1, 2] }, nightOnly: true,  desc: 'Scarred muzzle, shoulders like a sled dog\u2019s. The pack follows where it looks.' },
  bear:     { id: 'bear',     name: 'Bear',       hp: 120, dmg: 22, speed: 0.8,  drops: { hidepelt: [2, 2], bone: [1, 1] }, nightOnly: false, desc: 'Woken hungry out of season, and angry about it. Best admired from far away.' },
  thecold:  { id: 'thecold',  name: 'The Cold',   hp: 0,   dmg: 0,  speed: 0,    drops: {}, nightOnly: false, desc: 'Not a creature. The valley itself, pressing on the walls all winter, taking warmth a breath at a time. You do not kill it; you outlast it.' },
};
