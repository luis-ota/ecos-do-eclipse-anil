// localStorage persistence for the run state and the endings gallery.
// Storage is injectable so tests can pass a fake; every access is guarded.

import { THREADS, ENDINGS } from './content/index.js';

const SAVE_KEY = 'ecos-do-eclipse-anil:save:v1';
const META_KEY = 'ecos-do-eclipse-anil:meta:v1';

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function saveGame(state, store = defaultStorage()) {
  if (!store) return false;
  try {
    store.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(store = defaultStorage()) {
  if (!store) return null;
  try {
    const raw = store.getItem(SAVE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!isRecord(state) || !isRecord(state.flags)) return null;
    state.anxiety = Number.isFinite(state.anxiety) ? Math.max(0, Math.min(100, state.anxiety)) : 50;
    state.observed ??= {};
    state.threadsDone ??= [];
    state.history ??= [];
    if (!Array.isArray(state.history) || !Array.isArray(state.threadsDone)) return null;
    if (!isRecord(state.observed) || !Object.values(state.observed).every(Array.isArray)) return null;
    state.threadsDone = [...new Set(state.threadsDone)].filter(id => THREADS.some(t => t.id === id));
    if (!Object.hasOwn(ENDINGS, state.finishedEnding)) state.finishedEnding = null;
    return state;
  } catch {
    return null;
  }
}

export function clearSave(store = defaultStorage()) {
  if (!store) return false;
  try {
    store.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadUnlockedEndings(store = defaultStorage()) {
  if (!store) return [];
  try {
    const raw = store.getItem(META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const endings = Array.isArray(parsed.endings) ? parsed.endings : [];
    return Object.keys(ENDINGS).filter(letter => endings.includes(letter));
  } catch {
    return [];
  }
}

export function unlockEnding(letter, store = defaultStorage()) {
  const endings = loadUnlockedEndings(store);
  if (!store || !Object.hasOwn(ENDINGS, letter)) return endings;
  if (!endings.includes(letter)) endings.push(letter);
  try {
    store.setItem(META_KEY, JSON.stringify({ endings }));
  } catch {
    // Gallery persistence is best-effort; the run itself is already saved.
  }
  return endings;
}
