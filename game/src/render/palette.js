// palette.js — the single colour vocabulary for EMBERFALL: cold blue-grey
// winter tones set against the warm amber of the hearth fire, plus the UI
// ink/paper colours every panel shares. This module never draws anything
// and never reads or mutates game state beyond the minute it is handed.

export const PALETTE = {
  snow: '#dfe8f2', snowShadow: '#b9c9dc', snowDeep: '#9fb4cc',
  ice: '#a8d4e6', iceDeep: '#6fa8c4', iceCrack: '#e8f6fc',
  pine: '#2e4a3a', pineDark: '#1d3327', pineLight: '#47755c',
  cabinWood: '#7a5230', cabinWoodDark: '#54381f', cabinRoof: '#8a3b2e',
  stone: '#8b93a0', stoneDark: '#5d646f',
  fireCore: '#fff3b0', fireMid: '#ffb347', fireGlow: '#ff7b2e', ember: '#e8491d',
  night: '#0b1526', dusk: '#3a2b4a', dawn: '#e8a87c',
  uiBg: 'rgba(16,22,34,0.88)', uiBgSoft: 'rgba(16,22,34,0.66)',
  uiBorder: '#c9a86a', uiInk: '#f2e8d5', uiMuted: '#a8b2c2',
  good: '#7fd67f', warn: '#ffcf5c', bad: '#ff6b5c',
  hp: '#e85d5d', hunger: '#e8a04c', warmth: '#ff8c42', stamina: '#7fb8e8',
  wolf: '#6b7686', bear: '#5a4632', blood: '#c0392b',
  auroraA: 'rgba(90,255,170,0.20)', auroraB: 'rgba(150,120,255,0.16)',
};

export function skyTint(state) {
  const m = state?.minute ?? 720;
  // Night 22:00-05:00, dawn 05-08, day 08-16, dusk 16-19, evening 19-22.
  if (m < 300) return { color: '#060d1d', alpha: 0.62 };
  if (m < 480) { const k = (m - 300) / 180; return { color: '#2a2438', alpha: 0.45 * (1 - k) + 0.08 }; }
  if (m < 960) return { color: '#000000', alpha: 0 };
  if (m < 1140) { const k = (m - 960) / 180; return { color: '#4a2430', alpha: 0.10 + 0.25 * k }; }
  if (m < 1320) return { color: '#101a33', alpha: 0.42 };
  return { color: '#060d1d', alpha: 0.62 };
}

export function isNightMinute(minute) {
  return minute >= 1320 || minute < 300;
}
