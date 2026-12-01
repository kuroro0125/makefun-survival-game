// weatherTable.js — The weather-front table for EMBERFALL: each front's
// temperature, wind strength, precipitation, and how hard it presses on
// the keeper's hunger. It never rolls the weather, never moves a front
// across the valley and never renders a flake; the weather system picks
// from this table (biased by the day table) and applies the numbers.
export const WEATHERS = {
  clearcold:  { id: 'clearcold',  name: 'Clear Cold',    temp: -12, wind: 0.2, precip: 'none',    hungerMod: 1.0,  desc: 'A hard blue sky. The cold is honest.' },
  brightthaw: { id: 'brightthaw', name: 'Bright Thaw',   temp: -3,  wind: 0.1, precip: 'none',    hungerMod: 0.9,  desc: 'Sun on snow, dripping eaves. Almost spring.' },
  overcast:   { id: 'overcast',   name: 'Overcast',      temp: -8,  wind: 0.35, precip: 'none',   hungerMod: 1.0,  desc: 'A flat grey lid of cloud. Light gives up early.' },
  snowfall:   { id: 'snowfall',   name: 'Snowfall',      temp: -10, wind: 0.45, precip: 'snow',   hungerMod: 1.1,  desc: 'Steady snow, softening every edge.' },
  blizzard:   { id: 'blizzard',   name: 'Blizzard',      temp: -22, wind: 1.0, precip: 'blizzard', hungerMod: 1.35, desc: 'The wind takes the world apart. Stay by the fire.' },
  whitefog:   { id: 'whitefog',   name: 'White Fog',     temp: -6,  wind: 0.05, precip: 'fog',    hungerMod: 1.0,  desc: 'Fog the colour of snow. Ten paces is the world.' },
  auroracalm: { id: 'auroracalm', name: 'Aurora Calm',   temp: -5,  wind: 0.0, precip: 'none',    hungerMod: 0.85, desc: 'Green fire over a windless night.' },
  stormfront: { id: 'stormfront', name: 'Storm Front',   temp: -18, wind: 0.85, precip: 'snow',   hungerMod: 1.25, desc: 'A wall of weather rolling down the valley.' },
};
