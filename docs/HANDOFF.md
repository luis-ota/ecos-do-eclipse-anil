# HANDOFF — Ecos do Eclipse Anil (Echoes of the Indigo Eclipse)

> **Historical handoff:** the contracts and review notes below describe the
> original 2D prototype. For the current 2.5D renderer, play loop, journal,
> echoes and checkpoint behavior, see `README.md` and `docs/GDD.md`.

## 1. What this is

A narrative browser game about guilt, time, and second chances. Malady, a
30-year-old anxious analyst haunted by the **Torre Anil** disaster, is thrown
15 years into her own past by an anomalous solar eclipse. In the **Biblioteca
das Almas** (Library of Souls) she may reweave five moments of her life,
guided — and possibly used — by the **Arquivista** (the Archivist). Every
choice costs anxiety and echoes into the present-day epilogue; seven endings
(A–G).

- **Source canon:** the author's Obsidian note
  `luis-ota/obsidian-git-sync` → `pessoal/ideias/Jogos/untitled/Untitled.md`
  (title story: Malady, Torre Anil, Biblioteca das Almas, o Arquivista).
- **Presentation reference:** Pokémon Black (2D sprites + height/depth cues,
  y-sorted draw order, shadows). Real 3D was considered and rejected — all
  rendering is Canvas 2D, no assets.
- **Language split:** story text stays PT-BR exactly as authored (authored-
  content exemption); all code, identifiers, UI chrome and docs are English.

## 2. How to run / play / test

Zero dependencies, ES modules, no build step. Runtime is **Bun** only
(project rule: never `node`/`npm`/`npx`).

| Command | What it does |
|---|---|
| `bun run serve` | Static dev server (`scripts/server.ts`, `PORT` env, default 5173). Prints the URL. |
| `bun run play` | Headless proof (`scripts/play.js`): drives the real rules through 7 choice scripts, prints one line per ending, exits non-zero unless all 7 are reached. |
| `bun test` | Unit/integrity tests. **Must run inside an instabox** (project rule) — see below. |
| `bun build src/main.js --target=browser --outfile=/tmp/opencode/bundle.js` | Syntax/bundle check only; the game itself needs no build. Output is disposable. |

### Tests in an instabox (mandatory)

```sh
instabox create --name ecos-tests --delete-after 2h --meta session=$OPENCODE_SESSION_ID
instabox push <box> .            # per instabox CLI usage in ~/.agents/INFRA.md
instabox exec <box> -- bun test  # tests never run on the local machine
instabox exec <box> -- bun run play
instabox rm --yes <box>          # always delete, even on failure
```

Test files: `tests/state.test.js` (rules), `tests/content.test.js` (content
graph), `tests/overworld.test.js` (maps, reachability, sprite contract).

## 3. Architecture map

### File-by-file

| File | Responsibility |
|---|---|
| `index.html` | Shell: canvas `#scene`, HUD, title/ending screens, dialogue overlay, touch controls. Loads `src/main.js` as a module. |
| `styles.css` | All styling (indigo/violet/crimson). UI layer only. |
| `src/main.js` | **Routing only:** title → maps → dialogues → endings, input listeners, single rAF loop, fade transitions, HUD buttons, touch controls. No rules, no pixels. |
| `src/state.js` | **Pure rules:** state shape, `applyChoice`, `recordObservation`, choice visibility, thread gating, ending ladder. No DOM/storage/rendering. |
| `src/save.js` | localStorage persistence with **injectable storage** (tests pass fakes). Run save + endings gallery. |
| `src/ui.js` | **DOM only:** title screen, typewriter dialogue + choice menus, ending screen, HUD, toasts. |
| `src/audio.js` | Synthesized WebAudio score + SFX. No imports, no assets. Moods + generative beds. |
| `src/content/index.js` | Assembles content modules into `SCENES`, `THREADS`, re-exports endings/epilogue/library comments. The only place modules meet. |
| `src/content/intro.js` | Prologue scenes (§5.1). |
| `src/content/thread1..5.js` | One module per thread: `{ thread, scenes }` pure data. |
| `src/content/endings.js` | `ENDINGS` A–G: `{ title, text, vo }` PT-BR. |
| `src/content/epilogue.js` | `EPILOGUE_CARDS`: consequence vignettes keyed by flag (plus one unconditional card). |
| `src/content/library.js` | `LIBRARY_COMMENTS`: reactive Archivist hub lines (`whenFlag` / `whenThreadDone`). |
| `src/overworld/engine.js` | **Pixels + movement:** tile map, collision, camera, y-sorted Canvas 2D rendering, pseudo-3D props, eclipse/particle backdrops. Exports `Overworld`, `tileAt`, `isWalkable`, `TILE_SIZE`. |
| `src/overworld/maps.js` | 8 maps as data: grids, spawns, entities (§4.5). |
| `src/overworld/sprites.js` | Pixel-sprite data (all 7 characters) + `drawSprite` (§4.7). |
| `scripts/play.js` | Headless 7-ending proof using the real state functions. |
| `scripts/server.ts` | `Bun.serve` static server for local play. |
| `tests/*.test.js` | State rules, content-graph integrity, overworld reachability + sprite contract. |
| `docs/GDD.md` | Design intent (pillars, loop, endings). Tighter than this file. |
| `docs/HANDOFF.md` | This file: implementation reference. |
| `README.md` | Short player-facing summary + layout table. |

### Layer rules (do not cross)

1. `state.js` — pure rules only; unit-testable, no side effects.
2. `content/*` — data only; no logic, no imports of engine/UI/state.
3. `overworld/engine.js` — pixels + movement; knows tiles/entities, never story rules.
4. `overworld/maps.js` / `sprites.js` — data + sprite drawing primitive.
5. `ui.js` — DOM only; rules come from `state.js`, pixels from engine.
6. `main.js` — routing only; wires the layers, owns flow/token/fades.
7. `audio.js` — synth only; called by `main.js`/`ui.js`, never decides flow.
8. `save.js` — persistence only; storage injectable, every access guarded.

### Standards in force (thermo-nuclear review)

- **No file > 1000 lines; currently none > 650** (`engine.js` is the largest
  at ~622 — keep it that way, split painters/themes before growing it).
- **No dead code.** `src/render.js` (old VN renderer) was deleted in the
  pivot; do not resurrect a parallel renderer.
- **Story is declarative data.** Adding a scene/choice/ending adds data,
  never control flow. One pure function (`visibleChoices`) evaluates all
  conditional visibility.
- **No engine-wrapper layer.** Navigation in the overworld flow is entity
  actions + `completesThread` lookup in `main.js`; `goto`/`@hub`/`@epilogue`
  sentinels remain in data for `play.js` and integrity tests.

## 4. Contracts

### 4.1 State shape (`src/state.js`)

```js
createGame() => {
  flags: {},              // story flags (§5.4) + engine flags seen:*/started:*
  anxiety: 50,            // 0..100, clamped on every change
  observed: {},           // sceneId -> [observationId, ...]
  threadsDone: [],        // e.g. ['thread1', ...]
  history: [],            // [{ sceneId, choiceId }]
  finishedEnding: null,   // 'A'..'G' once resolved
  // mapId is added dynamically by main.js loadMap() and persisted.
}
```

Exported functions:

| Function | Contract |
|---|---|
| `createGame()` | Fresh state above. |
| `applyChoice(state, scene, choice)` | Applies `effects.set` flags + anxiety delta (clamped), pushes `{sceneId, choiceId}` to history. Mutates and returns state. |
| `recordObservation(state, sceneId, observation)` | First time only: records id, applies `observation.anxiety`. Returns `true` if newly recorded, `false` on repeat (idempotent). |
| `enterScene(state, scene)` | If `scene.completesThread` and not already done, appends it to `threadsDone`. |
| `visibleChoices(state, scene)` | Filters `scene.choices` by `requires` (§4.2). Evaluated at choice time against current state. |
| `canEnterThread(state, thread)` | `false` if thread already done or any `requiredThreads` missing; else `true`. Enforced in `main.js runAction` (sealed-volume Archivist line when gated), `play.js`, and tests. |
| `endingFacts(state)` | Derived facts for the ladder: `courage`, `alliedMarcus`, `helpedMarcus`, `ignored`, `preventedRadically`, `preventedEthically`, `towerPrevented`. |
| `resolveEnding(state)` | Priority ladder in §4.9. Returns `'A'..'G'`. |

### 4.2 Choice `requires` DSL (all kinds)

```js
requires: {
  flag: 'someFlag',        // flags[someFlag] truthy
  notFlag: 'blockedFlag',  // flags[blockedFlag] falsy
  threadDone: 'thread1',   // threadsDone includes it
  minObserved: 2,          // observed[scene.id].length >= 2
  maxAnxiety: 70,          // anxiety <= 70 (hides strategicWarning above 70)
  minAnxiety: 60,          // anxiety >= 60
}
```
All present keys must pass (AND). Absent `requires` = always visible.

### 4.3 Effects shape

```js
effects: {
  set: { someFlag: true },  // merged into state.flags (either key optional)
  anxiety: -8,              // delta, clamped to 0..100; non-finite ignored
}
```

### 4.4 Scene schema (`src/content/*`)

```js
{
  id: 't1-park', locale: 'park', title: 'A Promessa no Parque', // title shown in HUD during episode
  lines: [{ who: 'narration'|'malady'|'archivist'|..., text: '...' }], // >= 2 lines (tested)
  observations?: [{ id, label, text, anxiety }],   // wired to map entities via obsId/obsScene
  choices?: [{ id, label, requires?, effects, response: [lines], goto }],
  completesThread?: 'thread1',  // on return scenes; enterScene() marks done
  goto?: 'scene-id' | '@hub' | '@epilogue',        // data-level navigation (play.js/tests)
}
```
Speakers wired in `ui.js` `SPEAKER_LABELS`: `malady`, `archivist`
("O Arquivista"), `narration`, `young-malady`, `lia`, `henderson`, `marcus`,
`news`. `ui.js _playLine` lowercases `who` (`whoKey`) for both the label
lookup and the CSS class, so thread 5's capitalized
`who: 'Malady' | 'Arquivista'` values normalize correctly. Unknown `who`
still renders raw.

### 4.5 Map schema + tiles + entities (`src/overworld/maps.js`)

```js
MAPS = {
  apartment: { id, name /* PT-BR */, locale, theme, grid: [string...],
               spawns: { start: {x,y,dir}, fromThread?: {...} },
               entities: [entity...] },
  // keys: apartment, street, library, park, office, tower, home, void (exactly 8)
}
```
Tile chars (terrain only; props/NPCs are `entities` and solid by default):

| Char | Meaning | Walkable |
|---|---|---|
| `#` | wall (full-height front face + top cap in engine) | no |
| `.` | floor | yes |
| `,` | rug (interior accent) | yes |
| `G` | grass | yes |
| `P` | path | yes |
| `D` | door mat inside walled border | yes |
| `~` | void (thread-5 backdrop) | yes |

Entity fields: `{ id, x, y, kind, prop?, sprite?, dir?, label, lines?,
obsScene?, obsId?, action?, solid? }`.

- **Kinds:** `npc` (sprite or fallback figure), `object` (prop),
  `trigger` (invisible-ish interactable, usually `solid:false`).
- **Actions enum** (handled in `main.js runAction`): `intro-window`,
  `library-door`, `archivist-talk`, `thread1`…`thread5`. Anything else is
  ignored.
- **Interaction resolution** (`engine.frontInteractable`): first entity on
  the tile in front of the player (by facing); else a non-solid entity on
  the player's own tile.
- Grids must be rectangular and `#`-bordered (tested).

### 4.6 Engine API (`src/overworld/engine.js`)

```js
TILE_SIZE = 32
tileAt(map, tx, ty)        // grid char; '#' out of bounds
isWalkable(map, tx, ty)    // tile walkable AND no solid entity there
class Overworld {
  constructor(canvas)      // canvas 2D ctx, resize observer
  setMap(map, spawn)       // spawn: {x,y,dir} or key into map.spawns
  update(dt, input)        // input {x,y} or {dx,dy} or {left,...}; 3.4 tiles/s; feet hitbox 18x10px
  draw(t)                  // t = seconds; camera clamped; y-sorted entities+player
  frontInteractable()      // entity or null (§4.5)
  resize()                 // DPR-aware (max 2), re-checked every draw
  get map() / get theme() / get playerTile()
  controlsEnabled          // main.js toggles during dialogue
  player                   // { px, py, dir, moving, walkPhase, frame }
}
```
Rendering notes: themes per locale (floor checker, walls with fake top
face, tall-prop shadows), seeded particles (dust in library/void, leaves in
park, light shafts in library, eclipse in void). Player/NPC sprites via
`drawSprite` (direct call in `callSprite`, §4.7) with a `drawFigure`
fallback for unknown sprite names.

### 4.7 Sprites API (`src/overworld/sprites.js`) — verified

Contracted API:

```js
SPRITES, SPRITE_PALETTES,
drawSprite(ctx, spriteName, dir, frameIndex, x, y, scale = 2)  // x,y = feet-center
```
- All 7 characters defined: `malady`, `youngMalady`, `lia`, `bully`,
  `henderson`, `marcus`, `archivist` — 42 frames total (7 sprites ×
  `down/up/left` × 2 frames), each 18 rows × 14 cols. Dims, palettes and
  mirroring verified by the sprites worker + `tests/overworld.test.js`
  sprite contract (no `// MORE_SPRITES` placeholder remains).
- 14×18 grids, bottom-center anchored at `(x, y)` (feet). Chars:
  `.` transparent, `H` hair, `S` skin, `C` coat, `P` pants, `B`
  boots/eyes, `A` accent. `right` is mirrored `left`. Palette per sprite
  name in `SPRITE_PALETTES`.
- **Engine call (fixed):** `engine.js callSprite()` makes one direct call,
  `drawSprite(ctx, name, dir, frame, x, y, scale)` — the earlier
  signature-introspection adapter was removed. `drawSprite` returns
  `undefined` for unknown names; `callSprite` returns `true` once called,
  so the `drawFigure` fallback only fires when `drawSprite` itself is
  unavailable.

### 4.8 Audio API (`src/audio.js`)

```js
new GameAudio()
.init()            // create/resume AudioContext; called on first pointerdown (main.js)
.setMuted(bool)    // gain ramp + suspend/resume
.setMood(mood)     // 'calm' | 'tense' | 'library' | 'eclipse' | 'home'
.uiClick() .page() .observation() .choice() .sting() .eclipseSting()
```
Moods are generative beds (chord/pulse/gliss+rumble) + scheduled events
(thumps, noise). `main.js` maps locales → moods: apartment→calm,
home→tense, street→eclipse, library→library, park→calm, office→tense,
tower→tense, void→library. (The `home` mood config exists but is unused by
the home map, which maps to `tense`.)

Save API (`src/save.js`, storage injectable):
`saveGame(state, storage?)`, `loadGame(storage?)`, `clearSave(storage?)`,
`loadUnlockedEndings(storage?)`, `unlockEnding(letter, storage?)`.
Keys: `ecos-do-eclipse-anil:save:v1` (full run state incl. `mapId`),
`ecos-do-eclipse-anil:meta:v1` (`{ endings: ['A', ...] }` gallery).

### 4.9 Ending ladder (verbatim priority, `state.js resolveEnding`)

Derived facts (`endingFacts`): `courage = intervenedLia + firmHenderson +
alliedMarcus` (0–3); `alliedMarcus = marcusAlliance || marcusUnited`;
`preventedRadically = leakedDocs || falseAlarm || sabotage`;
`preventedEthically = strategicWarning && (alliedMarcus || (firmHenderson
&& intervenedLia))`.

Priority (first match wins — copy exactly):

1. `confrontArchivist` → **F**
2. `preventedRadically && ignoredMarcus` → **G**
3. `preventedRadically` → **C**
4. `preventedEthically && purposeAction` → **A**
5. `preventedEthically` → **B**
6. `purposeAction && courage >= 2` → **B**
7. `acceptance && anxiety < 70` → **B**
8. `breakCycle` → **E**
9. otherwise → **D**

## 5. Story / content map

### 5.1 Intro chain → hub flow

1. **New game** (`apartment` map) → `intro-1-apartment` lines auto-play
   (flag `seen:intro1`). Optional observations: desk-data, pill.
2. **Window** (`intro-window` action, apartment north wall) → eclipse sting
   + `intro-2-eclipse` lines (flag `seen:intro2`) → fade to `street` →
   `intro-3-street` lines (flag `seen:intro3`). Street observations:
   newspaper-date, shop-fronts.
3. **Library door** (east edge of street, `library-door` action) →
   `library-arrival` lines with the Archivist (flag `seen:library`) →
   `library` hub map. Library observations: blank-books, pedestal-glow.
4. **Hub:** five pedestals (`thread1`…`thread5`) + Archivist NPC
   (`archivist-talk` → last 2 matching `LIBRARY_COMMENTS`, §5.5). Threads
   1–4 in any order; thread 5 gated (§5.2) — `runAction` checks
   `canEnterThread` and shows the sealed-volume Archivist line when gated.
   **Pedestals transport, they don't start episodes:** interacting with a
   pedestal fade-transports Malady into that thread's map (park / office /
   tower / home / void) for free exploration and observation gathering;
   the episode (`runThread`) starts only at the in-map trigger NPC. After
   threads 1–4: choice → response → return scene → back to library
   `fromThread` spawn.
5. **Thread 5** → choice → `t5-return` → ending screen (epilogue cards +
   ladder ending) → save cleared → Play again / Title.

### 5.2 Thread table

| ID | Book title (PT) | Map | Trigger entity | Entry scene | Return scene (`completesThread`) |
|---|---|---|---|---|---|
| thread1 | O Carvalho Testemunha | `park` | `bully-one`/`bully-two` NPCs (`action: thread1`); library pedestal transports to `park` | `t1-park` | `t1-return` |
| thread2 | Dados Dissonantes | `office` | `henderson` NPC; library pedestal transports to `office` | `t2-office` | `t2-return` |
| thread3 | Sussurros na Estrutura | `tower` | `marcus` NPC; library pedestal transports to `tower` | `t3-site` | `t3-return` |
| thread4 | O Último Alerta Ignorado | `home` | `desk-chair` trigger (`solid:false`); library pedestal transports to `home` | `t4-home` | `t4-return` |
| thread5 | O Coração do Eclipse | `void` | `archivist` NPC in void; library pedestal transports to `void`. **`requiredThreads: [thread1..4]`** (enforced in `runAction`) | `t5-final` | `t5-return` → epilogue |

Thread schema: `{ id, bookTitle, locale, entryScene, requiredThreads? }`.
Entry flow (`main.js runAction`, `THREAD_MAP` gate): `canEnterThread` check
first (sealed-volume line if gated) → if `state.mapId === 'library'`, the
pedestal fade-transports to the thread map and returns; otherwise (already
in-map) `runThread` starts the episode. Episode flow: `enterScene` →
`started:<id>` flag → `ui.playEpisode` (lines, then `visibleChoices` at
choice time) → `applyChoice` → response lines → return scene
(`enterScene` marks done) → library (or epilogue for thread5).
**Observations are gathered on the map before the episode trigger is
interacted with** — the shipped overworld flow, and what makes
`minObserved` choices (firm / alliance / united / sabotage) reachable.

### 5.3 Choices → flags (anxiety deltas in parentheses)

| Scene | Choice → flag (Δ) | Requires |
|---|---|---|
| `t1-park` | `intervene` → `intervenedLia` (−8) · `silent` → `silentLia` (+8) | — |
| `t2-office` | `firm` → `firmHenderson` (+10) · `firm-plain` → `firmHenderson` (+4) · `silent` → `silentHenderson` (+8) | `firm`: `minObserved: 1` |
| `t3-site` | `anonymous` → `marcusAnonymous` (+6) · `alliance` → `marcusAlliance` (+12) · `united` → `marcusUnited` (+16) · `ignore` → `ignoredMarcus` (+10) | `alliance`: ≥1 · `united`: ≥2 |
| `t4-home` | `leak` → `leakedDocs` (+18) · `false-alarm` → `falseAlarm` (+20) · `sabotage` → `sabotage` (+22) · `strategic` → `strategicWarning` (+6) | `sabotage`: ≥1 · `strategic`: `maxAnxiety: 70` |
| `t5-final` | `purpose` → `purposeAction` (−6) · `acceptance` → `acceptance` (−10) · `confront` → `confrontArchivist` (+8) · `break-cycle` → `breakCycle` (+14) | — |

### 5.4 Full story-flag catalogue

Every flag set by any choice, its meaning, and its consumers
(`endingFacts` / `resolveEnding` / epilogue card / library comment):

| Flag | Meaning | Used by |
|---|---|---|
| `intervenedLia` | Stood up for Lia (age 8) | courage +1; `preventedEthically` (with firmHenderson); epilogue `lia-remembered`; library comment |
| `silentLia` | Stayed silent about Lia | epilogue `lia-silent` only |
| `firmHenderson` | Corrected Henderson firmly (either firm variant) | courage +1; `preventedEthically` (with intervenedLia); epilogue `henderson-firm`; library comment |
| `silentHenderson` | Let Henderson's error pass | epilogue `henderson-silent` only |
| `marcusAnonymous` | Sent Marcus data anonymously | `helpedMarcus` (not allied); epilogue `marcus-anonymous`; library comment |
| `marcusAlliance` | Cautious alliance with Marcus | allied → courage +1, `preventedEthically`; epilogue `marcus-alliance` |
| `marcusUnited` | United front with Marcus | allied (same as above); epilogue `marcus-united`; library comment |
| `ignoredMarcus` | Ignored Marcus entirely | `ignored` → radical+ignored = ending G; epilogue `marcus-ignored`; library comment |
| `leakedDocs` | Leaked dossier to journalist | `preventedRadically`; epilogue `docs-leaked`; library comment |
| `falseAlarm` | Anonymous false alarm | `preventedRadically`; epilogue `false-alarm`; library comment |
| `sabotage` | Calculated sabotage of secondary system | `preventedRadically`; epilogue `sabotage`; library comment |
| `strategicWarning` | Impeccable strategic warning (needs anxiety ≤ 70) | `preventedEthically` (with allies); epilogue `strategic-warning`; library comment |
| `purposeAction` | Channel pain into rebuilding (thread 5) | ending A (ethical+purpose), B (purpose+courage≥2); epilogue `purpose-action` |
| `acceptance` | Accepted shared guilt (thread 5) | ending B when anxiety < 70; epilogue `acceptance` |
| `confrontArchivist` | Confronted the Archivist (thread 5) | ending F (top priority); epilogue `archivist-confronted` |
| `breakCycle` | Left the Library (thread 5) | ending E (fallback after B paths); epilogue `cycle-broken` |

Engine flags (set by `main.js`, not choices): `seen:intro1`,
`seen:intro2`, `seen:intro3`, `seen:library` (intro gating + resume
derivation), `started:thread1..5` (resume derivation). `finishedEnding` is
a state field, not a flag.

### 5.5 Epilogue cards + library comments selection rules

- **Epilogue** (`main.js epilogueCards`): card shows iff
  `(!card.flag || flags[card.flag]) && (!card.threadDone ||
  threadsDone.includes(card.threadDone))`. First card
  (`return-to-present`) has no condition and always shows. 17 cards total.
- **Library comments** (`main.js pickLibraryComments`): pool = comments
  matching `whenFlag`/`whenThreadDone` (in file order), else the
  unconditional defaults; take the **last 2** (`slice(-2)`) — late entries
  win, so thread-5 unlock line (after thread-flag lines) takes precedence.

### 5.6 Endings A–G (condition → title PT)

| Ending | Condition (see §4.9) | Title |
|---|---|---|
| A | Ethical prevention + purpose | A Arquitetura de um Novo Amanhã |
| B | Ethical prevention · or purpose+courage≥2 · or acceptance while anxiety<70 | A Analista Vigilante |
| C | Radical prevention (not ignored) | O Preço da Mudança |
| D | Fallback (nothing worked) | Ecos em um Quarto Vazio |
| E | Break the cycle | A Curadora do Que Foi |
| F | Confront the Archivist | Além do Eclipse |
| G | Radical prevention + ignored Marcus | A Cascata Imprevista |

All seven reachable: proven headlessly by `bun run play`.

## 6. Decision log (settled — do not relitigate)

- **2026 (pivot): Presentation VN → 2D pseudo-3D overworld.** Old
  `src/render.js` scene player deleted. Reference: Pokémon Black — 2D
  sprites + height/depth cues (fake top faces, tall-prop shadows), y-sort,
  ellipse shadows. Real 3D considered and rejected: zero-asset Canvas 2D
  shipped instead.
- **Story PT-BR vs code/UI English** (authored-content exemption). Map
  names, book titles, lines, endings stay PT-BR; identifiers, routes, HUD,
  errors, docs stay English.
- **Observations are grounding (negative anxiety).** Every observation in
  shipped content lowers anxiety. The `play.js` golden-path failure proved
  positive observation deltas (present in an earlier draft) pushed anxiety
  over 70 and hid `strategicWarning`, breaking the intended strategic
  choice. `maxAnxiety: 70` is the regulation test: calm minds see the
  composed option; panicked minds don't.
- **Threads 1–4 any order; thread 5 gated** (`requiredThreads`). Choice
  visibility is re-evaluated at choice time (`visibleChoices` in
  `ui.playEpisode`), so state gathered during exploration counts.
- **In overworld flow, observations come before episode triggers.** Walk
  the memory map, examine obs entities, then interact with the trigger
  NPC/object to start the episode. Library pedestals only transport the
  player into the memory map (post-review fix, §6) — they never start an
  episode directly.
- **Test bugs found by the instabox run were test bugs, not game bugs:**
  wrong `minAnxiety` expectation, invented `returnScene` field, over-broad
  thread-prefix filter. Tests were corrected to match shipped contracts;
  `state.js` behavior stood.
- **Save-on-title bug fixed:** attract-mode `loadMap` on the title screen
  passes `persist:false` so viewing the title never overwrites a real save
  with the attract state.
- **Single-rAF loop rule:** one `requestAnimationFrame` loop in `main.js`
  (`frameLoop`) drives update+draw. No extra loops anywhere (audio timers
  and typewriter intervals aside).
- **Post-review fixes (verified in instabox, suite green — §8):** (1)
  sprites completed — all 7 characters / 42 frames in `sprites.js`, engine
  `callSprite` now calls `drawSprite(ctx, name, dir, frame, x, y, scale)`
  directly (introspection adapter removed); (2) thread-5 gate enforced in
  the browser — `runAction` checks `canEnterThread` before any thread
  action and shows the sealed-volume Archivist line when gated;
  (3) pedestal transport — library pedestals fade-transport into the thread
  map for free exploration/observation, episodes start only at in-map
  triggers, so `minObserved` choices are reachable in play; (4) thread-5
  capitalized `who` values normalized in `ui.js` via lowercase `whoKey`.
  Settled: do not reintroduce adapter indirection or pedestal-started
  episodes.

## 7. Controls

| Input | Action |
|---|---|
| WASD / arrow keys | Walk (8-way, dominant axis sets facing) |
| E / Space / Enter (exploring) | Interact with faced entity (talk / examine / trigger) |
| Space / Enter / click dialogue / Continue (in dialogue) | Advance line (first press completes typewriter) |
| Touch dpad (▲▼◀▶) | Walk |
| Touch **A** button | Interact / advance (same as E) |
| HUD: Sound / Save / Title buttons | Mute toggle / persist now / back to title |

Hints shown in-game: "Examine everything — calm minds see fuller choices."

## 8. Known gaps / next steps (honest list)

### Verification status (last full run)

- **Instabox suite green:** `bun test` 34/34 (3215 expects, incl.
  `tests/overworld.test.js` BFS reachability + sprite contract);
  `bun run play` reaches endings A–G (7/7); `bun build src/main.js` OK
  (18 modules). Boxes used: `ecos-eclipse-test2` deleted after the run
  (explicit `rm --yes`); the first test box expired via its 2h
  `--delete-after` backstop. No boxes left running.
- **Browser (browse MCP):** title-over-library attract screen, intro
  dialogue, apartment render and HUD verified visually. Honest limit:
  scripted walking in that headless tab is throttled by rAF (measured
  ~1 frame / 600ms), so movement/collision/interact were instead verified
  by an engine harness stepping `update(dt)` directly (spawn → window
  path). A human-paced full playthrough in a real browser is still the
  one outstanding manual check.

### Remaining gaps

1. **Touch controls untested on a real device.** Dpad + A button wired
   (`bindTouchControls`) but only code-reviewed.
2. **No git repo yet.** `/home/luis/dev/game-unnammed` is not initialized
   (`git status` → not a repository). Recommend `git init` + first commit
   **when the user asks** — do not init unasked.
3. **Audio starts on first gesture** (pointerdown → `audio.init()`).
   Expected WebAudio behavior; no autoplay fix needed.
4. **Resume goes to current map spawn.** `state.mapId` persisted on every
   map load; Continue loads that map at its `start` spawn (fallback:
   derived from `seen:*`/`started:*` flags). Mid-dialogue progress is not
   saved — fine, saves are coarse by design.
5. **Follow-up polish suggestions:** more flavor NPC lines, eclipse
   transition polish (fade is a plain 340ms swap today), endings gallery
   completion states, map name labels in HUD (already via `setHud`).

_Resolved since the previous revision of this section (do not reopen):
sprites complete + engine call fixed (§4.7); thread-5 gate enforced in
browser; pedestals transport instead of starting episodes (§5.1/§5.2);
thread-5 `who` casing normalized (§4.4). See §6 post-review entry._

## 9. Instructions for the next agent

1. Read this file + `docs/GDD.md` first. Trust the contracts in §4 over
   memory; verify against code before changing them.
2. Keep the layer rules (§3) and standards: files ≤1000 lines (currently
   ≤650), no dead code, story as data, single rAF loop.
3. **Never run `bun test`, builds, or heavy suites locally** — instabox
   only (§2), `--delete-after 2h`, `--meta session=$OPENCODE_SESSION_ID`,
   always `rm --yes` afterwards.
4. Subagents: **free models only** for spawned workers; this orchestrator
   does judgment calls. Shell/subagent work in background where possible.
5. Story text PT-BR, code/UI/docs English (§6). Quote PT titles verbatim.
6. `bun run play` must print 7/7 endings after any rules/content change —
   run it in the instabox alongside tests.
