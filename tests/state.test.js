import { describe, test, expect } from 'bun:test';
import {
  createGame,
  applyChoice,
  recordObservation,
  enterScene,
  visibleChoices,
  canEnterThread,
  endingFacts,
  resolveEnding,
  resolveEcho,
} from '../src/state.js';

function baseState(overrides = {}) {
  return { ...createGame(), ...overrides };
}

test('echo rewards cannot be farmed or move anxiety outside its range', () => {
  const state = baseState({ anxiety: 7 });
  expect(resolveEcho(state, 'thread1', 'leave')).toBe(0);
  expect(resolveEcho(state, 'thread1', 'win')).toBe(-7);
  expect(state.anxiety).toBe(0);
  state.anxiety = 99;
  expect(resolveEcho(state, 'thread1', 'win')).toBe(0);
  expect(resolveEcho(state, 'thread2', 'loss')).toBe(1);
  expect(resolveEcho(state, 'thread2', 'win')).toBe(-10);
});

describe('createGame / applyChoice', () => {
  test('createGame returns the initial state shape', () => {
    expect(createGame()).toEqual({
      flags: {}, anxiety: 50, observed: {}, threadsDone: [], history: [], finishedEnding: null,
    });
  });

  test('applyChoice sets flags, applies anxiety delta, clamps, and records history', () => {
    const state = baseState();
    const scene = { id: 'intro' };
    applyChoice(state, scene, { id: 'c1', effects: { set: { intervenedLia: true }, anxiety: -10 } });
    expect(state.flags.intervenedLia).toBe(true);
    expect(state.anxiety).toBe(40);
    expect(state.history).toEqual([{ sceneId: 'intro', choiceId: 'c1' }]);

    const high = baseState({ anxiety: 95 });
    applyChoice(high, scene, { id: 'up', effects: { anxiety: 20 } });
    expect(high.anxiety).toBe(100);
    const low = baseState({ anxiety: 5 });
    applyChoice(low, scene, { id: 'down', effects: { anxiety: -20 } });
    expect(low.anxiety).toBe(0);
  });
});

describe('recordObservation', () => {
  test('records first time, applies delta once, and is idempotent on repeat', () => {
    const state = baseState({ anxiety: 48 });
    expect(recordObservation(state, 'cafe', { id: 'clock', anxiety: 4 })).toBe(true);
    expect(state.observed.cafe).toEqual(['clock']);
    expect(state.anxiety).toBe(52);

    expect(recordObservation(state, 'cafe', { id: 'clock', anxiety: 4 })).toBe(false);
    expect(state.observed.cafe).toEqual(['clock']);
    expect(state.anxiety).toBe(52);
  });

  test('clamps observation anxiety delta', () => {
    const state = baseState({ anxiety: 98 });
    recordObservation(state, 's', { id: 'o', anxiety: 10 });
    expect(state.anxiety).toBe(100);
  });
});

describe('enterScene', () => {
  test('adds a completed thread only once', () => {
    const state = baseState();
    enterScene(state, { id: 'end1', completesThread: 'thread1' });
    enterScene(state, { id: 'end1', completesThread: 'thread1' });
    enterScene(state, { id: 'mid' });
    expect(state.threadsDone).toEqual(['thread1']);
  });
});

describe('visibleChoices', () => {
  const scene = {
    id: 'hub',
    choices: [
      { id: 'always', label: 'Always' },
      { id: 'flag', label: 'Flag', requires: { flag: 'hasKey' } },
      { id: 'notFlag', label: 'Not flag', requires: { notFlag: 'blocked' } },
      { id: 'thread', label: 'Thread', requires: { threadDone: 'thread1' } },
      { id: 'observed', label: 'Observed', requires: { minObserved: 2 } },
      { id: 'calm', label: 'Calm only', requires: { maxAnxiety: 70 } },
      { id: 'tense', label: 'Tense only', requires: { minAnxiety: 60 } },
    ],
  };

  test('filters by each requires kind', () => {
    const open = baseState({
      flags: { hasKey: true, blocked: false },
      threadsDone: ['thread1'],
      observed: { hub: ['a', 'b'] },
      anxiety: 65,
    });
    expect(visibleChoices(open, scene).map((c) => c.id)).toEqual([
      'always', 'flag', 'notFlag', 'thread', 'observed', 'calm', 'tense',
    ]);

    const blocked = baseState({ flags: { blocked: true }, threadsDone: [], observed: { hub: ['a'] }, anxiety: 80 });
    // 'tense' (minAnxiety 60) is correctly visible at anxiety 80; everything else is gated off.
    expect(visibleChoices(blocked, scene).map((c) => c.id)).toEqual(['always', 'tense']);
  });

  test('maxAnxiety hides strategic choice at anxiety 80 and shows at boundary', () => {
    const strategicScene = {
      id: 'warn',
      choices: [
        { id: 'strategic', label: 'Strategic', requires: { maxAnxiety: 70 } },
        { id: 'fallback', label: 'Fallback' },
      ],
    };
    expect(visibleChoices(baseState({ anxiety: 80 }), strategicScene).map((c) => c.id)).toEqual(['fallback']);
    expect(visibleChoices(baseState({ anxiety: 70 }), strategicScene).map((c) => c.id)).toEqual(['strategic', 'fallback']);
  });
});

describe('canEnterThread', () => {
  test('enforces requiredThreads and blocks completed threads', () => {
    const thread = { id: 'thread5', requiredThreads: ['thread1', 'thread2', 'thread3', 'thread4'] };
    expect(canEnterThread(baseState({ threadsDone: ['thread1', 'thread2', 'thread4'] }), thread)).toBe(false);
    expect(canEnterThread(baseState({ threadsDone: ['thread1', 'thread2', 'thread3', 'thread4'] }), thread)).toBe(true);
    expect(canEnterThread(baseState({ threadsDone: ['thread1'] }), { id: 'thread1' })).toBe(false);
    expect(canEnterThread(baseState(), { id: 'thread1' })).toBe(true);
  });
});

describe('endingFacts', () => {
  test('derives courage, alliance, help, and prevention flags', () => {
    expect(endingFacts(baseState({
      flags: { intervenedLia: true, firmHenderson: true, marcusAlliance: true, strategicWarning: true },
    }))).toEqual({
      courage: 3, alliedMarcus: true, helpedMarcus: true, ignored: false,
      preventedRadically: false, preventedEthically: true, towerPrevented: true,
    });

    const united = baseState({ flags: { marcusUnited: true } });
    expect(endingFacts(united).alliedMarcus).toBe(true);
    expect(endingFacts(united).helpedMarcus).toBe(true);
    expect(endingFacts(united).courage).toBe(1);

    const anonymous = baseState({ flags: { marcusAnonymous: true, ignoredMarcus: true } });
    expect(endingFacts(anonymous).alliedMarcus).toBe(false);
    expect(endingFacts(anonymous).helpedMarcus).toBe(true);
    expect(endingFacts(anonymous).ignored).toBe(true);
  });

  test('marks radical prevention from any radical flag', () => {
    expect(endingFacts(baseState({ flags: { leakedDocs: true } })).preventedRadically).toBe(true);
    expect(endingFacts(baseState({ flags: { falseAlarm: true } })).preventedRadically).toBe(true);
    expect(endingFacts(baseState({ flags: { sabotage: true } })).preventedRadically).toBe(true);
  });
});

describe('resolveEnding', () => {
  test('resolves every ending A-G from minimal flag setups', () => {
    expect(resolveEnding(baseState({ flags: { strategicWarning: true, marcusAlliance: true, purposeAction: true } }))).toBe('A');
    expect(resolveEnding(baseState({ flags: { strategicWarning: true, marcusUnited: true } }))).toBe('B');
    expect(resolveEnding(baseState({ flags: { falseAlarm: true } }))).toBe('C');
    expect(resolveEnding(baseState())).toBe('D');
    expect(resolveEnding(baseState({ flags: { breakCycle: true } }))).toBe('E');
    expect(resolveEnding(baseState({ flags: { confrontArchivist: true } }))).toBe('F');
    expect(resolveEnding(baseState({ flags: { leakedDocs: true, ignoredMarcus: true } }))).toBe('G');
  });

  test('respects priority and alternate B paths', () => {
    expect(resolveEnding(baseState({ flags: { confrontArchivist: true, leakedDocs: true, ignoredMarcus: true } }))).toBe('F');
    expect(resolveEnding(baseState({ flags: { purposeAction: true, intervenedLia: true, firmHenderson: true }, anxiety: 80 }))).toBe('B');
    expect(resolveEnding(baseState({ flags: { acceptance: true }, anxiety: 60 }))).toBe('B');
    expect(resolveEnding(baseState({ flags: { acceptance: true }, anxiety: 70 }))).toBe('D');
  });
});
