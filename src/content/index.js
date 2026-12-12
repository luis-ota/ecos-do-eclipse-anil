// Assembles every content module into the scene graph the engine walks.
// Content modules are pure data; this file is the only place they meet.

import { INTRO_SCENES } from './intro.js';
import { LIBRARY_COMMENTS } from './library.js';
import { THREAD1 } from './thread1.js';
import { THREAD2 } from './thread2.js';
import { THREAD3 } from './thread3.js';
import { THREAD4 } from './thread4.js';
import { THREAD5 } from './thread5.js';
import { EPILOGUE_CARDS } from './epilogue.js';
import { ENDINGS } from './endings.js';

const THREAD_MODULES = [THREAD1, THREAD2, THREAD3, THREAD4, THREAD5];

export const THREADS = THREAD_MODULES.map((module) => module.thread);

export const SCENES = {
  ...INTRO_SCENES,
  ...Object.fromEntries(THREAD_MODULES.flatMap((module) => Object.entries(module.scenes))),
};

export { ENDINGS, EPILOGUE_CARDS, LIBRARY_COMMENTS };
