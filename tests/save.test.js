import { expect, test } from 'bun:test';
import { createGame } from '../src/state.js';
import { clearSave, loadGame, loadUnlockedEndings, saveGame, unlockEnding } from '../src/save.js';

function memoryStorage() {
  const values = new Map();
  return {
    setItem: (key, value) => values.set(key, value),
    getItem: key => values.get(key),
    removeItem: key => values.delete(key),
  };
}

test('resume preserves the exact tile, completed memory order and one-time rewards', () => {
  const store = memoryStorage();
  const state = {
    ...createGame(), mapId:'tower', position:{ x:9, y:6, dir:'left' },
    threadsDone:['thread4','thread2'], flags:{ 'echo:thread3':true },
  };
  expect(saveGame(state, store)).toBe(true);
  expect(loadGame(store)).toEqual(state);
  unlockEnding('B', store);
  unlockEnding('B', store);
  clearSave(store);
  expect(loadGame(store)).toBeNull();
  expect(loadUnlockedEndings(store)).toEqual(['B']);
});

test('legacy saves get safe defaults and malformed records cannot crash the journal', () => {
  const store = memoryStorage();
  saveGame({flags:{}}, store);
  expect(loadGame(store)).toEqual(createGame());
  for (const data of [{flags:null}, {flags:{},observed:{park:4}}, {flags:{},threadsDone:'thread1'}]) {
    saveGame(data,store);
    expect(loadGame(store)).toBeNull();
  }
  expect(saveGame(createGame(), null)).toBe(false);
});
