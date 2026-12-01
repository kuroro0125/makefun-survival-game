# EMBERFALL — Keep the Hearth Lit

[![make.fun](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/kuroro0125/makefun-survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/kuroro0125/makefun-survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

**29 supplies · 22 recipes (8 discoverable) · 10 structures · 6 biomes · 11 node kinds · 8 weathers · 10 upgrades · 3 predators and the cold itself · 14 scripted days + free mode · 12 random events · 30 achievements · 30 survival tips · 8 keepers who came before · 3 endings**

A winter survival game in vanilla JavaScript + Canvas 2D. No libraries, no image assets — every sprite and item icon is drawn in code, and all audio is synthesized WebAudio. You are the keeper of a cabin hearth. Gather, craft and build by day; keep the fire — and yourself — alive through the night. Reach the dawn of day 15.

## How to play

Open `game/index.html` in a browser (or serve the `game/` folder). 

- **Enter** — start the story run · **F** on the title — free mode · **C** — today's challenge (daily seed)
- **WASD / arrows** — move · **hold E** — gather at a highlighted node · **F** — stoke the hearth (next to it) · **Q** — attack
- **C** — craft panel (scrolls — wheel or ↑/↓; some recipes need the workbench or the hearth, and 8 are discovered by holding their ingredients) · **B** — build panel · **U** — upgrades
- **Z** — rest at the hearth until dawn. The game first shows what the night will cost your fire; press Z again to rest anyway. The simulation really runs — cold or a threat can wake you early, and the game tells you why.
- **M** — danger heat map · **P** — photo (saved into the journal for this session) · **V** — honours (achievements) · **T** — keepers before you (roster) · **J** — journal & records · **G** — dismiss the day-1 guide · **R** — restart after death
- Touch devices: left stick to move, on-screen E / F / Q / Z buttons for actions.

## What is in the game

- **A living valley**: seeded world generation (64×48 tiles, ~150 resource nodes across 6 biomes), day/night cycle with dawn glow, stars and aurora ribbons, and a seeded weather plan for all 14 days — tomorrow's forecast is always on screen.
- **The hearth**: every fuel has its own burn value; the gauge names the next item F will burn, stoking reports the real gain and warns before you waste fuel on a full fire. Stoke, bank and plan — a fire left alone dies, and so do you.
- **A body to manage**: warmth, hunger, hydration, stamina and health, with frostbite, fever and sprains. Stamina drains as you work and returns as you rest.
- **Crafting & building**: 22 recipes and 10 structures from data tables — tools, a workbench, a hearthring, fences that genuinely slow wolves (and stack), a lean-to, a snowman for morale. 10 permanent upgrades.
- **The night**: wolves and a bear hunt the firelight's edge — you hear the howl before you see the eyes. Deer and crows live in the valley too, flee from you, and are hunted by the wolves in turn.
- **12 random events**: storms, cold snaps, a bumper berry year, driftwood on the shore, a travelling crow…
- **An ending that explains itself**: death brings a cause-of-death diagnosis, an autopsy of your final three days from the journal, a score breakdown (days survived, self-sufficiency, exploration) with deltas against your personal best — and the chance to name one keepsake item that the next keeper starts with. Survive to day 15 and the ending branch — Rescue, Settle or Escape — is chosen by what you built and did.
- **Records that persist**: days reached, achievements, personal bests and keepsakes are kept in localStorage; a dawn snapshot lets you Continue a run.

## Verifying it yourself

Open `game/index.html?selftest=1` — the game runs a 39-assertion self-test (content integrity, world generation, fire/gather/craft/build simulation, discovery, achievements, endings, save/keepsake cycle) and shows PASS/FAIL on screen. The `?shot=start|play|night|end` scenes used for the screenshots are real staged game states, driven by `game/src/meta/shots.js`.

## Structure

86 small JavaScript modules under `game/src/` — one job per file, each starting with a header comment: `data/` (content tables + the single tuning module `numbers.js`), `systems/`, `sim/`, `engine/`, `world/`, `render/`, `hud/`, `ui/`, `meta/`, `audio/`, `save/`, `extras/`. `main.ts` at the root is the make.fun entry point; `vendor/` holds the kit library, unchanged.

## License

MIT — see `LICENSE`.
