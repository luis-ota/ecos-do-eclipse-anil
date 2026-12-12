// DOM layer only: title screen, dialogue overlay (typewriter lines and
// choice menus over the overworld canvas), epilogue/ending screen, HUD.
// Game rules live in state.js; rendering lives in overworld/engine.js.

import { visibleChoices, canEnterThread } from './state.js';
import { THREADS, SCENES } from './content/index.js';
const portraitColumns = ['malady','young-malady','archivist','henderson','lia','marcus'];
const portraitMoods = ['neutral', 'distressed', 'determined'];

const objectives = {
  apartment: 'Look out the north window',
  street: 'Find the library to the east',
  library: 'Choose a volume to the north',
  park: 'Approach the group in the park',
  office: 'Speak to Henderson',
  tower: 'Find Marcus at the site',
  home: 'Sit at the desk',
  void: 'Face the Archivist',
};

const SPEAKER_LABELS = {
  malady: 'Malady',
  archivist: 'O Arquivista',
  narration: '',
  'young-malady': 'Malady jovem',
  lia: 'Lia',
  henderson: 'Sr. Henderson',
  marcus: 'Marcus Thorne',
  news: 'Noticiário',
};

const ANXIETY_BANDS = [
  [35, 'Calm'],
  [60, 'Uneasy'],
  [80, 'Agitated'],
  [101, 'Panicked'],
];

const observations = Object.values(SCENES).flatMap(scene =>
  (scene.observations ?? []).map(item => ({ ...item, sceneId:scene.id })));

function el(id) {
  return document.getElementById(id);
}

export class GameUI {
  constructor({ audio }) {
    this.audio = audio;
    this.screens = {
      title: el('screen-title'),
      ending: el('screen-ending'),
    };
    this.dialogue = el('dialogue');
    this.hud = el('hud');
    this._finishLine = null;
    this.log = [];

    el('dialogue-box').addEventListener('click', () => this.handleAdvance());
    this.panel = el('panel');
    el('btn-gallery').onclick = () => {
      this.showRecollection(null);
      this.openPanel('gallery', 'Endings');
    };
    el('back-gallery').onclick = () => this.showRecollection(null);
    el('btn-options').onclick = el('journal-settings').onclick = () => this.openPanel('options', 'Settings');
    el('btn-journal').onclick = () => this.openPanel('journal', 'Journal');
    el('btn-log').onclick = () => this.openLog();
    for (let i = 0; i < 36; i++) {
      const spark = document.createElement('i');
      spark.style.cssText = `left:${Math.random()*98}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*9}s`;
      document.querySelector('.embers').append(spark);
    }
    for (const button of document.querySelectorAll('.main-menu button')) {
      button.onpointerenter = () => button.focus({ preventScroll: true });
    }
    el('screen-title').onpointerdown = event => {
      if (!event.target.closest('button')) event.preventDefault();
    };
  }

  openPanel(section, title) {
    for (const node of this.panel.querySelectorAll('section')) node.hidden = node.id !== section;
    el('panel-title').textContent = title;
    if (!this.panel.open) this.panel.showModal();
    else this.panel.querySelector('form button').focus();
    this.panel.scrollTop = 0;
    this.audio.uiClick();
  }

  openLog() {
    const log = el('log');
    log.replaceChildren();
    if (!this.log.length) log.textContent = 'No dialogue yet in this session.';
    for (const {speaker,text} of this.log) {
      const row = document.createElement('p');
      const name = document.createElement('strong');
      name.textContent = speaker;
      row.append(name,text);
      log.append(row);
    }
    this.openPanel('log', 'Recent dialogue');
    this.panel.scrollTop = this.panel.scrollHeight;
  }

  handleAdvance() {
    this._finishLine?.();
  }

  async swap(map, change, animate) {
    if (!animate) return change();
    const fade = el('fade');
    const chapter = THREADS.findIndex(t => t.locale === map.id);
    el('chapter').textContent = chapter >= 0 ? `Memory  ·  0${chapter+1}` :
      map.id === 'library' ? 'The archive' : 'Prologue';
    el('chapter-title').textContent = map.name;
    this.fading = true;
    fade.classList.add('on');
    try {
      await new Promise(resolve => setTimeout(resolve, 360));
      const hold = new Promise(resolve => setTimeout(resolve, 420));
      change();
      await hold;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    } finally {
      fade.classList.remove('on');
      this.fading = false;
    }
  }

  showHint(target) {
    if (target === this.nearby) return;
    this.nearby = target;
    const hint = el('interact-hint');
    hint.hidden = !target;
    if (target) hint.textContent = `${matchMedia('(pointer:coarse)').matches ? 'A' : 'E'} · ${target.label}`;
  }

  showRecollection(ending) {
    const article = el('recollection');
    article.hidden = !ending;
    el('endings-count').hidden = el('endings-gallery').hidden = Boolean(ending);
    if (ending) {
      article.querySelector('h3').textContent = ending.title;
      article.querySelector('p').textContent = ending.text;
      article.querySelector('blockquote').textContent = `“${ending.vo}”`;
      el('back-gallery').focus({preventScroll:true});
    } else if (this.panel.open) {
      el('endings-gallery').querySelector('button')?.focus();
    }
    this.panel.scrollTop = 0;
  }

  showScreen(name) {
    el('toast').classList.remove('visible');
    document.body.dataset.screen = name;
    this.screen = name;
    for (const [key, node] of Object.entries(this.screens)) {
      node.hidden = key !== name;
    }
    this.dialogue.hidden = true;
    this.hud.hidden = name !== 'playing';
    if (name === 'ending') this.screens.ending.scrollTop = 0;
  }

  setHud(state, locationLabel = '') {
    if (!state) return;
    el('anxiety-fill').style.width = `${state.anxiety}%`;
    const band = ANXIETY_BANDS.find(([limit]) => state.anxiety < limit);
    el('anxiety-label').textContent = `${band[1]} · ${state.anxiety}`;
    el('anxiety-label').title = `Anxiety: ${state.anxiety}/100`;
    el('hud-thread').textContent = locationLabel;
    this.audio.setAnxiety(state.anxiety);
    const objective = objectives[state.mapId];
    el('objective').textContent = objective;
    const found = observations.filter(item => state.observed[item.sceneId]?.includes(item.id));
    el('journal-goal').textContent = objective;
    el('memory-count').textContent = `Memories · ${state.threadsDone.length}/${THREADS.length}`;
    el('observation-count').textContent = `Observations · ${found.length}/${observations.length}`;
    el('journal-notes').innerHTML = found.map(item =>
      `<details><summary>${item.label}</summary><p>${item.text}</p></details>`).join('');
    el('memories').innerHTML = THREADS.map(t => {
      const icon = state.threadsDone.includes(t.id) ? '◆' : canEnterThread(state,t) ? '◇' : '—';
      return `<li><span class="ending-key">${icon}</span>${t.bookTitle}</li>`;
    }).join('');
    const thread = THREADS.find(t => t.locale === state.mapId);
    const hasEcho = thread && !state.flags[`echo:${thread.id}`];
    el('return-library').hidden = !thread;
    el('echo-description').hidden = el('face-echo').hidden = !hasEcho;
    el('btn-journal').classList.toggle('has-echo', Boolean(hasEcho));
  }

  toast(message) {
    const node = el('toast');
    node.textContent = message;
    node.classList.add('visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => node.classList.remove('visible'), 1800);
  }

  beginDialogue() {
    this.audio.setDialogue(true);
    el('btn-menu').disabled = true;
    el('btn-save').disabled = true;
    this.dialogue.hidden = false;
    this.screens.title.hidden = true;
    this.screens.ending.hidden = true;
  }

  endDialogue() {
    this.audio.setDialogue(false);
    el('btn-menu').disabled = false;
    el('btn-save').disabled = false;
    this.dialogue.hidden = true;
    el('choices').innerHTML = '';
  }

  async showTitle({ hasSave, unlockedEndings, endings }) {
    this.showScreen('title');
    el('btn-continue').hidden = !hasSave;
    el('endings-count').textContent = `${unlockedEndings.length}/${Object.keys(endings).length} endings discovered`;
    const gallery = el('endings-gallery');
    gallery.replaceChildren();
    for (const [key, ending] of Object.entries(endings)) {
      const row = document.createElement('li');
      row.innerHTML = `<span class="ending-key">${key}</span>`;
      if (unlockedEndings.includes(key)) {
        const replay = document.createElement('button');
        replay.textContent = ending.title;
        replay.onclick = () => this.showRecollection(ending);
        row.append(replay);
      } else {
        row.className = 'unknown';
        row.append('Undiscovered');
      }
      gallery.append(row);
    }
    el(hasSave ? 'btn-continue' : 'btn-new').focus();
    return this._waitForScreenAction({ 'btn-new': 'new', 'btn-continue': 'continue' }, hasSave);
  }

  async playLines(lines, choices, mood = 'neutral') {
    this.beginDialogue();
    for (const line of lines ?? []) await this._playLine(line, mood);
    const choice = choices ? await this._waitForChoice(choices) : null;
    this.endDialogue();
    return choice;
  }

  async eclipse(lines) {
    this.cinematic = true;
    const cinema = el('cinema');
    cinema.hidden = false;
    this.hud.hidden = true;
    this.beginDialogue();
    // Advance the shot with the reader, never on a separate wall clock.
    for (const [index, line] of lines.entries()) {
      cinema.dataset.shot = index < 4 ? 'city' : index < 8 ? 'corona' : 'rift';
      await this._playLine(line, 'distressed');
    }
    this.endDialogue();
    cinema.hidden = true;
    this.hud.hidden = false;
    this.cinematic = false;
  }

  async playEpisode(scene, state) {
    return this.playLines(scene.lines, visibleChoices(state, scene), 'distressed');
  }

  showEnding({ endingKey, ending, cards, state }) {
    this.showScreen('ending');
    el('ending-letter').textContent = `Ending ${endingKey}`;
    el('ending-title').textContent = ending.title;
    el('ending-text').textContent = ending.text;
    el('ending-vo').textContent = `“${ending.vo}”`;
    el('epilogue-cards').innerHTML = cards
      .map((card) => `<article class="epilogue-card"><h3>${card.title}</h3><p>${card.text}</p></article>`)
      .join('');
    el('ending-stats').textContent =
      `Threads rewoven: ${state.threadsDone.length}/5 · Final anxiety: ${state.anxiety} · Choices made: ${state.history.length}`;
    return this._waitForScreenAction({ 'btn-ending-restart': 'new', 'btn-ending-title': 'title' });
  }

  _playLine(line, mood) {
    return new Promise((resolve) => {
      const speaker = el('speaker');
      const textEl = el('line-text');
      const whoKey = line.who === 'Arquivista' ? 'archivist' : line.who.toLowerCase();
      speaker.textContent = SPEAKER_LABELS[whoKey] ?? line.who;
      this.log.push({speaker:speaker.textContent,text:line.text});
      if (this.log.length > 80) this.log.shift();
      textEl.className = `line-text ${whoKey === 'narration' ? 'narration' : ''}`;
      const portrait = el('portrait');
      const column = portraitColumns.indexOf(whoKey);
      portrait.hidden = column < 0;
      if (!portrait.hidden) {
        const row = portraitMoods.indexOf(line.mood ?? mood);
        portrait.style.backgroundPosition = `${column * 20}% ${row * 50}%`;
      }
      el('btn-next').hidden = false;
      this.audio?.page();

      const full = line.text;
      let index = 0;
      const speed = Number(el('speed').value);
      let typing = speed > 0 && !el('motion').checked;
      textEl.textContent = typing ? full.slice(0, 1) : full;
      const timer = typing && setInterval(() => {
        index += speed;
        textEl.textContent = full.slice(0, index);
        if (index >= full.length) {
          clearInterval(timer);
          typing = false;
        }
      }, 14);

      this._finishLine = () => {
        if (typing) {
          clearInterval(timer);
          textEl.textContent = full;
          typing = false;
          return;
        }
        this._finishLine = null;
        this.audio?.uiClick();
        resolve();
      };
    });
  }

  _waitForChoice(choices) {
    return new Promise((resolve) => {
      const wrap = el('choices');
      wrap.innerHTML = '';
      el('btn-next').hidden = true;
      for (const choice of choices.length ? choices : [null]) {
        const button = document.createElement('button');
        button.className = 'choice-btn';
        button.textContent = choice?.label ?? 'Continue';
        button.addEventListener('click', () => {
          wrap.innerHTML = '';
          resolve(choice);
        });
        wrap.appendChild(button);
      }
      wrap.firstElementChild.focus();
    });
  }

  _waitForScreenAction(actions, hasSave = false) {
    return new Promise((resolve) => {
      for (const [id, action] of Object.entries(actions)) {
        const select = () => {
          this.audio?.choice();
          resolve(action);
        };
        el(id).onclick = () => {
          if (id === 'btn-new' && hasSave) {
            this.openPanel('confirm', 'Replace save?');
            el('replace').onclick = () => { this.panel.close(); select(); };
          } else select();
        };
      }
    });
  }
}
