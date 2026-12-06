# Kopi Senja — a point and click game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/joeangks/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/joeangks/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point and click adventure at a night-market coffee stall in Indonesia. Rani arrives at Mbah Sastro's warung kopi after dark to brew the last cup of Kopi Senja — but the recipe is locked in a drawer, the sugar is gone, and the stove is cold.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests, just static files under `game/`.

## How to play

- **Click** hotspots to look, talk, and discover things: the kettle and stove, the old radio, the palm-sugar sack, the wooden drawer, and Mbah Sastro himself.
- **Pick up** items by clicking them, then **click a hotspot while holding an item** to use it there. Click the item again (or press Escape) to put it away.
- **Keyboard:** Tab cycles the hotspots, Enter uses the focused one, 1–6 pick inventory items, Escape clears the selection.

## The puzzle

Brew Kopi Senja from the story, not by trying everything on everything:

1. Something glints behind the old radio — Mbah hid the drawer key there years ago.
2. The key opens the drawer and its handwritten recipe.
3. A coin buys the last lump of palm sugar from the sack.
4. Matches light the stove; the recipe and the sugar go into the kettle.
5. Pour the coffee and serve it to Mbah Sastro — he remembers every step you took.

Mbah's dialogue changes with what you have done: offer him the old coin, find the key, light the stove — he notices, and he answers differently each time.

## Files

- `game/index.html` — the page; everything is drawn on one canvas.
- `game/src/config.js` — tuning, palette, hotspot layout, all dialogue lines.
- `game/src/world.js` — state, flags, and the puzzle chain (use / talk / serve).
- `game/src/render.js` — the painted night-market scene and all item icons.
- `game/src/input.js` — mouse and keyboard play.
- `game/src/dialogue.js` — the dialogue box and text wrapping.
- `game/src/inventory.js` — the inventory strip and item selection.
- `game/src/shots.js` — the deterministic `?shot=` scenes.
- `game/src/main.js` — boot and the game loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

## Shots

`?shot=start|play|end&seed=1` stages a deterministic scene for screenshots: arrival, mid-puzzle, and the ending.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
