# Tidebound Lanterns

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/satsuki-sys/best-roguelike-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/satsuki-sys/best-roguelike-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder that plays offline in a desktop browser.
You are the lantern keeper of a drowned archipelago: the lighthouse has gone
dark, and the tide-road home is sinking room by room. Chart a branching map
of flooded islets, draft a deck of lantern-cards battle by battle, read every
foe's intent before it strikes, gather relics from wrecks and elites — and
relight the light before your last flame goes out.

## What's in a run

- **A branching tide-map** — 10 floors of rooms (battles, elites, rest
  lanterns, treasure wrecks, a tide shop, strange events) ending at the
  Dark Lighthouse, where The Extinguisher waits.
- **Turn-based card combat** — a hand of cards, draw and discard piles, a
  3-energy lantern orb, block, and statuses with this game's own names:
  Soaked (+50% damage taken), Dimmed (−25% damage dealt), Smolder (burns
  each turn), Bright (+damage per hit).
- **Enemy intents, always shown** — the banner over each foe is exactly what
  it will do when you end your turn: attack, multi-hit, guard, grow, curse,
  or charge a heavy blow.
- **Deckbuilding** — draft 1 of 3 cards after every victory (24-card pool:
  attacks, skills, powers), forge cards to their stronger “+” printing at
  rest lanterns, buy and cut cards at the shop, and bend the rules with
  10 relics.
- **Win and lose endings** with run stats, then a fresh tide: every run
  reshuffles the map, the draft, and the foes from a new seed.
- **Synthesized sound** — every chime, splash, and sting is WebAudio; the
  game ships no audio, image, or font files and makes no network requests.

## Controls

- Mouse: click a glowing room; click a card, then click its target; click
  **End Turn** when your lantern is spent.
- Keyboard: `1`–`9` play cards, `←`/`→` choose target or room, `Enter`
  confirm / end turn, `D` deck view, `H` help, `M` mute, `Esc` close,
  `R` new run after the ending.

## Run it

Serve `game/` with any static file server and open `index.html`, or:

```sh
node serve.ts   # http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` to the output and writes
`dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, taken from the fixed
showcase states in `shots.json` (`?shot=cover|map|reward|boss`).

## Layout

- `game/index.html`, `game/styles.css` — the stage and its look
- `game/src/main.js` — run state machine, screens, input, showcase states
- `game/src/combat.js` — hand/draw/discard/energy/intent engine
- `game/src/cards.js` — card pool, starter deck, relics
- `game/src/enemies.js` — foes and their intent patterns
- `game/src/map.js` — branching tide-road generation
- `game/src/art.js` — all artwork as inline SVG
- `game/src/render.js` — DOM rendering: cards, fighters, floaters
- `game/src/audio.js` — WebAudio sound recipes
- `game/src/rng.js` — seeded random numbers
- `main.ts`, `vendor/makefun-game.ts` — the make.fun hand-in

MIT licensed; see `LICENSE`.
