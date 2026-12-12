const SHADES = {
  park:   { name: 'Briar of Shame',   hp: 23, rhythm: [2, 7, 3] },
  office: { name: 'Keeper of Doubt',  hp: 25, rhythm: [7, 3, 3] },
  tower:  { name: 'Siren of Dread',   hp: 27, rhythm: [3, 8, 2, 7] },
  home:   { name: 'Moth of Longing',  hp: 29, rhythm: [7, 2, 7, 3, 2] },
  void:   { name: 'Hollow of Regret', hp: 32, rhythm: [8, 3, 4, 8, 2] },
};

export const SPEAK = 4;
export const SHELTER = 7;
export const REMEMBER = 10;

export function startEcho(locale, observations = 0) {
  const shade = SHADES[locale];
  const bonus = Math.min(3, Math.max(0, Math.floor(observations)));
  const maxResolve = 16 + bonus;
  return {
    shade, hp: shade.hp, maxResolve, resolve: maxResolve, bonus,
    turn: 1, focused: false, outcome: null,
  };
}

export function incoming({ shade, turn }) {
  return shade.rhythm[(turn - 1) % shade.rhythm.length];
}

export function takeTurn(state, action) {
  if (state.outcome) return state;
  const pressure = incoming(state);
  let damage = 0;
  let cost = pressure;
  let focused = state.focused;
  switch (action) {
    case 'speak':
      damage = SPEAK;
      break;
    case 'shelter':
      cost = Math.max(0, pressure - SHELTER);
      if (pressure >= SHELTER) focused = true;
      break;
    case 'remember':
      if (!focused) return state;
      focused = false;
      damage = REMEMBER;
      break;
    default:
      return state;
  }

  // Malady acts first. A quieted shade cannot answer.
  const hp = Math.max(0, state.hp - damage);
  const resolve = hp === 0 ? state.resolve : Math.max(0, state.resolve - cost);
  const outcome = hp === 0 ? 'win' : resolve === 0 ? 'loss' : null;
  const turn = outcome ? state.turn : state.turn + 1;
  return { ...state, hp, resolve, focused, outcome, turn };
}
