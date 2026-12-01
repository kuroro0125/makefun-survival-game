// days.js — The fourteen-day arc of EMBERFALL: each day's title, one-line
// objective (with the machine-readable check objectives.js evaluates), the
// weather it leans toward, and the scripted event id it triggers. It never
// advances the calendar, never fires an event and never judges an objective
// itself; it is the script the day and objective systems perform from.
export const DAYS = [
  { day: 1,  title: 'First Frost',      objective: 'Gather 5 firewood for your first night',        check: { kind: 'gather', item: 'firewood', count: 5 },    weatherBias: 'clearcold',  event: null, middayEvent: { minute: 780, id: 'chillGust', tempDrop: 6, durationMinutes: 60, text: 'A sudden chill gust rolls down the valley — the temperature drops for an hour. Get wood in and stay near the fire.' } },
  { day: 2,  title: 'Hands Remember',   objective: 'Craft any 1 item',                               check: { kind: 'craft', count: 1 },                       weatherBias: 'overcast',   event: 'firstCraft' },
  { day: 3,  title: 'A Full Larder',    objective: 'Have 4 winter berries in your pack',             check: { kind: 'stock', item: 'winterberry', count: 4 },  weatherBias: 'snowfall',   event: null },
  { day: 4,  title: 'Raise Something',  objective: 'Build any 1 structure',                          check: { kind: 'build', count: 1 },                       weatherBias: 'overcast',   event: 'firstBuild' },
  { day: 5,  title: 'The White Roar',   objective: 'Survive the first blizzard',                     check: { kind: 'survive', count: 1 },                     weatherBias: 'blizzard',   event: 'firstBlizzard' },
  { day: 6,  title: 'Meat on the Fire', objective: 'Have 2 hearth-roast meat in your pack',          check: { kind: 'stock', item: 'cookedmeat', count: 2 },   weatherBias: 'snowfall',   event: null },
  { day: 7,  title: 'A Bench of Your Own', objective: 'Build a workbench',                           check: { kind: 'build', structure: 'workbench', count: 1 }, weatherBias: 'clearcold', event: null },
  { day: 8,  title: 'Eyes in the Trees', objective: 'Gather 2 hide pelts',                            check: { kind: 'gather', item: 'hidepelt', count: 2 },   weatherBias: 'snowfall',   event: 'wolfPressure' },
  { day: 9,  title: 'Wolf Moon',        objective: 'Survive the night of the wolf moon',             check: { kind: 'survive', count: 1 },                     weatherBias: 'whitefog',   event: 'wolfMoon' },
  { day: 10, title: 'Stores Against the Dark', objective: 'Have 3 smoked jerky in your pack',        check: { kind: 'stock', item: 'smokedjerky', count: 3 },  weatherBias: 'blizzard',   event: null },
  { day: 11, title: 'The Snap',         objective: 'Craft any 3 items',                              check: { kind: 'craft', count: 3 },                       weatherBias: 'snowfall',   event: 'coldSnap' },
  { day: 12, title: 'Wall Against the Wind', objective: 'Build a snow wall',                         check: { kind: 'build', structure: 'snowwall', count: 1 }, weatherBias: 'blizzard',  event: null },
  { day: 13, title: 'The Long Night',   objective: 'Survive the longest night',                      check: { kind: 'survive', count: 1 },                     weatherBias: 'whitefog',   event: 'longNight' },
  { day: 14, title: 'Rescue Eve',       objective: 'Stoke the hearth 3 times — keep the signal fire lit', check: { kind: 'stoke', count: 3 },                  weatherBias: 'stormfront', event: 'finalStorm' },
];

export const FREE_DAY = { day: 0, title: 'The Endless Valley', objective: 'Survive as long as you can', check: { kind: 'survive', count: 1 }, weatherBias: 'overcast', event: null };
