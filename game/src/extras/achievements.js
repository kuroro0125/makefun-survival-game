// achievements.js — EMBERFALL's thirty keeper achievements as data records
// (a stat, a threshold, a name, a line), checked against the run's stats
// whenever a relevant event lands; unlocking persists through saveGame and
// announces itself with a toast event the HUD shows.
import { unlockAchievement, hasAchievement } from '../save/saveGame.js';

export const ACHIEVEMENTS = [
  { id: 'first-gather', stat: 'gatheredTotal', need: 1, name: 'First Haul', text: 'Gather anything at all.' },
  { id: 'gather-25', stat: 'gatheredTotal', need: 25, name: 'Heavy Pack', text: 'Gather 25 things in one run.' },
  { id: 'gather-75', stat: 'gatheredTotal', need: 75, name: 'Valley Harvester', text: 'Gather 75 things in one run.' },
  { id: 'gather-150', stat: 'gatheredTotal', need: 150, name: 'Nothing Wasted', text: 'Gather 150 things in one run.' },
  { id: 'first-craft', stat: 'crafted', need: 1, name: 'Hands Remember', text: 'Craft your first item.' },
  { id: 'craft-10', stat: 'crafted', need: 10, name: 'Workshop Keeper', text: 'Craft 10 items in one run.' },
  { id: 'craft-25', stat: 'crafted', need: 25, name: 'Master of Making', text: 'Craft 25 items in one run.' },
  { id: 'first-build', stat: 'built', need: 1, name: 'Raise Something', text: 'Build your first structure.' },
  { id: 'build-5', stat: 'built', need: 5, name: 'A Real Camp', text: 'Build 5 structures in one run.' },
  { id: 'build-9', stat: 'built', need: 9, name: 'Homesteader', text: 'Build 9 structures in one run.' },
  { id: 'first-stoke', stat: 'stoked', need: 1, name: 'Feed the Flame', text: 'Stoke the hearth.' },
  { id: 'stoke-20', stat: 'stoked', need: 20, name: 'Firekeeper', text: 'Stoke the hearth 20 times.' },
  { id: 'stoke-50', stat: 'stoked', need: 50, name: 'The Hearth\u2019s Friend', text: 'Stoke the hearth 50 times.' },
  { id: 'night-1', stat: 'nights', need: 1, name: 'One Night Down', text: 'See a dawn.' },
  { id: 'night-5', stat: 'nights', need: 5, name: 'Five Dawns', text: 'Survive 5 nights.' },
  { id: 'night-10', stat: 'nights', need: 10, name: 'Ten Dawns', text: 'Survive 10 nights.' },
  { id: 'night-14', stat: 'nights', need: 14, name: 'The Whole Winter', text: 'Survive all 14 nights.' },
  { id: 'day-7', stat: 'dayReached', need: 7, name: 'A Week In', text: 'Reach day 7.' },
  { id: 'day-12', stat: 'dayReached', need: 12, name: 'Almost Out', text: 'Reach day 12.' },
  { id: 'first-kill', stat: 'kills', need: 1, name: 'The Pack Provides', text: 'Fell a wolf, bear or deer.' },
  { id: 'kill-5', stat: 'kills', need: 5, name: 'Wolfbane', text: 'Fell 5 creatures.' },
  { id: 'kill-12', stat: 'kills', need: 12, name: 'Apex of the Valley', text: 'Fell 12 creatures.' },
  { id: 'steps-2000', stat: 'steps', need: 2000, name: 'Snow Walker', text: 'Walk 2,000 paces in one run.' },
  { id: 'steps-8000', stat: 'steps', need: 8000, name: 'The Long Patrol', text: 'Walk 8,000 paces in one run.' },
  { id: 'cook-5', stat: 'cooked', need: 5, name: 'Hearth Cook', text: 'Cook 5 meals at the hearth.' },
  { id: 'discover-3', stat: 'discovered', need: 3, name: 'Curious Palate', text: 'Discover 3 hidden recipes.' },
  { id: 'discover-8', stat: 'discovered', need: 8, name: 'Keeper of Recipes', text: 'Discover all 8 hidden recipes.' },
  { id: 'upgrade-1', stat: 'upgrades', need: 1, name: 'Better Every Winter', text: 'Buy a permanent upgrade.' },
  { id: 'photo-1', stat: 'photos', need: 1, name: 'Proof of Snow', text: 'Take a photo with P.' },
  { id: 'win-1', stat: 'wins', need: 1, name: 'Kept It Lit', text: 'Reach the day-15 dawn.' },
];

export function statValue(state, stat) {
  const s = state.stats || {};
  if (stat === 'gatheredTotal') return Object.values(s.gathered || {}).reduce((a, b) => a + b, 0);
  if (stat === 'dayReached') return state.day || 1;
  if (stat === 'wins') return state.won ? 1 : 0;
  return s[stat] || 0;
}

export function checkAchievements(state) {
  const newly = [];
  for (const a of ACHIEVEMENTS) {
    if (hasAchievement(a.id)) continue;
    if (statValue(state, a.stat) >= a.need) {
      if (unlockAchievement(a.id)) {
        newly.push(a);
        state.events?.emit('achievement', { id: a.id, name: a.name });
      }
    }
  }
  return newly;
}
