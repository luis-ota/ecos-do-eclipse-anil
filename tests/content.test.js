import { describe, test, expect } from 'bun:test';
import { SCENES, THREADS, ENDINGS, EPILOGUE_CARDS } from '../src/content/index.js';
import { LIBRARY_COMMENTS } from '../src/content/library.js';

const SCENE_KEYS = new Set(Object.keys(SCENES));
const VALID_GOTO = (goto) => goto === '@hub' || goto === '@epilogue' || SCENE_KEYS.has(goto);

const KNOWN_STORY_FLAGS = new Set([
  'intervenedLia',
  'firmHenderson',
  'marcusAlliance',
  'marcusUnited',
  'marcusAnonymous',
  'ignoredMarcus',
  'leakedDocs',
  'falseAlarm',
  'sabotage',
  'strategicWarning',
  'purposeAction',
  'acceptance',
  'breakCycle',
  'confrontArchivist',
]);

function allChoices() {
  return Object.values(SCENES).flatMap((scene) => scene.choices ?? []);
}

function choicesForThread(threadId) {
  const thread = THREADS.find((candidate) => candidate.id === threadId);
  return SCENES[thread.entryScene]?.choices ?? [];
}

describe('content graph integrity', () => {
  test('every scene.goto and choice.goto resolves to a scene or hub/epilogue', () => {
    for (const [key, scene] of Object.entries(SCENES)) {
      if (scene.goto !== undefined) {
        expect(VALID_GOTO(scene.goto)).toBe(true);
      }
      for (const choice of scene.choices ?? []) {
        expect(typeof choice.goto).toBe('string');
        expect(VALID_GOTO(choice.goto)).toBe(true);
      }
      expect(key).toBeTruthy();
    }
  });

  test('thread entry scenes exist and return scenes complete their thread', () => {
    for (const thread of THREADS) {
      expect(SCENES[thread.entryScene]).toBeDefined();
      expect(SCENES[thread.entryScene].id).toBe(thread.entryScene);
      const returnScene = Object.values(SCENES).find((scene) => scene.completesThread === thread.id);
      expect(returnScene).toBeDefined();
      expect(returnScene.completesThread).toBe(thread.id);
    }
  });

  test('thread5 requires the first four threads', () => {
    const thread5 = THREADS.find((thread) => thread.id === 'thread5');
    expect(thread5).toBeDefined();
    expect(thread5.requiredThreads).toEqual(['thread1', 'thread2', 'thread3', 'thread4']);
  });
});

describe('endings and epilogue', () => {
  test('endings A-G each have non-empty title, text, and vo', () => {
    for (const key of ['A', 'B', 'C', 'D', 'E', 'F', 'G']) {
      const ending = ENDINGS[key];
      expect(ending).toBeDefined();
      expect(typeof ending.title).toBe('string');
      expect(ending.title.length > 0).toBe(true);
      expect(typeof ending.text).toBe('string');
      expect(ending.text.length > 0).toBe(true);
      expect(typeof ending.vo).toBe('string');
      expect(ending.vo.length > 0).toBe(true);
    }
  });

  test('epilogue cards are plentiful and have required fields', () => {
    expect(EPILOGUE_CARDS.length >= 12).toBe(true);
    for (const card of EPILOGUE_CARDS) {
      expect(typeof card.id).toBe('string');
      expect(card.id.length > 0).toBe(true);
      expect(typeof card.title).toBe('string');
      expect(card.title.length > 0).toBe(true);
      expect(typeof card.text).toBe('string');
      expect(card.text.length > 0).toBe(true);
    }
  });

  test('library has at least 12 comments', () => {
    expect(LIBRARY_COMMENTS.length >= 12).toBe(true);
  });
});

describe('scene and choice shape', () => {
  test('every scene has at least 2 lines and every choice has id/label/effects', () => {
    const scenes = Object.values(SCENES);
    expect(scenes.length > 0).toBe(true);
    for (const scene of scenes) {
      expect(Array.isArray(scene.lines)).toBe(true);
      expect(scene.lines.length >= 2).toBe(true);
      for (const choice of scene.choices ?? []) {
        expect(typeof choice.id).toBe('string');
        expect(choice.id.length > 0).toBe(true);
        expect(typeof choice.label).toBe('string');
        expect(choice.label.length > 0).toBe(true);
        expect(choice.effects && typeof choice.effects).toBe('object');
      }
    }
  });

  test('threads 1-4 each contain a choice that sets a known story flag', () => {
    for (const n of [1, 2, 3, 4]) {
      const threadId = `thread${n}`;
      const thread = THREADS.find((entry) => entry.id === threadId);
      expect(thread).toBeDefined();

      const choices = choicesForThread(threadId);
      const hasKnownFlag = choices.some((choice) =>
        Object.keys(choice.effects?.set ?? {}).some((flag) => KNOWN_STORY_FLAGS.has(flag)),
      );
      expect(hasKnownFlag).toBe(true);
    }
  });
});
