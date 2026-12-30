# Frostline — Curling Duel

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/kfzxh/frostline-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/kfzxh/frostline-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125)

An original, fully offline top-down curling game built for
[make.fun](https://make.fun)'s best curling game bounty. You are **red**,
the CPU is **yellow**. A match is **4 ends**, 4 stones per team per end,
alternating deliveries, with real hammer rules and closest-stone scoring.

## Play

Open `game/index.html` in any desktop browser — no server, no network
requests, no external assets. All artwork (ice, house, stones, brush
trail) is drawn on canvas at runtime. Or serve it the kit's way:

```
node serve.ts   # then open http://localhost:8080
```

- **Mouse / touch:** drag on the ice to aim (dotted line previews the path
  including curl; the ring marks the predicted resting spot), release to
  throw. Drag distance = power.
- **Curl:** Curl Left / Straight / Curl Right — the stone bends sideways,
  more so as it slows down.
- **Sweeping:** while your stone slides, hold on the ice, hold the
  **HOLD TO SWEEP** button, or hold **Space**. Sweeping melts a slick
  path: less friction, less curl, and a visible brush trail stays on
  the ice.
- **Keyboard:** ←/→ fine aim, ↑/↓ power, **A**/**D** curl, **Space**
  throw (hold to sweep), **R** new match.

Rules enforced: hog-line violations are removed, stones past the back
line or off the sheet are out, collisions are elastic with spin transfer
so takeouts and raises behave naturally. The CPU (Easy / Normal / Hard)
draws to the button, guards when it holds shot stone, and plays firm
takeouts against yours.

## Layout

| Path | What |
| --- | --- |
| `game/index.html` | Page structure: scoreboard, canvas stage, controls |
| `game/style.css` | Layout, power meter, overlay, responsive/touch styling |
| `game/src/state.js` | Constants, match state, ice texture |
| `game/src/match.js` | Ends, hammer, deliveries, scoring |
| `game/src/input.js` | Mouse, touch and keyboard controls |
| `game/src/physics.js` | Friction, curl, collisions, sweeping trail |
| `game/src/ai.js` | CPU opponent (draw / guard / takeout) |
| `game/src/render.js` | Sheet, house, stones, brush trail, in-canvas HUD |
| `game/src/hud.js` | DOM scoreboard and overlay sync |
| `game/src/shots.js` | `?shot=` screenshot presets (see `shots.json`) |
| `game/src/main.js` | Game loop and match start |
| `main.ts` | Hands the entry in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |
| `screenshots/` | 4 screenshots of the game itself; `1-cover.jpg` is the cover |

Hand it in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT — see `LICENSE`.
