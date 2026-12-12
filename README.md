# galeseed-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Putra2230/galeseed-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Putra2230/galeseed-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**GALESEED — Deck of the Sky Garden.** A complete roguelike deckbuilder in the
browser: climb 13 branching garden rows, draft a deck from the cards you win,
gather relics, read every storm-pest's telegraphed intent, and prune the
Withering Gale at the top. 30 original cards, 11 enemies with move patterns,
12 relics, events, a shop, campfires, card upgrades and removals — all art
drawn as inline SVG, all sound synthesized, zero network requests.

Play with mouse or keyboard (`1`–`9` select a card, `Enter` ends the turn,
`M` map, `D` deck, `H` help). Add `?seed=anything` to replay a run.

## Run it

```sh
node serve.ts            # or any static server over game/
# then open http://localhost:8080
```

Hand-in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game, plain static files, no build step
  - `game/js/data-cards.js` · `data-enemies.js` · `data-relics.js` — the content
  - `game/js/combat.js` — energy, piles, Block, Blight, intents
  - `game/js/state.js` — run state and the branching map
  - `game/js/render.js` — every screen; `game/js/art.js` — all SVG art
  - `game/js/main.js` — flow and input; `game/js/audio.js` — synth SFX
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game

---

<sub>Entered on [make.fun](https://make.fun/?ref=y42a41xa&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
