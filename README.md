# Wren and the Lantern Orchard

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/janiyabautista613/best-point-and-click-game-20261206/rank.svg)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/janiyabautista613/best-point-and-click-game-20261206/reward.svg)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **Make the best point and click game**.

## The game

Dusk has fallen on the lantern orchard, the great lantern has gone cold, and the gate home will only open for lantern-light. You are **Wren**, a young orchard-keeper in a red cloak. Click to walk the stone path, talk to **Bramble the fox** — who remembers everything you do — and solve the orchard's chain of favours:

1. Trade the **Honey Jar** to Bramble for his **Rusty Key**.
2. Open the **seed chest** and take the humming **Moonseed**.
3. Plant the Moonseed in the **dark lantern** and watch the orchard glow.
4. Walk through the **orchard gate**, home at last.

Wrong pairings get a witty refusal, never a silent combine-everything: the puzzles are solved from the story.

## How it plays

- **Click** a hotspot and Wren walks there, then acts — walking and using answer at once.
- **Hover** a hotspot to see what it answers back; the cursor changes over anything usable.
- **Click an inventory item**, then click where to use it. Keys `1`–`4` select items, `Tab` cycles hotspots, `Enter` picks the first dialogue choice, `Esc` closes dialogue, `M` mutes.
- Dialogue choices branch, and Bramble's lines change once you've fed him, opened the chest, or lit the lantern.
- All art is painted in code on a canvas (dusk sky, moon, lantern trees, fox, Wren) — no image files, no network requests, no libraries. Sound is a tiny synthesised WebAudio blip.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page
- `game/src/config.js` — tunables and every story line
- `game/src/art.js` — the painted scene, characters and item icons
- `game/src/state.js` — game state, inventory, NPC memory flags
- `game/src/dialogue.js` — Bramble's branching dialogue tree
- `game/src/puzzles.js` — hotspot actions and item pairings
- `game/src/input.js` — mouse/keyboard, click-to-walk
- `game/src/render.js` — HUD, dialogue box, inventory strip, win screen
- `game/src/main.js` — boot and frame loop
- `game/src/shots.js` — the maker's screenshot states (`?shot=start|talk|puzzle|end`)
- `screenshots/` — 4 real renders of the game's own code
- `main.ts` — the hand-in program (writes `dossier.json` via `vendor/makefun-game.ts`)

## License

MIT — see [LICENSE](LICENSE). SPDX-License-Identifier: MIT.
