// texts.js — All of EMBERFALL's written voice in one place: the line that
// opens each of the fourteen days, the journal templates the game fills in
// as the keeper acts, the death-cause epitaphs, the victory text and the
// title tagline. It never decides when a line is shown and never writes to
// the journal itself; presenters pick a template and substitute {item} /
// {name} placeholders with the moment's facts.
export const TEXTS = {
  titleTagline: 'Fourteen days of winter. One fire between you and the dark.',
  dayIntros: {
    1: 'The valley is white, the cabin is cold, and the hearth is a mouth of ash. Light it, and begin.',
    2: 'Your hands remember work your mind has forgotten. Wood, stone, cord — that is the whole of civilisation.',
    3: 'Snow in the night, and the berry canes still hold their fruit. Fill the larder while the valley allows it.',
    4: 'A keeper with a roof-beam raised is harder to bury. Build something that will outlast the week.',
    5: 'The wind changes its voice before dawn. By noon the world is a white roar. The fire is your country now.',
    6: 'Tracks around the cabin this morning, none of them yours. Meat on the fire, and a spear within reach.',
    7: 'A bench, a flat stone, a place for tools to live. Small order against a large chaos.',
    8: 'Eyes in the trees at dusk, gone when you look straight at them. Pelts are warmth, and warmth is life.',
    9: 'The moon comes up huge and white, and every wolf in the valley lifts its voice to it. Bar the door.',
    10: 'The dark is winning an hour a day. Smoke meat, stack wood, count your stores like a miser counts coins.',
    11: 'The cold snaps like a branch. Water freezes in the bucket between the well and the door.',
    12: 'Build the wind a wall to break itself on. Every block of snow is a minute the fire does not fight for.',
    13: 'The longest night. The sun barely clears the ridge, and the dark comes down like a lid. Hold on.',
    14: 'Somewhere beyond the pass, a rescue sled is being loaded — if the signal fire burns. Keep it lit. Whatever comes, keep it lit.',
  },
  journalLines: {
    gather: [
      'Gathered {item} from the valley.',
      'Your pack grows heavier: {item}.',
      'Cold fingers, good haul — {item}.',
    ],
    craft: [
      'Made {item} by lamplight and patience.',
      'The work is rough, but it will hold: {item}.',
      'Crafted {item}. The cabin feels a little less empty.',
    ],
    build: [
      'Raised the {name}. The clearing looks more like a home.',
      'Built the {name}, and stood back to admire it like a fool in love.',
    ],
    hurt: [
      'Pain, bright and honest. Keep moving.',
      'That will bruise. The valley keeps its accounts.',
    ],
    eat: [
      'Ate {item}. Warmth starts in the belly.',
      '{item}, eaten slowly, like it matters. It does.',
    ],
    stoke: [
      'Fed the hearth. The flames stand up like they heard their name.',
      'Stoked the fire. Sparks climb; the dark steps back.',
    ],
    wolfSpawn: [
      'A howl, close. Then the shape of it between the trees.',
      'Something is pacing the edge of the firelight.',
    ],
    wolfDie: [
      'The {name} goes down in the snow and does not rise.',
      'It is over. Your hands are shaking, and not from the cold.',
    ],
    objectiveDone: [
      'Done: {name}. One more day earned.',
      '{name} — finished, and noted in a keeper\u2019s hand.',
    ],
  },
  causes: {
    cold:       { title: 'Taken by the Cold', text: 'The fire went out, or you strayed too far from it. The snow keeps what it catches, gently, until spring.' },
    starvation: { title: 'Emptied Out',        text: 'There was simply nothing left to burn inside you. The valley is full of food, and none of it was in reach.' },
    wolf:       { title: 'The Pack Provides',  text: 'In the valley, everything eats something. Tonight, the wolves ate well. The hearth burned on without you.' },
    bear:       { title: 'Woken Hungry',       text: 'The bear did not hate you. That is the worst of it. You were only in the way of its hunger.' },
  },
  winText: 'Dawn of the fifteenth day. A sled bell, faint through the pass — then voices, then hands hauling you up out of the snow you outlasted. Behind you the cabin stands, smoke still rising from a hearth that never went out. You kept it lit. You kept yourself lit. The valley lets you go.',
};
