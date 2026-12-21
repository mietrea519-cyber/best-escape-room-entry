# The Tide Ledger — Escape the Sunken Customs House

![bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mietrea519-cyber/best-escape-room-entry/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mietrea519-cyber/best-escape-room-entry/reward.svg)

A point-and-click escape room game built for the
[make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

You are locked in a flooded customs house at night. One room, three locks on
the door — a **keypad**, a **brass padlock**, and a **chain wheel** — and every
answer is already in the room, most of it in plain sight: a tide chart stamped
with three seals, a clock stopped at the moment the tide turned, a crooked
painting, a locked desk drawer, and something glinting under the rug.

## How to play

Open `game/index.html` in a desktop browser (no network, no build step).

- Click objects to examine them; hover shows what each thing is.
- Click an inventory item, then click where to use it (sensible uses also work directly).
- Chain the clues in order: rug → drawer → crank; painting → safe → brass key;
  ledger + clock → keypad; crank → chain wheel; then push the door.
- The timer runs and the water rises. Hints unlock after 40 seconds without
  progress and cost 30 seconds each. `L` toggles the desk lamp, `Esc` closes a close-up.

## Layout

- `game/index.html` + `game/styles.css` — page chrome: title, lock chips, timer, inventory.
- `game/src/room-art.js` — the painted room on canvas, and the layout hotspots share.
- `game/src/hotspots.js` — what every clickable thing does, in puzzle-chain order.
- `game/src/closeups.js` — tide chart, ledger, books, clock, safe dials, keypad panels.
- `game/src/state.js` — inventory, locks, objectives, progressive hints.
- `game/src/hud.js` — timer, objective line, inventory bar, hint gating.
- `game/src/audio.js` — WebAudio foley: clicks, dials, unlocks, water. No audio files.
- `game/src/main.js` — boot, pointer handling, render loop, win screen.
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `screenshots/` — renders of the game itself; the first by name is the cover.

## License

MIT — see `LICENSE`.
