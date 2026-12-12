// Headless playthrough: drives the real rules through seven choice scripts,
// one per ending, and prints the resulting run. Run with: bun run play

import { SCENES, THREADS, ENDINGS } from '../src/content/index.js';
import {
  applyChoice,
  canEnterThread,
  createGame,
  endingFacts,
  enterScene,
  recordObservation,
  resolveEnding,
  visibleChoices,
} from '../src/state.js';

const SCENARIO_CHOICES = {
  sceneByThread: { thread1: 't1-park', thread2: 't2-office', thread3: 't3-site', thread4: 't4-home', thread5: 't5-final' },
};

function observeAll(state, scene) {
  for (const observation of scene.observations ?? []) {
    recordObservation(state, scene.id, observation);
  }
}

function playChoice(state, sceneId, choiceId) {
  const scene = SCENES[sceneId];
  if (!scene) throw new Error(`missing scene ${sceneId}`);
  enterScene(state, scene);
  observeAll(state, scene);
  const available = visibleChoices(state, scene).map((choice) => choice.id);
  if (!available.includes(choiceId)) {
    throw new Error(`${choiceId} not available in ${sceneId}; visible: ${available.join(', ') || 'none'}`);
  }
  const choice = scene.choices.find((candidate) => candidate.id === choiceId);
  applyChoice(state, scene, choice);
  const returnScene = SCENES[choice.goto];
  if (returnScene) enterScene(state, returnScene);
  return choice;
}

function playthrough(label, picks) {
  const state = createGame();
  for (const [threadId, choiceId] of Object.entries(picks)) {
    const thread = THREADS.find((candidate) => candidate.id === threadId);
    if (!canEnterThread(state, thread)) throw new Error(`${label}: ${threadId} is sealed`);
    const sceneId = SCENARIO_CHOICES.sceneByThread[threadId];
    playChoice(state, sceneId, choiceId);
  }
  const ending = resolveEnding(state);
  const facts = endingFacts(state);
  console.log(
    `${label} -> Ending ${ending} (${ENDINGS[ending].title}) | anxiety ${state.anxiety} | courage ${facts.courage} | towerPrevented ${facts.towerPrevented}`,
  );
  return ending;
}

const outcomes = [
  playthrough('Golden path        ', { thread1: 'intervene', thread2: 'firm', thread3: 'united', thread4: 'strategic', thread5: 'purpose' }),
  playthrough('Ethical acceptance ', { thread1: 'intervene', thread2: 'firm', thread3: 'alliance', thread4: 'strategic', thread5: 'acceptance' }),
  playthrough('Pyrrhic leak       ', { thread1: 'silent', thread2: 'silent', thread3: 'united', thread4: 'leak', thread5: 'purpose' }),
  playthrough('Despair            ', { thread1: 'silent', thread2: 'silent', thread3: 'ignore', thread4: 'strategic', thread5: 'purpose' }),
  playthrough('Lost in the library', { thread1: 'silent', thread2: 'silent', thread3: 'ignore', thread4: 'strategic', thread5: 'break-cycle' }),
  playthrough('Confrontation      ', { thread1: 'intervene', thread2: 'firm', thread3: 'alliance', thread4: 'strategic', thread5: 'confront' }),
  playthrough('Unforeseen cascade ', { thread1: 'silent', thread2: 'silent', thread3: 'ignore', thread4: 'sabotage', thread5: 'purpose' }),
];

const reached = new Set(outcomes);
console.log(`\nEndings reached: ${[...reached].sort().join(', ')} (${reached.size}/7)`);
if (reached.size !== 7) {
  console.error('FAIL: not all seven endings are reachable headlessly.');
  process.exit(1);
}
console.log('All seven endings reachable. The full story compiles and plays.');
