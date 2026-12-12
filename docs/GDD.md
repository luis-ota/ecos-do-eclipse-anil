# Ecos do Eclipse Anil — Game Design Document

Source material: the author's Obsidian note "Ecos do Eclipse Anil"
(`luis-ota/obsidian-git-sync`, `pessoal/ideias/Jogos/untitled/Untitled.md`).
Story text stays PT-BR as authored; code, identifiers and UI chrome are English.

## Pillars

1. **Guilt you can revisit** — Malady, 30, anxious analyst, is thrown 15 years
   into her past by an anomalous solar eclipse after the Torre Anil disaster.
2. **Five threads** — five life moments she may try to reweave from the
   Library of Souls, guided (and possibly used) by the Archivist.
3. **Every choice has a cost and an echo** — immediate consequences plus flags
   that reshape later memories and the present-day epilogue.
4. **Anxiety as a system** — a visible 0–100 meter. High anxiety hides the
   calm/strategic options. Self-regulation through observation is a mechanic,
   not flavor.

## Core loop (overworld exploration)

The presentation is a **2.5D overworld** with pixel characters in original
three-dimensional sets. Exploration drives episodes:

1. **Walk** a memory map (apartment, street, library hub, park, office,
   tower site, sleepless home, void).
2. **Examine** objects/NPCs. Examinables are observations: grounding details
   that lower anxiety and unlock fuller choices (`minObserved`) in the
   episode that follows.
3. **Trigger** the episode by interacting with its key NPC/object
   (valentões in the park, Henderson in the office, Marcus at the tower,
   the desk chair at home, the Archivist in the void). The library pedestals
   are shortcuts to the same episodes.
4. **Choose** once per episode from the choices visible at that moment
   (conditional visibility re-evaluated against current flags/anxiety/
   observations). The choice sets flags, shifts anxiety, and plays its
   response; a return scene in the Library marks the thread rewoven.
5. **Return to the hub**, talk to the Archivist (reactive lines), pick the
   next thread.

An earlier visual-novel renderer (`src/render.js`) was deleted in the pivot;
the overworld replaced the scene player entirely.

## Structure

- Intro (overworld): grey apartment → examine the window → anomalous eclipse
  → waking on the street fifteen years ago → the Library door.
- Hub: Biblioteca das Almas. Threads 1–4 playable in any order; thread 5
  (confronting the Library itself) unlocks only after all four.
- Threads (books):
  1. *O Carvalho Testemunha* — age 8, friend Lia bullied in the park.
  2. *Dados Dissonantes* — age 23, misread chart, supervisor Henderson.
  3. *Sussurros na Estrutura* — silenced engineer Marcus Thorne, Torre Anil.
  4. *O Último Alerta Ignorado* — the night before the final warning.
  5. *O Coração do Eclipse* — purpose, acceptance, confrontation, or exit.
- Epilogue: consequence cards for Lia, Henderson, Marcus and Malady,
  selected by flags, followed by one of seven endings.

## Mechanics

- **Observation** — each memory holds examinable details (objects, documents,
  conversations). Observing unlocks fuller choices (`minObserved`) and lowers
  anxiety. All shipped observations are grounding (negative delta);
  re-observing is idempotent — never double-applies.
- **Branching choices** — data-defined (`requires`, `effects.set`,
  `effects.anxiety`, `response`). Conditional visibility is evaluated by one
  pure function against live state — no per-scene branching code.
- **Anxiety meter** — 0–100, starting at 50. Radical/courageous acts raise
  it; grounding observations and acceptance lower it. `strategicWarning`
  requires anxiety ≤ 70: the "clean" path to preventing the disaster is a
  regulation test. (Proven by the headless golden path: positive observation
  deltas once broke this choice by pushing anxiety over the threshold.)
- **Endings ladder** (deterministic, `resolveEnding` in `src/state.js`):
  confront → F; radical + ignored Marcus → G; radical → C;
  ethical prevention + purpose → A; ethical prevention → B;
  purpose with courage ≥ 2 → B; acceptance while calm → B;
  breaking the cycle → E; otherwise → D. All seven reachable and tested
  (`bun run play` proves it headlessly).
- **Save** — automatic at every map load, observation, and choice
  (localStorage), Continue on the title screen, plus a persistent endings
  gallery (A–G) across runs. Resume restores the saved tile and facing;
  mid-dialogue progress is intentionally not saved.

## Presentation

- Static 3D sets use a perspective camera, per-map lights, painted textures
  and a cached shadow pass. The camera pans over an overscanned render.
  Animated 14×18 sprites, dust and interaction markers are projected onto
  a separate transparent canvas. Canvas 2D alone is the compatibility path.
- The score changes with each map and ending. Anxiety changes its intensity;
  dialogue lowers the music. Audio starts on the first user gesture.
- Optional turn-based echoes reward observation. Their only story effect
  is the bounded anxiety change; they never gate a story decision directly.

## Architecture (brief — full reference in `docs/HANDOFF.md`)

- Story is declarative data under `src/content/`; `src/state.js` holds all
  rules as pure, tested functions. No engine-wrapper layer.
- `src/overworld/` owns pixels+movement, `src/ui.js` owns the DOM,
  `src/main.js` only routes. Every file stays well under 1000 lines.
- ES modules served statically with vendored Three.js; run `bun test` remotely.
