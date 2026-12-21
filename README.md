# lighthouse-keepers-last-shift
[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/verrydimah-cpu/lighthouse-keepers-last-shift/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/verrydimah-cpu/lighthouse-keepers-last-shift/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Lighthouse Keeper's Last Shift** — a one-room escape game. The hatch has
slammed and padlocked itself behind you, the lamp is dark, and a ship is
feeling for the channel in the storm. Everything you need is in this one
round room, in one frame: a tide chart whose peaks hide a code in plain
sight, a keypad safe, three rusted bearing dials, a great Fresnel lens, and
the padlocked hatch in the floor. Light the lamp so the ship survives — only
then may you climb down. Dawn is coming: you have eight minutes.

## How to play

- **Click** objects to examine or take them (oil can, matches, logbook…).
- Click an **inventory item**, then click where to use it.
- The safe keypad accepts mouse clicks or keys **0–9 + Enter** (Backspace clears).
- **Esc** steps back from a close-up, **H** asks for a hint — hints also
  appear on their own if you stall for 45 seconds.
- **R** retakes the shift after dawn or escape.

The puzzle chain rewards reading the room: the chart's four high-water peaks
open the safe; what's inside repairs the lamp mechanism; the chart's margin
marks set the dials; and the final lock only matters once the beam is
sweeping the rocks.

## Run it

Static files only — no build step, no network requests, all art and sound
drawn/synthesised in code (canvas 2D + WebAudio).

```sh
node serve.ts        # Node 22; serves game/ on http://localhost:8080
```

Or open `game/index.html` in any desktop browser. `node main.ts` copies
`game/` + `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
the make.fun `dossier.json`.

## Layout

- `game/index.html` — page shell
- `game/src/puzzle-state.js` — pure puzzle logic (headlessly testable)
- `game/src/room-art.js` — the lamp room, drawn in code
- `game/src/closeup-panels.js` — chart / logbook / keypad / dial close-ups
- `game/src/audio-synth.js` — procedural storm, clicks, ratchets, chimes
- `game/src/main.js` — input, HUD, inventory, game loop

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
