// tips.js — EMBERFALL's thirty survival tips as data records: short, true,
// earned advice the keeper reads under the open craft/build panel and in
// the records room. tipFor picks deterministically by index so a tip can
// be quoted, tested and cycled without randomness.
export const TIPS = [
  'Feed the hearth before you leave it, never after you return to ashes.',
  'Branches burn fast and free; save firewood for the long night.',
  'Charcoal is firewood that waited — burn two logs at the hearth to make it.',
  'A hearthring makes every armful of fuel reach further.',
  'Ordinary wolves will not close on you inside a lit hearth\u2019s glow — they stall at its edge. Alpha wolves feel no such fear.',
  'Fence lines slow wolves. Two fences slow them twice as honestly.',
  'Berries are food and a little drink in one red handful — eat them straight from the bush.',
  'Raw wolf meat can bring a fever. Roast it; the hearth is right there.',
  'Herb tea warms you from the inside and counts as a drink.',
  'Eat snow only when you must: it fills the throat and steals the warmth.',
  'Frostbite slows your feet long after your toes forgive you.',
  'A bear\u2019s bite can sprain your ankle — you limp at seven-tenths pace until it fades with time.',
  'The frozen lake is the coldest ground in the valley and slows your boots like deep woods — snowshoes make it a road.',
  'Deep woods hide carcasses — bone, pelt and meat for the bold.',
  'Coal seams on the rocky rise give charcoal without a fire.',
  'Snowshoes cancel the deep-snow drag — in the deep woods, on the lake, and in a blizzard.',
  'A fur cloak is three pelts between you and the wind. Sew it early.',
  'The workbench unlocks planks, and planks unlock everything else.',
  'Check tomorrow\u2019s forecast before you plan a long gather.',
  'A blizzard day is a crafting day. Stay in, make things, stoke twice.',
  'Aurora-calm nights are windless and milder than clear cold — and hunger bites less. Gather under the green fire.',
  'Deer bolt from anything that comes within a stone\u2019s throw — there is no sneaking. Sprint in, or let a wolf make the kill.',
  'Wolves hunt deer first when one is near. Let them, then take the scraps.',
  'Your journal remembers what you did. Your ledger remembers how it ended.',
  'Designate a keepsake on the death screen; the next keeper starts with it.',
  'Press Z at the hearth to rest until dawn — but the fire burns down while you sleep, so stoke it deep first.',
  'The day-14 objective is stoking. Keep fuel in the pack, not the crate.',
  'Settle is an ending too — five structures and the valley is a home.',
  'Snowshoes in the pack at dawn on day 15 opens the Escape ending.',
  'Take a photo with P. It lives in this run only — the records room shows your last one.',
];

export function tipFor(index) {
  return TIPS[((index % TIPS.length) + TIPS.length) % TIPS.length];
}
