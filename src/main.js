import { GameAudio } from './audio.js';
import { Overworld, isWalkable } from './overworld/engine.js';
import { MAPS } from './overworld/maps.js';
import { GameUI } from './ui.js';
import { bindControls } from './controls.js';
import { bindSettings } from './settings.js';
import { ENDINGS, EPILOGUE_CARDS, LIBRARY_COMMENTS, SCENES, THREADS } from './content/index.js';
import {
  applyChoice, canEnterThread, createGame, enterScene, recordObservation, resolveEnding, resolveEcho,
} from './state.js';
import { clearSave, loadGame, loadUnlockedEndings, saveGame, unlockEnding } from './save.js';

const overworld = new Overworld(document.getElementById('scene'));
const audio = new GameAudio();
const ui = new GameUI({ audio });
const controls = bindControls(ui, audio, overworld);
const settings = bindSettings(audio);
const introductions = {
  apartment: ['seen:intro1', 'intro-1-apartment'],
  street: ['seen:intro3', 'intro-3-street'],
};
let state;
let frame;

window.__ecos = { overworld, get state() { return state; } };

function checkpoint() {
  state.position = { ...overworld.playerTile, dir: overworld.player.dir };
  return saveGame(state);
}

function refresh() {
  overworld.examined = new Set(overworld.map.entities.filter(entity =>
    state.observed[entity.obsScene]?.includes(entity.obsId) ||
    state.threadsDone.includes(entity.action)));
  ui.setHud(state, overworld.map.name);
  checkpoint();
}

// One owner for the play session. The next command is accepted only while
// exploring, never halfway through a choice, fade, or encounter.
let acceptCommand;
function command(action) {
  if (!acceptCommand) return;
  ui.panel.close();
  controls.reset();
  ui.showHint(null);
  acceptCommand(action);
  acceptCommand = null;
}

document.getElementById('btn-menu').onclick = () => command('title');
document.getElementById('return-library').onclick = () => command('library');
document.getElementById('face-echo').onclick = () => command('echo');
document.getElementById('btn-save').onclick = event => {
  event.currentTarget.blur();
  if (acceptCommand) ui.toast(checkpoint() ? 'Progress saved.' : 'Storage unavailable. Unable to save.');
};

let lastFrameMs = 0;
let nextFrameMs = 0;
function draw(now) {
  frame = requestAnimationFrame(draw);
  if (document.hidden || ui.panel.open || ui.inEncounter || ui.cinematic || ui.fading) return;
  if (now + .5 < nextFrameMs) return;
  const interval = 1000 / (acceptCommand ? settings.frameLimit : 24);
  // Preserve fractional frame time across refresh rates without a catch-up burst.
  nextFrameMs = Math.max(nextFrameMs + interval, now + interval * .5);
  const elapsed = now - lastFrameMs;
  lastFrameMs = now;
  if (acceptCommand) {
    const entity = controls.update(Math.min(.08, elapsed / 1000));
    if (entity) command(entity);
  }
  overworld.draw(now / 1000);
}

async function arrive(id, spawn = 'start', fade = true) {
  const map = MAPS[id];
  await ui.swap(map, () => {
    state.mapId = id;
    overworld.setMap(map, spawn);
    audio.setMood(map.locale);
    refresh();
    overworld.draw(performance.now() / 1000);
  }, fade && !settings.reducedMotion);
  const intro = introductions[id];
  if (intro && !state.flags[intro[0]]) {
    await ui.playLines(SCENES[intro[1]].lines);
    state.flags[intro[0]] = true;
    checkpoint();
  }
}

function resumeLocation() {
  const { flags, mapId, position, threadsDone } = state;
  const thread = THREADS.find(t => t.locale === mapId);
  if (thread && threadsDone.includes(thread.id)) return ['library', 'fromThread'];
  if (!Object.hasOwn(MAPS, mapId)) {
    const active = THREADS.find(t => flags[`started:${t.id}`] && !threadsDone.includes(t.id));
    if (flags['seen:library']) return [active?.locale ?? 'library', 'start'];
    return [flags['seen:intro2'] ? 'street' : 'apartment', 'start'];
  }
  const valid = Number.isInteger(position?.x) && Number.isInteger(position?.y)
    && isWalkable(MAPS[mapId], position.x, position.y);
  return [mapId, valid ? position : 'start'];
}

function archivistLines() {
  const related = LIBRARY_COMMENTS.filter(c =>
    state.flags[c.whenFlag] || state.threadsDone.includes(c.whenThreadDone));
  const lines = related.length ? related : LIBRARY_COMMENTS.filter(c => !c.whenFlag && !c.whenThreadDone);
  return lines.slice(-2);
}

async function visitThread(thread) {
  if (state.threadsDone.includes(thread.id)) return ui.toast('This memory has already been rewoven.');
  if (!canEnterThread(state, thread)) return ui.toast('Reweave the other four memories first.');
  if (state.mapId === 'library') return arrive(thread.locale);

  const scene = SCENES[thread.entryScene];
  const choice = await ui.playEpisode(scene, state);
  if (!choice) return;
  const returning = SCENES[choice.goto];
  // Persist choice effects and completion together. A reload here resumes at
  // the library (or ending), never at a trigger that can apply the choice twice.
  applyChoice(state, scene, choice);
  enterScene(state, returning);
  refresh();
  if (choice.effects?.anxiety >= 15) audio.sting();
  else audio.choice();
  await ui.playLines(choice.response, null, choice.effects?.anxiety >= 15 ? 'distressed' : 'determined');
  if (returning.goto === '@hub') await arrive('library', 'fromThread');
  await ui.playLines(returning.lines);
}

async function interact(entity) {
  const { action, obsScene, obsId } = entity;
  if (obsId) {
    const observation = SCENES[obsScene].observations.find(o => o.id === obsId);
    if (recordObservation(state, obsScene, observation)) {
      audio.observation();
      refresh();
    }
    return ui.playLines([{ who: 'narration', text: observation.text }]);
  }
  switch (action) {
    case 'intro-window':
      audio.eclipseSting();
      await ui.eclipse(SCENES['intro-2-eclipse'].lines);
      state.flags['seen:intro2'] = true;
      return arrive('street');
    case 'library-door':
      await ui.playLines(SCENES['library-arrival'].lines);
      state.flags['seen:library'] = true;
      return arrive('library');
    case 'archivist-talk':
      return ui.playLines(archivistLines());
    default: {
      const thread = THREADS.find(t => t.id === action);
      if (thread) return visitThread(thread);
      const who = entity.kind === 'npc' ? entity.label : 'narration';
      return ui.playLines((entity.lines ?? [entity.label]).map(text => ({ who, text })));
    }
  }
}

async function encounter() {
  const thread = THREADS.find(t => t.locale === state.mapId);
  if (!thread || state.flags[`echo:${thread.id}`]) return;
  ui.inEncounter = true;
  try {
    const { playEcho } = await import('./echo.js');
    const observations = state.observed[thread.entryScene]?.length ?? 0;
    const result = await playEcho({ thread, audio, observations });
    const delta = resolveEcho(state, thread.id, result);
    if (result !== 'leave') {
      refresh();
      ui.toast(`Anxiety ${delta > 0 ? '+' : ''}${delta}`);
    }
  } finally {
    ui.inEncounter = false;
    controls.reset();
  }
}

async function play() {
  if (state.finishedEnding || state.threadsDone.length >= THREADS.length) return ending();
  ui.showScreen('playing');
  const [map, spawn] = resumeLocation();
  frame = requestAnimationFrame(draw);
  try {
    await arrive(map, spawn);
    while (state.threadsDone.length < THREADS.length) {
      controls.reset();
      const action = await new Promise(resolve => { acceptCommand = resolve; });
      if (action === 'title') {
        checkpoint();
        return 'title';
      }
      if (action === 'library') await arrive('library', 'fromThread');
      else if (action === 'echo') await encounter();
      else await interact(action);
    }
  } finally {
    cancelAnimationFrame(frame);
  }
  return ending();
}

async function ending() {
  const endingKey = resolveEnding(state);
  audio.setMood(endingKey);
  state.finishedEnding = endingKey;
  unlockEnding(endingKey);
  saveGame(state);
  const cards = EPILOGUE_CARDS.filter(card =>
    (!card.flag || state.flags[card.flag]) &&
    (!card.threadDone || state.threadsDone.includes(card.threadDone)));
  const next = await ui.showEnding({ endingKey, ending: ENDINGS[endingKey], cards, state });
  clearSave();
  return next;
}

async function run() {
  let next = 'title';
  while (true) {
    if (next === 'title') {
      audio.setMood('title');
      next = await ui.showTitle({
        hasSave: Boolean(loadGame()), unlockedEndings: loadUnlockedEndings(), endings: ENDINGS,
      });
    }
    if (next !== 'continue') ui.log.length = 0;
    state = next === 'continue' ? loadGame() ?? createGame() : createGame();
    next = await play();
  }
}

run();
