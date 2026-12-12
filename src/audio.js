// Echoes of the Indigo Eclipse — an eight-step chamber score for Web Audio.
// Bass followed by close inner voices. Inversions keep the strings moving by step.
const CHORDS = {
  Dm: [38, 53, 57, 60, 64], Bb: [34, 53, 57, 62, 65],
  F: [41, 53, 57, 60, 67], C: [36, 52, 55, 60, 62],
  Gm: [43, 53, 58, 62, 65], Am: [45, 52, 57, 60, 64],
  A: [33, 52, 55, 61, 64], Eb: [39, 51, 55, 58, 62],
  Em: [40, 52, 55, 59, 62], G: [43, 50, 55, 59, 64],
  D: [38, 54, 57, 62, 64], Bm: [35, 54, 57, 62, 66],
  Sus: [33, 52, 55, 59, 62], Mist: [38, 50, 57, 62, 67],
};

// Each bar is [harmony, downbeat, syncopation, answer, pickup]. Zero leaves space.
// The opening A–D–E–C figure returns in different modes throughout the memories.
const THEMES = {
  window: [
    ['Dm',69,74,76,72], ['Bb',69,0,65,67], ['F',69,72,79,77], ['C',76,0,72,0],
    ['Gm',70,74,77,76], ['Dm',74,69,65,0], ['Bb',65,69,72,70], ['A',69,0,73,0],
  ],
  orbit: [
    ['Mist',74,0,69,0], ['Eb',70,67,63,0], ['Dm',65,0,64,62], ['A',61,0,0,0],
    ['Bb',65,0,69,70], ['Gm',74,0,77,0], ['Eb',75,74,70,0], ['Sus',69,0,0,0],
  ],
  archive: [
    ['Em',71,76,78,74], ['C',67,0,72,76], ['G',79,78,74,0], ['D',69,0,66,0],
    ['Am',64,69,71,72], ['Em',71,67,64,0], ['C',67,72,76,74], ['Sus',71,0,69,0],
  ],
  garden: [
    ['F',72,77,79,81], ['C',79,76,72,0], ['Dm',69,74,76,77], ['Am',76,0,72,69],
    ['Bb',70,72,74,77], ['F',81,79,77,72], ['Gm',74,70,67,69], ['C',72,0,67,0],
  ],
  clock: [
    ['Bm',66,0,71,73], ['G',74,71,67,0], ['Em',64,0,71,67], ['Sus',69,0,64,0],
    ['Bm',66,71,74,78], ['D',76,74,69,0], ['G',67,71,74,0], ['A',73,0,69,0],
  ],
  fault: [
    ['Dm',62,69,0,70], ['Eb',67,0,63,62], ['Gm',58,62,67,0], ['A',64,0,61,0],
    ['Dm',65,69,74,76], ['Bb',77,74,70,0], ['Eb',75,0,74,70], ['A',73,0,0,0],
  ],
  hearth: [
    ['Bb',69,74,0,72], ['F',69,0,65,0], ['C',67,72,76,74], ['Dm',69,0,0,0],
    ['Gm',65,70,74,72], ['Am',69,64,60,0], ['Bb',62,65,69,0], ['Sus',67,0,64,0],
  ],
  mirror: [
    ['Mist',76,0,74,0], ['Em',71,0,0,67], ['C',64,0,67,0], ['Sus',69,0,0,0],
    ['Mist',62,0,69,0], ['Bb',70,0,74,0], ['G',71,0,67,0], ['Sus',64,0,0,0],
  ],
};

// A number selects an inner voice; rests shape a different meter for each place.
const PATTERNS = {
  tide:  [1,0,2,4,0,3,2,0], waltz: [1,3,4,2,3,4],
  gears: [1,2,0,3,1,0,4,2], veil: [0,0,3,0,0,4,0,0],
  march: [1,0,2,1,0,3,0,2], rain: [4,3,2,0,3,2,1,0],
};

function cue(bpm, pattern, lead, pulse, bars) {
  return { bpm, pattern: PATTERNS[pattern], lead, pulse, bars };
}

const SCORES = {
  title: cue(68, 'tide', 'bell', 0, THEMES.window),
  apartment: cue(72, 'tide', 'flute', 0, THEMES.window),
  street: cue(64, 'veil', 'reed', .5, THEMES.orbit),
  library: cue(78, 'waltz', 'bell', 0, THEMES.archive),
  park: cue(94, 'waltz', 'flute', .15, THEMES.garden),
  office: cue(98, 'gears', 'pluck', .48, THEMES.clock),
  tower: cue(108, 'march', 'reed', .85, THEMES.fault),
  home: cue(66, 'rain', 'pluck', .12, THEMES.hearth),
  void: cue(54, 'veil', 'bell', 0, THEMES.mirror),
  // The seven codas: dawn, acceptance, sacrifice, isolation, loop, revelation, fallout.
  A: cue(86, 'waltz', 'flute', .18, [
    ['D',69,74,76,78], ['G',79,78,74,71], ['Bm',73,74,78,81], ['A',76,0,73,0],
    ['G',71,74,79,78], ['D',76,74,69,0], ['Sus',71,69,64,0], ['D',66,69,74,0],
  ]),
  B: cue(74, 'tide', 'pluck', 0, [
    ['Dm',69,74,76,72], ['Bb',69,70,74,0], ['C',72,67,64,0], ['F',65,69,72,0],
  ]),
  C: cue(68, 'march', 'reed', .28, [
    ['F',77,76,72,0], ['Am',69,0,64,67], ['Bb',65,69,70,0], ['Dm',69,0,62,0],
  ]),
  D: cue(52, 'veil', 'pluck', 0, [
    ['Dm',69,0,62,0], ['Eb',63,0,0,0], ['Dm',65,0,64,0], ['A',61,0,0,0],
  ]),
  E: cue(65, 'waltz', 'bell', 0, [
    ['Em',71,76,78,74], ['C',72,67,64,0], ['Am',69,72,76,0], ['Em',74,71,67,0],
  ]),
  F: cue(72, 'rain', 'bell', 0, [
    ['Mist',62,69,74,76], ['Em',79,83,78,0], ['C',76,72,79,0], ['D',81,78,76,0],
  ]),
  G: cue(90, 'gears', 'reed', .38, [
    ['Bb',74,70,69,65], ['Em',67,64,62,0], ['Eb',63,67,70,74], ['Sus',71,69,64,0],
  ]),
};
const ALIASES = new Map([['calm','apartment'], ['tense','tower'], ['eclipse','street'], ['eclipse-street','street']]);

// Harmonic amplitudes, attack, level at release, tail. Short spectra soften the
// edges of the console-like pulse voices without a filter on every oscillator.
const VOICES = {
  string: [[1,.28,.16,.08,.04], .42, .78, .9],
  flute: [[1,.12,.16,.03,.04], .055, .68, .24],
  reed: [[1,.36,.08,.15,.06,.03], .085, .66, .32],
  bell: [[1,.18,.04,.24,0,.05,.08], .007, .12, .65],
  pluck: [[1,.42,.22,.08,.09,.03], .006, .09, .25],
  bass: [[1,.32,.09,.04], .024, .48, .32],
  sine: [[1], .005, .02, .09],
};
const hz = note => 440 * 2 ** ((note - 69) / 12);

function mixer(ctx, output, level = 1) {
  const gain = ctx.createGain();
  gain.gain.value = level;
  gain.connect(output);
  return gain;
}

function spatial(ctx, output, pan) {
  if (!pan || !ctx.createStereoPanner) return output;
  const node = ctx.createStereoPanner();
  node.pan.value = pan;
  node.connect(output);
  return node;
}

function instrumentBank(ctx) {
  const bank = {};
  for (const [name, [partials]] of Object.entries(VOICES)) {
    bank[name] = ctx.createPeriodicWave(new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
  }
  return bank;
}

// Every source owns a finite envelope, including sustained chords and wind.
function envelope(source, output, time, level, duration, attack, sustain, tail, pan) {
  const ctx = output.context;
  const amp = mixer(ctx, spatial(ctx, output, pan), 0);
  const end = time + duration;
  amp.gain.setValueAtTime(0, time);
  amp.gain.linearRampToValueAtTime(level, time + Math.min(attack, duration * .6));
  amp.gain.exponentialRampToValueAtTime(level * sustain, end);
  amp.gain.linearRampToValueAtTime(0, end + tail);
  source.connect(amp);
  return end + tail + .01;
}

export class GameAudio {
  constructor() {
    this.muted = false;
    this.mood = null;
    this._ctx = null;
    this._score = null;
    this._dialogue = false;
    this._pressure = 0;
    this._lastEffect = new Map();
  }

  init() {
    if (typeof window === 'undefined') return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!this._ctx) {
      let ctx;
      try {
        ctx = new Audio();
        this._setupMaster(ctx);
        this._ctx = ctx;
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            clearTimeout(this._timer);
            ctx.suspend().catch(() => {});
          } else if (!this.muted) {
            ctx.resume().catch(() => {});
            this._schedule();
          }
        });
        if (this.mood) this._startScore();
      } catch {
        // An unavailable audio device must not prevent starting the story.
        ctx?.close?.().catch(() => {});
        this._ctx = null;
        return;
      }
    }
    if (!this.muted && this._ctx.state !== 'running') this._ctx.resume().catch(() => {});
  }

  _setupMaster(ctx) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = .006;
    compressor.release.value = .24;
    compressor.connect(ctx.destination);
    this._master = mixer(ctx, compressor, this.muted ? 0 : .72);
    this._music = mixer(ctx, this._master, this._dialogue ? .68 : 1);
    this._effects = mixer(ctx, this._master);
    this._waves = instrumentBank(ctx);
    this._noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this._noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // Dark stereo tape reflections. Finite taps let a previous map ring out.
    const room = ctx.createBiquadFilter();
    room.frequency.value = 2150;
    this._music.connect(room);
    this._effects.connect(room);
    for (const [seconds, pan, level] of [[.117,-.6,.13], [.273,.65,.16], [.458,-.35,.08], [.716,.3,.045]]) {
      const delay = ctx.createDelay();
      delay.delayTime.value = seconds;
      room.connect(delay);
      delay.connect(mixer(ctx, spatial(ctx, this._master, pan), level));
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (!this._ctx) return;
    this._master.gain.setTargetAtTime(this.muted ? 0 : .72, this._ctx.currentTime, .012);
    if (!this.muted) this.init();
    this._schedule();
  }

  setDialogue(active) {
    this._dialogue = Boolean(active);
    if (this._ctx) this._music.gain.setTargetAtTime(active ? .68 : 1, this._ctx.currentTime, .16);
  }

  setAnxiety(value) {
    if (Number.isFinite(value)) this._pressure = Math.max(0, Math.min(1, (value - 45) / 55));
  }

  // Accept legacy moods, map locales, title, or an ending key (A–G).
  setMood(mood) {
    const key = ALIASES.get(mood) ?? mood;
    if (typeof key !== 'string' || !Object.hasOwn(SCORES, key)) return;
    this.mood = mood;
    if (this._score === SCORES[key]) return;
    this._score = SCORES[key];
    if (this._ctx) this._startScore();
  }

  _startScore() {
    const now = this._ctx.currentTime;
    if (this._bus) this._bus.gain.setTargetAtTime(0, now, .26);
    this._bus = mixer(this._ctx, this._music, 0);
    this._bus.gain.setTargetAtTime(1, now, .22);
    this._step = 0;
    this._next = now + .025;
    this._schedule();
  }

  // A single short lookahead timer feeds the audio clock. Never replay a
  // backlog after a throttled tab, and never run a timer for a muted score.
  _schedule() {
    clearTimeout(this._timer);
    if (this.muted || !this._score || document.hidden) return;
    const now = this._ctx.currentTime;
    const tick = 30 / this._score.bpm;
    if (this._next < now) this._next = now + .015;
    while (this._next < now + .2) {
      this._playStep(this._next, this._step++, tick);
      this._next += tick;
    }
    this._timer = setTimeout(() => this._schedule(), 65);
  }

  _tone(output, time, voice, note, duration, level, pan = 0, bend = 0) {
    const osc = this._ctx.createOscillator();
    osc.setPeriodicWave(this._waves[voice]);
    osc.frequency.setValueAtTime(hz(note), time);
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz(note + bend), time + duration);
    const [, attack, sustain, tail] = VOICES[voice];
    const end = envelope(osc, output, time, level, duration, attack, sustain, tail, pan);
    osc.start(time);
    osc.stop(end);
  }

  _air(output, time, from, to, duration, level, pan = 0, attack = .012) {
    const noise = this._ctx.createBufferSource();
    noise.buffer = this._noise;
    noise.loop = true;
    const filter = this._ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, time);
    filter.frequency.exponentialRampToValueAtTime(to, time + duration);
    noise.connect(filter);
    const end = envelope(filter, output, time, level, duration, attack, .04, .06, pan);
    noise.start(time, Math.random());
    noise.stop(end);
  }

  _playStep(time, step, tick) {
    const { bars, pattern, lead, pulse } = this._score;
    const count = pattern.length;
    const beat = step % count;
    const bar = Math.floor(step / count);
    const section = Math.floor(bar / bars.length) % 4;
    const [name, ...melody] = bars[bar % bars.length];
    const chord = CHORDS[name];
    const bus = this._bus;
    const ending = this.mood.length === 1;
    const pressure = ending ? 0 : this._pressure;
    const intensity = pulse + pressure * .55;
    const span = tick * count;
    if (!beat) {
      this._tone(bus, time, 'bass', chord[0], span * .82, .103);
      for (let i = 1; i <= 3; i++) {
        const side = i === 2 ? -.48 : .38;
        this._tone(bus, time + i * .012, 'string', chord[i] + side * .09, span * .91, .029, side);
      }
      if (bar % 4 === 0) this._air(bus, time, 260, 1250, span, .023, section % 2 ? -.55 : .55, span * .44);
    }

    // A / A' / sparse bridge / reprise with octave answers.
    const index = pattern[beat];
    if (index && (section !== 2 || beat % 2 === 0)) {
      const high = section === 1 && beat >= count / 2;
      this._tone(bus, time + .015, 'pluck', chord[index] + (high ? 12 : 0), tick * 1.45,
        (beat ? .033 : .046) * (this._dialogue ? .72 : 1), beat % 2 ? -.4 : .34);
    }
    const accents = count === 6 ? [0,2,3,5] : [0,3,4,7];
    const slot = accents.indexOf(beat);
    const note = melody[slot];
    if (note && (section !== 2 || slot % 2 === 0)) {
      const length = (accents[slot + 1] ?? count) - beat;
      const voice = section === 2 ? 'pluck' : lead;
      const gain = (slot % 2 ? .061 : .084) * (this._dialogue ? .78 : 1);
      this._tone(bus, time, voice, note - (section === 2 ? 12 : 0), tick * length * .9, gain, -.08);
      if (section === 3 && slot === 2) this._tone(bus, time + tick, 'bell', note + 12, tick * 2, .023, .52);
    }
    if (intensity > 0 && (beat === 0 || beat === count / 2)) {
      this._tone(bus, time, 'sine', 45, .34, intensity * (beat ? .06 : .095), 0, -15);
      if (pressure > .35) this._tone(bus, time + .16, 'sine', 41, .22, pressure * .065, 0, -8);
    }
    if (intensity > .35 && beat % 2 && section !== 2) {
      this._air(bus, time, 3100, 1400, .075, .035 * intensity, beat === 1 ? -.3 : .3);
    }
  }

  _effect(name, cooldown, play) {
    if (this.muted || !this._ctx || this._ctx.state !== 'running') return;
    const now = this._ctx.currentTime;
    if (now - (this._lastEffect.get(name) ?? -Infinity) < cooldown) return;
    this._lastEffect.set(name, now);
    play(this._effects, now + .005);
  }

  uiClick() {
    this._effect('click', .045, (out, t) => {
      this._tone(out, t, 'pluck', 76, .042, .064);
      this._tone(out, t + .024, 'sine', 81, .06, .036);
    });
  }

  footstep(locale, steps) {
    const pan = steps % 2 ? -.12 : .12;
    this._effect('step', .095, (out, t) => {
      if (locale === 'void') {
        this._tone(out, t, 'bell', pan > 0 ? 69 : 74, .34, .022, pan);
      } else if (locale === 'park') {
        this._air(out, t, 4300, 700, .115, .073, pan);
      } else {
        const wood = ['library', 'apartment', 'home'].includes(locale);
        this._tone(out, t, 'sine', wood ? 47 : 52, .064, .044, pan, -8);
        this._air(out, t, wood ? 890 : 2450, 340, .068, .059, pan);
      }
    });
  }

  page() {
    this._effect('page', .12, (out, t) => {
      this._air(out, t, 950, 3600, .105, .068, -.22, .04);
      this._air(out, t + .072, 2400, 480, .21, .089, .22, .035);
    });
  }

  observation() {
    this._effect('find', .24, (out, t) => {
      [69,74,76,84].forEach((note, i) => this._tone(out, t + i * .085, 'bell', note, .58, .1 - i * .016, i * .16 - .24));
    });
  }

  choice() {
    this._effect('choice', .18, (out, t) => {
      this._tone(out, t, 'pluck', 62, .27, .105);
      this._tone(out, t + .068, 'bell', 69, .34, .075);
      this._tone(out, t + .125, 'bell', 74, .42, .06);
    });
  }

  sting() {
    this._effect('sting', .35, (out, t) => {
      this._tone(out, t, 'bass', 44, .57, .19, 0, -11);
      this._tone(out, t, 'reed', 63, .43, .072, -.32, -1);
      this._tone(out, t + .055, 'reed', 57, .48, .067, .32, -2);
      this._air(out, t, 1800, 120, .54, .13);
    });
  }

  eclipseSting() {
    this._effect('eclipse', 1.5, (out, t) => {
      this._air(out, t, 180, 4200, 1.45, .16, 0, .78);
      this._tone(out, t, 'string', 50, 1.32, .075, -.54, 19);
      this._tone(out, t, 'string', 81, 1.32, .05, .54, -12);
      this._tone(out, t + .8, 'bass', 42, 1.7, .22, 0, -12);
      [62,69,76,82].forEach((note, i) => this._tone(out, t + .82 + i * .055, 'bell', note, 1.85, .075, i * .25 - .38));
    });
  }
}
