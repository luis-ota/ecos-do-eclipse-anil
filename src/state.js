// Pure game rules: state shape, effects, choice visibility, ending resolution.
// No DOM, no rendering, no storage — everything here is unit-testable.

export function createGame() {
  return {
    flags: {},
    anxiety: 50,
    observed: {},
    threadsDone: [],
    history: [],
    finishedEnding: null,
  };
}

function clampAnxiety(value) {
  return Math.max(0, Math.min(100, value));
}

function addAnxiety(state, delta) {
  if (typeof delta === 'number' && Number.isFinite(delta)) {
    state.anxiety = clampAnxiety(state.anxiety + delta);
  }
}

export function applyChoice(state, scene, choice) {
  const effects = choice.effects ?? {};
  for (const [flag, value] of Object.entries(effects.set ?? {})) {
    state.flags[flag] = value;
  }
  addAnxiety(state, effects.anxiety);
  state.history.push({ sceneId: scene.id, choiceId: choice.id });
  return state;
}

export function recordObservation(state, sceneId, observation) {
  const seen = state.observed[sceneId] ?? [];
  if (seen.includes(observation.id)) return false;
  state.observed[sceneId] = [...seen, observation.id];
  addAnxiety(state, observation.anxiety);
  return true;
}

// Only a victory closes an echo. Leaving never costs anxiety.
export function resolveEcho(state, threadId, result) {
  const key = `echo:${threadId}`;
  if (state.flags[key] || result === 'leave') return 0;
  const before = state.anxiety;
  if (result === 'win') {
    state.flags[key] = true;
    addAnxiety(state, -10);
  } else if (result === 'loss') addAnxiety(state, 5);
  return state.anxiety - before;
}

export function enterScene(state, scene) {
  if (scene?.completesThread && !state.threadsDone.includes(scene.completesThread)) {
    state.threadsDone.push(scene.completesThread);
  }
  return state;
}

function meetsRequires(state, scene, requires) {
  if (!requires) return true;
  const flags = state.flags;
  if (requires.flag && !flags[requires.flag]) return false;
  if (requires.notFlag && flags[requires.notFlag]) return false;
  if (requires.threadDone && !state.threadsDone.includes(requires.threadDone)) return false;
  if (requires.minObserved) {
    const count = state.observed[scene.id]?.length ?? 0;
    if (count < requires.minObserved) return false;
  }
  if (typeof requires.maxAnxiety === 'number' && state.anxiety > requires.maxAnxiety) return false;
  if (typeof requires.minAnxiety === 'number' && state.anxiety < requires.minAnxiety) return false;
  return true;
}

export function visibleChoices(state, scene) {
  return (scene.choices ?? []).filter((choice) => meetsRequires(state, scene, choice.requires));
}

export function canEnterThread(state, thread) {
  if (state.threadsDone.includes(thread.id)) return false;
  const required = thread.requiredThreads ?? [];
  return required.every((id) => state.threadsDone.includes(id));
}

export function endingFacts(state) {
  const f = state.flags;
  const alliedMarcus = Boolean(f.marcusAlliance || f.marcusUnited);
  const courage =
    (f.intervenedLia ? 1 : 0) + (f.firmHenderson ? 1 : 0) + (alliedMarcus ? 1 : 0);
  const preventedRadically = Boolean(f.leakedDocs || f.falseAlarm || f.sabotage);
  const preventedEthically = Boolean(
    f.strategicWarning && (alliedMarcus || (f.firmHenderson && f.intervenedLia)),
  );
  return {
    courage,
    alliedMarcus,
    helpedMarcus: alliedMarcus || Boolean(f.marcusAnonymous),
    ignored: Boolean(f.ignoredMarcus),
    preventedRadically,
    preventedEthically,
    towerPrevented: preventedRadically || preventedEthically,
  };
}

// Priority ladder settled in the design doc; every ending A-G is reachable.
export function resolveEnding(state) {
  const f = state.flags;
  const facts = endingFacts(state);
  if (f.confrontArchivist) return 'F';
  if (facts.preventedRadically && facts.ignored) return 'G';
  if (facts.preventedRadically) return 'C';
  if (facts.preventedEthically && f.purposeAction) return 'A';
  if (facts.preventedEthically) return 'B';
  if (f.purposeAction && facts.courage >= 2) return 'B';
  if (f.acceptance && state.anxiety < 70) return 'B';
  if (f.breakCycle) return 'E';
  return 'D';
}
