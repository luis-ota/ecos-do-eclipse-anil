import { drawSprite } from './overworld/sprites.js';
import { animateTurn, paintEnding } from './echo-fx.js';
import { incoming, startEcho, takeTurn, REMEMBER, SHELTER, SPEAK } from './echo-rules.js';

const MEMORIES = {
  park: {
    color: '#a4e3b1', attack: 'Briar snare', shape: 'a stag with flowering antlers',
    whisper: '“If you stand beside her, they’ll laugh at you too.”',
    release: 'A small hand finds yours under the branches.',
  },
  office: {
    color: '#ffcb79', attack: 'Overtime', shape: 'a clock with wings of folded paper',
    whisper: '“Read it again. You must have missed something.”',
    release: 'The clock ticks once. You put down the page.',
  },
  tower: {
    color: '#ff938b', attack: 'False alarm', shape: 'a fractured bell suspended between spires',
    whisper: '“What if the whole city hears you and nothing happens?”',
    release: 'Through the dying siren you hear a single voice answer.',
  },
  home: {
    color: '#ffabd3', attack: 'Empty chair', shape: 'a rose moth with candlelit wings',
    whisper: '“Stay a little longer. The tea is still warm.”',
    release: 'The cup is cold. You remember how she held it.',
  },
  void: {
    color: '#a7cdff', attack: 'Reversal', shape: 'an eclipsed eye trailing torn ribbons',
    whisper: '“How many lives would you trade for one more try?”',
    release: 'Your reflection blinks a moment before you do.',
  },
};

const GOLD = '#ffda91';
const INK = '#100d29';
const VIOLET = '#51458a';
const SHADOW = '#2b2457';

// Integer scan lines keep the curves and diagonal highlights on the same pixel grid.
function pixels(canvas) {
  const ctx = canvas.getContext('2d');
  function dot(x, y, color, width = 1, height = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  }
  function oval(x, y, rx, ry, color) {
    for (let i = -ry; i <= ry; i++) {
      const half = Math.round(rx * Math.sqrt(1 - (i / ry) ** 2));
      dot(x - half, y + i, color, half * 2 + 1);
    }
  }
  function line(x, y, endX, endY, color, size = 1) {
    const steps = Math.max(1, Math.abs(endX - x), Math.abs(endY - y));
    for (let i = 0; i <= steps; i++) {
      dot(x + (endX - x) * i / steps, y + (endY - y) * i / steps, color, size, size);
    }
  }
  function star(x, y, color) {
    dot(x - 2, y, color, 5);
    dot(x, y - 3, color, 1, 7);
    dot(x, y, '#fff9d5');
  }
  return { ctx, dot, oval, line, star };
}

function paintStage(canvas, glints, color) {
  const { dot, oval, star } = pixels(canvas);
  const light = pixels(glints);
  for (let i = 0; i < 115; i++) {
    const x = (i * 97) % 240;
    const y = (i * i * 17 + 11) % 53;
    if (i % 26 === 0) light.star(x, y, GOLD);
    else if (i % 13 === 0) star(x, y, GOLD);
    else dot(x, y, i % 3 ? '#9986bf' : color);
  }
  for (let x = 0; x < 240; x++) {
    const height = Math.round(9 + 4 * Math.sin(x / 8) + 3 * Math.cos(x / 4));
    dot(x, 66 - height, SHADOW, 1, height);
    if (x % 7 === 0) dot(x, 57 - height, SHADOW, 2, 13);
  }
  dot(0, 66, VIOLET, 240);
  for (let i = 0; i < 120; i++) {
    const ripple = i % 7 ? dot : light.dot;
    ripple(i * 67 % 240, 68 + i * 31 % 24, i % 7 ? VIOLET : color, 1 + i % 6);
  }
  for (const [x, y, radius] of [[55, 86, 43], [171, 73, 35]]) {
    oval(x, y, radius, 5, VIOLET);
    oval(x, y, radius - 3, 4, INK);
    oval(x, y, radius - 9, 3, color);
    oval(x, y, radius - 10, 3, SHADOW);
  }
}

function paintShade(canvas, locale, color) {
  const { ctx, oval, dot, star, line } = pixels(canvas);
  ctx.translate(44, 36);
  // Mirror the outer anatomy around the central pixel. Each side has its own light.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    if (side < 0) ctx.translate(-1, 0);
    const rim = side < 0 ? color : '#a58ad2';
    switch (locale) {
      case 'park':
        for (let i = 0; i < 4; i++) {
          const x = 9 + i * 7;
          const y = -5 - i * 5;
          line(x, y, x + 7, y - 5, INK, 4);
          line(x, y, x + 7, y - 5, rim);
          line(x, y, x - 3, y - 12, INK, 3);
          line(x, y, x - 3, y - 12, rim);
          oval(x - 5, y - 11, 3, 1, rim);
          star(x - 2, y - 13, GOLD);
          line(x, y + 4, x, y + 8 + i, VIOLET);
          dot(x, y + 9 + i, GOLD);
        }
        line(8, 4, 22, -1, SHADOW, 5);
        line(9, 4, 25, -2, rim);
        for (let i = 0; i < 9; i++) {
          line(2 + i, 7, 3 + i * 2, 33 - i * 2, i % 3 ? INK : VIOLET, 3);
        }
        break;
      case 'office':
        for (let i = 0; i < 5; i++) {
          const tip = 39 - i * 5;
          for (let x = 10; x <= tip; x++) {
            const y = Math.round(i * 8 - x / 2);
            dot(x, y, INK, 1, 9);
            dot(x, y, i % 2 ? VIOLET : SHADOW, 1, 6);
            dot(x, y, rim);
            if (x % 4) dot(x, y + 3, '#927bad');
          }
        }
        break;
      case 'tower':
        for (let i = 0; i < 3; i++) {
          const x = 21 + i * 7;
          const y = -29 + i * 9;
          line(x, y, x, 21 - i * 6, INK, 5);
          dot(x, y, rim, 1, 39 - i * 9);
          for (let j = 0; j < 5; j++) dot(x + 2, y + 3 + j * 4, GOLD, 1, 2);
          star(x + 2, y - 2, rim);
        }
        for (let y = -20; y < 20; y++) {
          const width = Math.round(14 + (y / 10) ** 3);
          dot(0, y, INK, width);
          dot(width - 5, y, SHADOW, 4);
          dot(width - 1, y, rim);
        }
        line(6, -17, 11, -8, rim);
        line(11, -8, 7, -6, rim);
        line(7, -6, 17, 11, rim);
        break;
      case 'home':
        for (let x = 6; x < 40; x++) {
          const y = Math.round(-x * .75);
          const depth = Math.round(31 * Math.sin((x - 6) / 34 * Math.PI) ** .45);
          dot(x, y, INK, 1, depth + 2);
          dot(x, y, SHADOW, 1, depth);
          dot(x, y, rim, 1, 2);
          dot(x, y + depth - 1, VIOLET, 1, 2);
        }
        oval(19, 15, 11, 13, INK);
        oval(19, 15, 9, 11, VIOLET);
        for (const [x, y] of [[19, 15], [27, -5]]) {
          oval(x, y, 6, 7, rim);
          oval(x, y, 5, 6, INK);
          star(x, y, GOLD);
        }
        line(3, -4, 11, -23, rim);
        star(11, -23, GOLD);
        break;
      case 'void':
        for (let i = 0; i < 5; i++) {
          for (let y = 0; y < 37 - i * 4; y++) {
            const x = 3 + i * 5 + 4 * Math.sin(y / 5 + i);
            dot(x, y, INK, 4);
            dot(x, y, y % 5 ? VIOLET : rim);
          }
        }
        for (let i = 0; i < 13; i++) {
          const angle = i * Math.PI / 13;
          const x = Math.sin(angle);
          const y = Math.cos(angle);
          line(x * 21, y * 21, x * 30, y * 30, i % 2 ? VIOLET : rim);
          if (i % 3 === 0) star(x * 33, y * 33, GOLD);
        }
        break;
    }
    ctx.restore();
  }
  if (locale === 'office' || locale === 'void') {
    oval(0, 0, 21, 21, color);
    oval(0, 0, 20, 20, SHADOW);
    oval(0, 0, 18, 18, INK);
    if (locale === 'office') {
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        dot(16 * Math.cos(angle), 16 * Math.sin(angle), GOLD, 2, 2);
      }
      line(0, 0, 8, -11, GOLD);
      line(0, 0, -6, -7, GOLD);
      line(0, 21, 0, 31, color);
      oval(0, 32, 3, 4, GOLD);
    }
    oval(0, 0, 11, 5, color);
    oval(0, 0, 4, 5, INK);
    star(0, 0, GOLD);
  } else {
    if (locale === 'tower') {
      oval(0, 20, 23, 4, color);
      oval(0, 21, 21, 3, INK);
      oval(0, 25, 4, 6, GOLD);
    }
    oval(0, 0, 10, 12, VIOLET);
    oval(0, 1, 9, 12, INK);
    for (const side of [-1, 1]) {
      line(side * 7, 0, side * 3, 2, color, 2);
      line(side * 5, 3, side * 5, 7, VIOLET);
    }
    star(0, -6, GOLD);
  }
}

function encounterView(locale, memory, shade) {
  const dialog = document.createElement('dialog');
  dialog.className = 'echo';
  dialog.lang = 'en';
  dialog.setAttribute('aria-labelledby', 'echo-title');
  dialog.setAttribute('aria-describedby', 'echo-intent echo-message');
  dialog.style.setProperty('--shade', memory.color);
  dialog.innerHTML = `
    <header><span class="echo-turn"></span><h1 id="echo-title">${shade.name}</h1>
      <button class="echo-exit">Leave</button></header>
    <div class="echo-arena" role="img" aria-label="Malady faces ${memory.shape} across the water.">
      <canvas class="echo-glints" width="240" height="92"></canvas>
      <canvas class="echo-sky" width="240" height="92"></canvas>
      <canvas class="echo-malady" width="42" height="54"></canvas>
      <canvas class="echo-shade" width="88" height="80"></canvas>
      <canvas class="echo-fx" width="240" height="92"></canvas>
      <b class="echo-effect echo-shade-effect"></b>
      <b class="echo-effect echo-malady-effect"></b>
    </div>
    <div class="echo-stats">
      <div>Malady · Resolve <span></span><div class="echo-track"><i></i></div></div>
      <div>Echo · HP <span></span><div class="echo-track"><i></i></div></div>
    </div>
    <div role="status" aria-atomic="true">
      <div id="echo-intent"></div>
      <div id="echo-message"></div>
    </div>
    <div class="echo-actions">
      <button data-action="speak" autofocus>Speak<small>Deal ${SPEAK} HP</small></button>
      <button data-action="shelter">Shelter<small>Block ${SHELTER} · Focus on ${SHELTER}+</small></button>
      <button data-action="remember">Remember<small></small></button>
    </div>`;

  paintStage(dialog.querySelector('.echo-sky'), dialog.querySelector('.echo-glints'), memory.color);
  paintShade(dialog.querySelector('.echo-shade'), locale, memory.color);
  drawSprite(dialog.querySelector('.echo-malady').getContext('2d'), 'malady', 'up', 0, 21, 54, 3);
  return dialog;
}

function updateMeter(meter, value, max) {
  meter.querySelector('span').textContent = `${value}/${max}`;
  meter.querySelector('i').style.transform = `scaleX(${value / max})`;
}

function render(dialog, state, memory, previous) {
  const { hp, shade, resolve, maxResolve, focused, outcome, turn, bonus } = state;
  const [player, enemy] = dialog.querySelectorAll('.echo-stats > div');
  updateMeter(player, resolve, maxResolve);
  updateMeter(enemy, hp, shade.hp);
  dialog.querySelector('.echo-turn').textContent = `Turn ${turn}`;
  const intent = dialog.querySelector('#echo-intent');
  const message = dialog.querySelector('#echo-message');
  const remember = dialog.querySelector('[data-action="remember"]');
  remember.classList.toggle('echo-ready', focused);
  remember.setAttribute('aria-disabled', String(!focused));
  remember.querySelector('small').textContent = focused
    ? `Spend focus · Deal ${REMEMBER} HP` : `Needs focus · ${REMEMBER} HP`;

  const pressure = incoming(state);
  intent.textContent = `${memory.attack} · ${pressure} incoming${pressure >= SHELTER ? ' · Heavy' : ''}`;
  if (!previous) {
    message.textContent = memory.whisper + (bonus ? `  +${bonus} resolve from observations.` : '');
    return;
  }

  const dealt = previous.hp - hp;
  const taken = previous.resolve - resolve;
  if (outcome) {
    dialog.dataset.outcome = outcome;
    intent.textContent = outcome === 'win' ? 'Echo quieted' : 'Resolve spent';
    message.textContent = outcome === 'win' ? memory.release : 'You step back. The memory can wait.';
    dialog.querySelector('.echo-actions').hidden = true;
    const exit = dialog.querySelector('.echo-exit');
    exit.textContent = 'Return';
    exit.focus();
    return;
  }
  const result = dealt ? `Dealt ${dealt} HP.` : `Blocked ${incoming(previous) - taken}.`;
  message.textContent = `${result} ${resolve} resolve left.${focused ? ' Remember is ready.' : ''}`;
}

export async function playEcho({ thread, audio, observations }) {
  const memory = MEMORIES[thread.locale];
  let state = startEcho(thread.locale, observations);
  const dialog = encounterView(thread.locale, memory, state.shade);
  const fx = pixels(dialog.querySelector('.echo-fx'));
  const [player, enemy] = dialog.querySelectorAll('.echo-stats > div');
  let cancelTurn;
  render(dialog, state, memory);
  dialog.querySelector('.echo-exit').onclick = () => dialog.close();
  const moves = [...dialog.querySelectorAll('[data-action]')];
  for (const button of moves) {
    button.onclick = () => {
      if (!dialog.open || cancelTurn) return;
      const action = button.dataset.action;
      const next = takeTurn(state, action);
      if (next === state) return;
      const previous = state;
      state = next;
      // State is already committed if Escape closes the dialog mid-exchange.
      function finish() {
        cancelTurn = null;
        for (const move of moves) move.removeAttribute('aria-disabled');
        render(dialog, next, memory, previous);
        if (next.outcome) paintEnding(fx, next.outcome, memory.color);
      }
      if (dialog.closest('.reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
      } else {
        for (const move of moves) move.setAttribute('aria-disabled', 'true');
        cancelTurn = animateTurn(dialog, fx, {
          action, locale: thread.locale, color: memory.color, outcome: next.outcome,
          heavy: incoming(previous) >= SHELTER,
          dealt: previous.hp - next.hp, taken: previous.resolve - next.resolve,
          hitShade: () => updateMeter(enemy, next.hp, next.shade.hp),
          hitPlayer: () => updateMeter(player, next.resolve, next.maxResolve),
          finish,
        });
      }
      if (state.outcome === 'win') audio?.observation?.();
      else if (state.outcome === 'loss') audio?.sting?.();
      else audio?.choice?.();
    };
  }
  dialog.onkeyup = event => event.stopPropagation();
  dialog.onkeydown = event => {
    event.stopPropagation();
    if ((event.repeat || (cancelTurn && moves.includes(event.target))) && ['Enter', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (state.outcome || event.altKey || event.metaKey || event.ctrlKey) return;
    const index = moves.indexOf(event.target);
    if (index < 0 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    moves[(index + delta + moves.length) % moves.length].focus();
  };
  document.body.append(dialog);
  try {
    dialog.showModal();
    await new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
    return state.outcome ?? 'leave';
  } finally {
    cancelTurn?.();
    dialog.remove();
  }
}
