# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/plengers1222-source/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/plengers1222-source/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## Overview

**The Lantern Keeper's Attic** is a point-and-click adventure game. Mira, a young lantern keeper, must relight the old lighthouse lamp before dawn. Explore one painted attic room: click the three hotspots — the brass lantern, the dusty trunk, and the round window — use the oil can on the lantern to light it, use the brass key on the trunk to open it, then look through the window to greet the dawn.

## How to Play

- **Running the game:** Serve the `game/` directory using any static server (or run `node serve.ts` and open `http://localhost:8080`).
- **Controls:** Click hotspots and inventory items with the mouse; Tab cycles hotspots, Enter/Space uses the focused hotspot, 1/2 select inventory items, Esc clears selection, M toggles mute, R restarts after winning.
- **Audio:** Press M to toggle mute; all sounds are synthesized with WebAudio.

## How It Is Built

The game is crafted entirely with vanilla JavaScript ES modules located under `game/src/`:
- `main.js`: Game loop, screens, and `?shot=` staging for screenshots.
- `world.js`: Game state, hotspots, inventory, and the puzzle rules.
- `render.js`: The painted attic scene, character, dialogue bar, and inventory strip.
- `input.js`: Mouse and keyboard input.
- `audio.js`: Synthesized WebAudio sound effects.
- `shots.js`: Deterministic start/play/end scenes for screenshots.
- `config.js`: Constants, hotspot geometry, and dialogue strings.
- `random.js`: A small seeded PRNG.

The project contains zero external libraries or network dependencies. The root `main.ts` script handles bundling assets by copying `game/` and `screenshots/` out and building the dossier using `vendor/makefun-game.ts`.

## Screenshots

The repository includes gameplay captures under `screenshots/`:
- `1-start.jpg` (Cover image)
- `2-play.jpg`
- `3-end.jpg`

<sub>Entered on [make.fun](https://make.fun/?ref=d5ttfqve)</sub>
