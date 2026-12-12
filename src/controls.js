import { Navigator } from './overworld/navigation.js';
import { TILE_SIZE } from './overworld/engine.js';

const directions = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};
const keys = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
};

// Both control schemes share one queue. Last pressed direction wins, including
// taps shorter than a frame. A modal or a focus change cancels held buttons.
export function bindControls(ui, audio, world) {
  const held = new Map();
  const auto = new Navigator();
  let tap, interact, running;
  function cancelRoute() {
    auto.clear();
    world.destination = null;
  }
  function reset() {
    cancelRoute();
    held.clear();
    tap = null;
    running = interact = false;
  }
  function press(key, dir) {
    cancelRoute();
    tap = directions[dir];
    held.set(key, tap);
  }
  function advance() {
    cancelRoute();
    if (!ui.dialogue.hidden) ui.handleAdvance();
    else interact = true;
  }
  world.canvas.addEventListener('click', event => {
    if (ui.fading || ui.inEncounter) return;
    if (!ui.dialogue.hidden) return ui.handleAdvance();
    const tile = world.pick(event.clientX, event.clientY);
    if (!tile) return;
    reset();
    world.destination = tile;
    auto.go(tile);
  });
  window.addEventListener('pointerdown', () => audio.init(), { once: true });
  window.addEventListener('keydown', () => audio.init(), { once: true });
  window.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || ui.fading) return;
    const { code } = event;
    const dir = keys[code];
    if (ui.screen !== 'playing' || document.querySelector('#choices button')) {
      if (ui.screen === 'ending') return;
      const selector = ui.screen === 'title' ? '.main-menu button:not([hidden])' : '#choices button';
      const buttons = [...document.querySelectorAll(selector)];
      const index = buttons.indexOf(document.activeElement);
      if (dir === 'up' || dir === 'down') {
        event.preventDefault();
        const next = index < 0 ? 0 : (index + directions[dir].y + buttons.length) % buttons.length;
        buttons[next].focus();
        audio.uiClick();
      } else if (code === 'KeyE' && !event.repeat) buttons[index]?.click();
      return;
    }
    if (event.repeat) return;
    if (code === 'Escape') ui.openPanel('options', 'Settings');
    if (code === 'KeyJ') ui.openPanel('journal', 'Journal');
    if (code === 'KeyL') ui.openLog();
    if (dir && ui.dialogue.hidden) press(code, dir);
    running = event.shiftKey;
    if (code === 'KeyE' || (['Space','Enter'].includes(code) && !event.target.closest('button'))) {
      event.preventDefault();
      advance();
    }
  });
  window.addEventListener('keyup', event => {
    held.delete(event.code);
    running = event.shiftKey;
  });
  window.addEventListener('blur', reset);
  ui.panel.addEventListener('close', () => {
    reset();
    if (ui.screen === 'playing') document.activeElement.blur();
  });
  for (const button of document.querySelectorAll('[data-dir]')) {
    button.onpointerdown = event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(button, button.dataset.dir);
    };
    button.onlostpointercapture = () => held.delete(button);
  }
  document.getElementById('btn-interact').onclick = advance;
  return {
    reset,
    update(dt) {
      const start = world.player.walkPhase;
      const action = move(dt);
      const steps = Math.floor(world.player.walkPhase / TILE_SIZE);
      if (steps !== Math.floor(start / TILE_SIZE)) {
        audio.footstep(world.map.locale, steps);
      }
      return action;
    },
  };

  function move(dt) {
      if (world.destination) {
        ui.showHint(null);
        const action = auto.update(world, dt);
        if (!auto.route && !auto.pending) world.destination = null;
        return action;
      }
      const direction = [...held.values()].at(-1) ?? tap;
      if (!world.step) tap = null;
      world.update(dt, interact ? {} : { ...direction, run:running });
      const target = world.step ? null : world.frontInteractable();
      ui.showHint(target);
      if (world.step || !interact) return null;
      interact = false;
      return target;
  }
}
