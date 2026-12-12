// All paths use the stage's native pixel grid. CSS poses meet these two beats.
const STRIKE = 180;
const ANSWER = 420;
const DURATION = 600;
const GOLD = '#ffda91';
const LIGHT = '#fff9dc';
const DARK = '#251947';
const TAU = Math.PI * 2;

function arc({ dot }, x, y, rx, ry, color, start = 0, end = TAU) {
  const count = Math.ceil(Math.max(rx, ry) * (end - start));
  for (let i = 0; i <= count; i++) {
    const angle = start + (end - start) * i / count;
    dot(x + Math.cos(angle) * rx, y + Math.sin(angle) * ry, color);
  }
}

function burst(fx, x, y, progress, color, strong) {
  const count = strong ? 18 : 10;
  const reach = (strong ? 40 : 24) * Math.sqrt(progress);
  for (let i = 0; i < count; i++) {
    const a = TAU * i / count;
    const dx = Math.cos(a) * reach * (i % 2 ? .65 : 1);
    const dy = Math.sin(a) * reach * .74;
    const tail = .25 + .75 * progress;
    fx.line(x + dx * tail, y + dy * tail, x + dx, y + dy, i % 3 ? color : LIGHT);
    if (strong && i % 3 === 0 && progress < .75) fx.star(x + dx, y + dy, color);
  }
}

function voice(fx, progress, remember) {
  const x = 71 + 100 * progress;
  const y = 56 - 20 * progress;
  if (!remember) {
    for (let i = 0; i < 3; i++) {
      const radius = 6 + progress * 12 - i * 2;
      arc(fx, x - radius - i * 6, y, radius, radius, i ? GOLD : LIGHT, -1.1, 1.1);
    }
    return;
  }
  // Two threads of light braid together into a single star.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= x - 71; i++) {
      const offset = Math.sin(i * Math.PI / 25) * (1 - i / 100) * 13;
      fx.dot(71 + i, 56 - i / 5 + side * offset, side > 0 ? GOLD : '#c6aaff', 2, 2);
    }
  }
  fx.line(x - 9, y, x + 9, y, GOLD);
  fx.line(x, y - 13, x, y + 13, GOLD);
  fx.oval(x, y, 4, 4, LIGHT);
}

function ward(fx, time) {
  const opening = Math.min(1, time / 120, (DURATION - time) / 100);
  const color = time >= ANSWER ? LIGHT : GOLD;
  for (const side of [-1, 1]) {
    const edge = 55 + side * 25 * opening;
    fx.line(55, 24, edge, 39, color);
    fx.line(edge, 39, edge, 70, color);
    fx.line(edge, 70, 55, 85, color);
    fx.line(edge - side * 3, 44, edge - side * 3, 65, GOLD);
    fx.star(edge, 39, color);
  }
  fx.star(55, 24, LIGHT);
}

// Each answer travels from the shade's core to Malady or the rim of Shelter.
const answers = {
  park(fx, x, y, p, color) {
    for (let i = 0; i < 171 - x; i++) {
      const height = y + 7 * Math.sin(i / 7) - (y - 36) * i / (171 - x);
      fx.dot(x + i, height, DARK, 3, 4);
      fx.dot(x + i, height, color, 2, 1);
      if (i % 11 === 0) {
        const side = i % 2 ? -1 : 1;
        fx.line(x + i, height, x + i - 5, height + side * 8, color);
        fx.oval(x + i - 3, height + side * 5, 2, 1, color);
      }
    }
    fx.star(x, y, GOLD);
  },
  office(fx, x, y, p, color) {
    arc(fx, x, y, 13, 13, color);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      fx.dot(x + Math.cos(a) * 10, y + Math.sin(a) * 10, GOLD, 2, 2);
    }
    fx.line(x, y, x + Math.sin(p * TAU) * 17, y - Math.cos(p * TAU) * 17, LIGHT, 2);
    fx.line(x, y, x - 6, y - 4, color);
  },
  tower(fx, x, y, p, color) {
    for (let i = 0; i < 4; i++) {
      const r = 8 + p * 24 - i * 2;
      arc(fx, x + r + i * 8, y, r, r, i === 0 ? LIGHT : color, 2, 4.3);
    }
    fx.line(x, y, x + 42, y, color);
  },
  home(fx, x, y, p, color) {
    for (let i = 0; i < 6; i++) {
      const cx = x + i * 9;
      const cy = y + Math.sin(p * TAU + i * 2) * 13;
      const wing = 3 + Math.round(2 * Math.sin(i + p * TAU * 2));
      for (const side of [-1, 1]) {
        fx.line(cx, cy, cx + side * wing, cy - 5, color, 2);
        fx.oval(cx + side * 2, cy + 2, 1, 2, color);
      }
      fx.star(cx, cy, GOLD);
    }
  },
  void(fx, x, y, p, color) {
    for (let i = 3; i >= 0; i--) {
      const cx = x + i * 13;
      const cy = y - i * 3;
      fx.oval(cx, cy, 12, 7, DARK);
      arc(fx, cx, cy, 12, 7, color);
      fx.oval(cx, cy, 3, 6, color);
    }
    fx.star(x, y, LIGHT);
  },
};

function release(fx, progress, color) {
  for (let i = 0; i < 32; i++) {
    const spread = (i * 37 % 65 - 32) * (1 + progress);
    const x = 171 + spread;
    const y = 64 - i * 17 % 46 - progress * (20 + i % 7 * 6);
    if (i % 5 === 0) fx.star(x, y, GOLD);
    else fx.dot(x, y, color, 1, 3);
  }
}

export function paintEnding(fx, outcome, color) {
  if (outcome === 'win') {
    release(fx, 1, color);
    fx.star(171, 36, GOLD);
    fx.line(171, 69, 171, 75, GOLD);
    fx.dot(167, 77, color, 9);
  } else {
    arc(fx, 55, 85, 49, 6, color);
    fx.star(78, 83, GOLD);
  }
}

function paintTurn(fx, turn, time) {
  const { action, color, locale, heavy, outcome } = turn;
  const guarding = action === 'shelter';
  const target = guarding ? 80 : 55;
  fx.ctx.clearRect(0, 0, 240, 92);
  if (guarding) ward(fx, time);
  else if (time < STRIKE) voice(fx, time / STRIKE, action === 'remember');
  else if (time < STRIKE + 160) burst(fx, 171, 36, (time - STRIKE) / 160, GOLD, action === 'remember');

  if (outcome === 'win') {
    if (time >= STRIKE) release(fx, (time - STRIKE) / (DURATION - STRIKE), color);
    return;
  }
  if (time < STRIKE) return;
  if (time < ANSWER) {
    const p = (time - STRIKE) / (ANSWER - STRIKE);
    const x = 171 + (target - 171) * p;
    if (heavy) arc(fx, x, 36 + 20 * p, 19, 19, color);
    answers[locale](fx, x, 36 + 20 * p, p, color);
  } else {
    const p = (time - ANSWER) / (DURATION - ANSWER);
    burst(fx, target, 56, p, guarding ? GOLD : color, heavy);
    arc(fx, 55, 85, 18 + 31 * p, 3 + 3 * p, color);
  }
}

export function animateTurn(dialog, fx, turn) {
  const arena = dialog.querySelector('.echo-arena');
  arena.dataset.move = turn.action;
  arena.dataset.ending = turn.outcome ?? '';
  arena.querySelector('.echo-shade-effect').textContent = turn.dealt ? `−${turn.dealt}` : '';
  arena.querySelector('.echo-malady-effect').textContent = turn.outcome === 'win' ? ''
    : turn.taken ? `−${turn.taken}` : turn.heavy ? 'Focus' : 'Blocked';

  const start = performance.now();
  let last = -Infinity;
  let frame;
  function draw(now) {
    const time = Math.min(now - start, DURATION);
    if (time - last >= 1000 / 40) {
      if (last < STRIKE && time >= STRIKE && turn.dealt) turn.hitShade();
      if (last < ANSWER && time >= ANSWER && turn.taken) turn.hitPlayer();
      paintTurn(fx, turn, time);
      last = time;
    }
    if (time < DURATION) frame = requestAnimationFrame(draw);
  }
  draw(start);
  // A throttled frame loop or cancelled CSS animation must never hold input.
  const timer = setTimeout(() => {
    cancel();
    if (dialog.open) turn.finish();
  }, DURATION);
  function cancel() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    delete arena.dataset.move;
    delete arena.dataset.ending;
    fx.ctx.clearRect(0, 0, 240, 92);
  }
  return cancel;
}
