import { describe, expect, test } from 'bun:test';
import { THREADS } from '../src/content/index.js';
import { incoming, startEcho, takeTurn } from '../src/echo-rules.js';

describe('Echo encounters', () => {
  for (const { locale } of THREADS) {
    test(`${locale} rewards reading intent even without observations`, () => {
      let state = startEcho(locale);
      for (let i = 0; i < 10 && !state.outcome; i++) {
        const action = incoming(state) >= 7 ? 'shelter' : state.focused ? 'remember' : 'speak';
        state = takeTurn(state, action);
      }
      expect(state.outcome).toBe('win');
      expect(state.resolve).toBeGreaterThan(0);
      expect(takeTurn(state, 'speak')).toEqual(state);
    });
  }

  test('only sheltering a heavy hit unlocks a single memory', () => {
    const start = startEcho('park');
    expect(takeTurn(start, 'remember')).toEqual(start);
    const light = takeTurn(start, 'shelter');
    expect(light.focused).toBe(false);
    const heavy = takeTurn(light, 'shelter');
    expect(heavy.focused).toBe(true);
    expect(heavy.resolve).toBe(start.resolve);
    const spent = takeTurn(heavy, 'remember');
    expect(spent.focused).toBe(false);
    expect(spent.hp).toBe(start.hp - 10);
  });

  test('observations buffer resolve, but ignoring every warning still loses', () => {
    let state = startEcho('void', 20);
    expect(state.resolve).toBe(startEcho('void').resolve + 3);
    for (let i = 0; i < 8; i++) state = takeTurn(state, 'speak');
    expect(state.resolve).toBe(0);
    expect(state.outcome).toBe('loss');
    expect(takeTurn(state, 'shelter')).toEqual(state);
  });

  test('a finishing move prevents even a lethal counter', () => {
    const state = { ...startEcho('tower'), hp: 2, resolve: 1 };
    expect(takeTurn(state, 'speak')).toMatchObject({ hp: 0, resolve: 1, outcome: 'win' });
  });
});
