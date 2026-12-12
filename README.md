# Ecos do Eclipse Anil — Echoes of the Indigo Eclipse

[![tests](https://github.com/luis-ota/ecos-do-eclipse-anil/actions/workflows/test.yml/badge.svg)](https://github.com/luis-ota/ecos-do-eclipse-anil/actions/workflows/test.yml)
[![play online](https://img.shields.io/badge/play-online-3fb950)](https://luis-ota.github.io/ecos-do-eclipse-anil/)

![Malady watches the eclipse over the city](docs/screenshots/title.png)

A 2.5D narrative adventure about guilt, time and second chances. Malady, an
anxious analyst haunted by the Torre Anil disaster, is thrown fifteen years
into her own past by an anomalous eclipse. In the Library of Souls she may
reweave five threads of her life — and live with the echoes.

Pixel characters walk original three-dimensional dioramas, lit and shadowed
per room, with turn-based encounters against the feelings she never said out
loud. Seven endings.

[**Play online**](https://luis-ota.github.io/ecos-do-eclipse-anil/) — or download
[the standalone HTML](dist/Ecos-do-Eclipse-Anil.html): one 1.8 MB file, fully
offline, no install.

Story text is in PT-BR (as authored); code and UI chrome are in English.

## Highlights

- **8 hand-built 3D sets** — apartment, street, library, park, office, tower
  site, sleepless home, the void — with painted floors, cutaway architecture,
  instanced props, particles and baked lighting.
- **9 animated pixel characters** with directional walk cycles, plus six
  dialogue portraits in three expressions each.
- **5 optional turn-based encounters** with attack choreography, guarding and
  a focus mechanic.
- **18 observations** that lower anxiety and unlock better choices.
- **A journal, dialogue log, settings, save/continue and an endings gallery**
  that persists between runs.
- **WebGL2 with a Canvas 2D fallback**, keyboard and touch controls, reduced
  motion, and a 30/60 FPS limiter.

## Screenshots

| The apartment | The park |
|---|---|
| ![Apartment interior](docs/screenshots/portrait.png) | ![Park with wildflowers](docs/screenshots/park.png) |

| An echo encounter | On a phone |
|---|---|
| ![Turn-based encounter](docs/screenshots/echo.png) | ![Mobile layout with touch controls](docs/screenshots/mobile.png) |

![The void, beyond the last memory](docs/screenshots/void.png)

The [contact sheet](docs/screenshots/overview.jpg) collects ten moments from
the prologue to an ending. It contains story spoilers.

## Play

```sh
bun run serve
```

Then open the printed URL. The page loads plain ES modules, a local copy of
Three.js and local fonts — no install and no network access needed.

Or open `dist/Ecos-do-Eclipse-Anil.html` directly. Browser saves are scoped to
the origin, so keep using the same file or address to continue a run.

Regenerate the standalone file after changes with `bun run build`.

Headless alternative: `bun run play` prints the story graph (nodes, flags and
all reachable endings) without a browser.

### Controls

| Input | Action |
|---|---|
| Click / tap ground | Walk there, or approach and interact with what you clicked |
| WASD / arrows | Walk |
| Shift | Run |
| E / Space / Enter | Interact, advance dialogue |
| J | Journal |
| L | Last 80 dialogue lines this session |
| Esc | Settings |

A direction key cancels a click route. Touchscreens get a directional pad and
an A button. Settings cover text speed, sound, reduced motion and a 30/60 FPS
limit.

## How it plays

Examine grounding details to calm Malady's anxiety meter. High anxiety hides
the composed, strategic options, so regulation is part of the puzzle. Each
memory ends in a single irreversible choice whose flags reshape later scenes,
the Archivist's comments and the present-day epilogue. The first four threads
can be played in any order; the fifth unlocks last and selects among seven
endings.

An optional echo guards each memory: win to lower anxiety by 10, lose and it
rises by 5, leave for free. None of them block the story.

## Performance

| Check | Result |
|---|---:|
| Automated tests | 50 passing, 0 failing |
| Assertions | 4,840 |
| Endings reachable | 7 / 7 |
| Encounters won in a real browser | 5 / 5 |
| Touch and 2D fallback paths | Passed |
| 1280×720 benchmark (software GPU) | 56 FPS, P95 24.5 ms |

Static lighting and shadows render once per room or viewport change; the
animated sprite layer is composited on a separate canvas. The three most
recent sets stay cached — returning to the library, which a run does six
times, dropped from ~400 ms to 26–47 ms per switch in the software-rendered
test browser. The WebGL pass is capped at 2.9 million pixels and the overlay
at 1.8 million.

The benchmark ran in Chromium on SwiftShader, a software renderer, so real
GPUs should be faster. This is a floor, not a claim about your machine.

## Test

```sh
bun test
```

Covers state rules, save migration, the content graph and all seven endings,
overworld collision and reachability, click-to-walk routing, and sprite
integrity. The story simulation (`bun run play`) confirms every ending is
reachable from the real data.

## Project layout

| Path | Role |
|---|---|
| `src/state.js` | Pure rules: effects, anxiety, choice visibility, ending ladder |
| `src/main.js` | Serialized play sessions, checkpoints, frame scheduling |
| `src/ui.js` | Title, dialogue, journal, gallery and ending screens |
| `src/overworld/engine.js` | Tile movement, collision, renderer selection |
| `src/overworld/diorama.js` | WebGL sets, camera, lighting, sprite projection |
| `src/overworld/fallback.js` | Canvas 2D renderer used when WebGL is unavailable |
| `src/overworld/maps.js` | Eight maps as data: grids, spawns, interactables |
| `src/overworld/sprites.js` | 14×18 pixel sprites and palettes |
| `src/echo.js`, `src/echo-rules.js` | Turn-based memory encounters |
| `src/audio.js` | Synthesized WebAudio score and effects |
| `src/content/` | The whole story as declarative data |
| `scripts/` | Standalone build, static server, story simulation, Pillow art |
| `tests/` | Bun test suite |
| `docs/GDD.md` | Design pillars, mechanics, ending ladder |
| `docs/HANDOFF.md` | Contracts, flag catalogue, decision log |

## Art and assets

All characters, sets and illustrations are original and generated from source
in `scripts/` with Pillow. Portraits live in `art/portraits.png`: each column
is a character, rows are neutral, distressed and determined.

Three.js is vendored with its license in `src/vendor/`. Pixelify Sans and
Spectral ship with their Open Font Licenses in `art/`. No game asset is copied
from another title.
