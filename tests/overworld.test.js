import { describe, test, expect } from 'bun:test';
import { MAPS } from '../src/overworld/maps.js';
import { Navigator, planRoute } from '../src/overworld/navigation.js';
import { Overworld, TILE_SIZE, tileAt, isWalkable } from '../src/overworld/engine.js';
import { SPRITES, SPRITE_PALETTES } from '../src/overworld/sprites.js';
import { SCENES, THREADS } from '../src/content/index.js';

const EXPECTED_MAP_IDS = ['apartment', 'street', 'library', 'park', 'office', 'tower', 'home', 'void'];

test('pointer routes reach each story trigger and clue exactly once', () => {
  const world = new Overworld(null);
  for (const map of Object.values(MAPS)) {
    for (const entity of map.entities.filter(e => e.action || e.obsId)) {
      world.setMap(map);
      const navigator = new Navigator();
      navigator.go(entity);
      let result;
      for (let frame = 0; frame < 600 && !result; frame++) {
        result = navigator.update(world, 1 / 30);
      }
      expect(result).toBe(entity);
      expect(navigator.update(world, 1 / 30)).toBeUndefined();
    }
  }
});

test('a new destination replaces the previous action during a step', () => {
  const world = new Overworld(null);
  world.setMap(MAPS.apartment);
  expect(planRoute(world.map, world.playerTile, {x:-1,y:0})).toBeNull();
  const navigator = new Navigator();
  const desk = world.map.entities.find(e => e.id === 'desk-data');
  navigator.go(desk);
  navigator.update(world, .04);
  navigator.go({x:9,y:8});
  for (let i = 0; i < 50; i++) expect(navigator.update(world, .08)).toBeUndefined();
  expect(world.playerTile).toEqual({x:9,y:8});
});

test('a released step finishes on the grid, faces the wall and can examine the window', () => {
  const world = new Overworld(null);
  world.setMap(MAPS.apartment, {x:8,y:2,dir:'left'});
  world.update(.02, {y:-1});
  world.update(.25, {});
  expect(world.player.py).toBe(1.5*TILE_SIZE);
  world.update(.25, {y:-1,run:true});
  expect(world.playerTile).toEqual({x:8,y:1});
  expect(world.frontInteractable()?.action).toBe('intro-window');
});

test('an interrupted step cannot carry across maps or cut through solid props', () => {
  const world = new Overworld(null);
  world.setMap(MAPS.street);
  world.update(.05, {x:1});
  world.setMap(MAPS.apartment,{x:14,y:3});
  world.update(.25,{x:1,y:1,run:true});
  expect(world.playerTile).toEqual({x:14,y:3});
  expect(world.frontInteractable()?.id).toBe('desk-data');
});
const DIRECTIONS = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
];

function inBounds(map, x, y) {
  return y >= 0 && y < map.grid.length && x >= 0 && x < map.grid[0].length;
}

function bfsReachable(map, start) {
  const reachable = new Set();
  if (!start || !inBounds(map, start.x, start.y) || !isWalkable(map, start.x, start.y)) {
    return reachable;
  }
  const queue = [{ x: start.x, y: start.y }];
  reachable.add(`${start.x},${start.y}`);
  while (queue.length > 0) {
    const current = queue.shift();
    for (const { dx, dy } of DIRECTIONS) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      const key = `${nx},${ny}`;
      if (reachable.has(key) || !inBounds(map, nx, ny) || !isWalkable(map, nx, ny)) continue;
      reachable.add(key);
      queue.push({ x: nx, y: ny });
    }
  }
  return reachable;
}

function isEntityReachable(map, reachable, entity) {
  const ownKey = `${entity.x},${entity.y}`;
  if (entity.solid === false) {
    return reachable.has(ownKey);
  }
  return DIRECTIONS.some(({ dx, dy }) => reachable.has(`${entity.x + dx},${entity.y + dy}`));
}

function adjacentOrOwnReachable(map, reachable, entity) {
  const ownKey = `${entity.x},${entity.y}`;
  if (reachable.has(ownKey)) return true;
  return DIRECTIONS.some(({ dx, dy }) => reachable.has(`${entity.x + dx},${entity.y + dy}`));
}

describe('map grid integrity', () => {
  test('map ids are exactly the 8 expected maps', () => {
    expect(Object.keys(MAPS).sort()).toEqual([...EXPECTED_MAP_IDS].sort());
    for (const id of EXPECTED_MAP_IDS) {
      expect(MAPS[id]).toBeDefined();
      expect(MAPS[id].id).toBe(id);
    }
  });

  test('every map grid is rectangular, non-empty, and bordered by wall tiles', () => {
    for (const id of EXPECTED_MAP_IDS) {
      const map = MAPS[id];
      expect(Array.isArray(map.grid)).toBe(true);
      expect(map.grid.length > 0).toBe(true);
      const width = map.grid[0].length;
      expect(width > 0).toBe(true);
      for (const row of map.grid) {
        expect(typeof row).toBe('string');
        expect(row.length).toBe(width);
      }
      for (let x = 0; x < width; x++) {
        expect(map.grid[0][x]).toBe('#');
        expect(map.grid[map.grid.length - 1][x]).toBe('#');
      }
      for (let y = 0; y < map.grid.length; y++) {
        expect(map.grid[y][0]).toBe('#');
        expect(map.grid[y][width - 1]).toBe('#');
      }
    }
  });
});

describe('spawns and walkability', () => {
  test('every map start spawn is in bounds and walkable', () => {
    for (const id of EXPECTED_MAP_IDS) {
      const map = MAPS[id];
      const spawn = map.spawns?.start;
      expect(spawn).toBeDefined();
      expect(inBounds(map, spawn.x, spawn.y)).toBe(true);
      expect(isWalkable(map, spawn.x, spawn.y)).toBe(true);
    }
  });

  test('every fromThread spawn is in bounds and walkable when present', () => {
    for (const id of EXPECTED_MAP_IDS) {
      const map = MAPS[id];
      const spawn = map.spawns?.fromThread;
      if (!spawn) continue;
      expect(inBounds(map, spawn.x, spawn.y)).toBe(true);
      expect(isWalkable(map, spawn.x, spawn.y)).toBe(true);
    }
  });

  test('tileAt returns the grid character for in-bounds tiles', () => {
    for (const id of EXPECTED_MAP_IDS) {
      const map = MAPS[id];
      expect(tileAt(map, 0, 0)).toBe(map.grid[0][0]);
      const lastY = map.grid.length - 1;
      const lastX = map.grid[0].length - 1;
      expect(tileAt(map, lastX, lastY)).toBe(map.grid[lastY][lastX]);
    }
  });
});

describe('entity reachability', () => {
  test('every entity is reachable from start spawn (adjacent, or own tile when non-solid)', () => {
    for (const id of EXPECTED_MAP_IDS) {
      const map = MAPS[id];
      const reachable = bfsReachable(map, map.spawns.start);
      expect(reachable.size > 0).toBe(true);
      for (const entity of map.entities) {
        expect(inBounds(map, entity.x, entity.y)).toBe(true);
        expect(isEntityReachable(map, reachable, entity)).toBe(true);
      }
    }
  });

  test('library fromThread spawn can reach all five thread pedestals', () => {
    const library = MAPS.library;
    expect(library.spawns.fromThread).toBeDefined();
    const reachable = bfsReachable(library, library.spawns.fromThread);
    const pedestals = library.entities.filter((entity) => /^thread[1-5]$/.test(entity.action));
    expect(pedestals.length).toBe(5);
    for (const pedestal of pedestals) {
      expect(adjacentOrOwnReachable(library, reachable, pedestal)).toBe(true);
    }
  });
});

describe('observation entity wiring', () => {
  test('every journal observation can be found on a map', () => {
    const placed = new Set(Object.values(MAPS).flatMap(map =>
      map.entities.filter(e => e.obsId).map(e => `${e.obsScene}:${e.obsId}`)));
    for (const scene of Object.values(SCENES)) {
      for (const item of scene.observations ?? []) {
        expect(placed.has(`${scene.id}:${item.id}`)).toBe(true);
      }
    }
  });
  test('every entity with obsId points to an existing scene observation', () => {
    for (const id of EXPECTED_MAP_IDS) {
      const map = MAPS[id];
      for (const entity of map.entities) {
        if (!entity.obsId) continue;
        expect(typeof entity.obsScene).toBe('string');
        const scene = SCENES[entity.obsScene];
        expect(scene).toBeDefined();
        const observations = scene.observations ?? [];
        const match = observations.find((observation) => observation.id === entity.obsId);
        expect(match).toBeDefined();
      }
    }
  });
});

describe('thread actions and pedestals', () => {
  test('every thread action entity references an existing thread', () => {
    const threadIds = new Set(THREADS.map((thread) => thread.id));
    for (const id of EXPECTED_MAP_IDS) {
      for (const entity of MAPS[id].entities) {
        if (typeof entity.action === 'string' && /^thread[1-5]$/.test(entity.action)) {
          expect(threadIds.has(entity.action)).toBe(true);
        }
      }
    }
  });

  test('library pedestals cover all five thread actions exactly once', () => {
    const library = MAPS.library;
    const actions = library.entities
      .map((entity) => entity.action)
      .filter((action) => /^thread[1-5]$/.test(action))
      .sort();
    expect(actions).toEqual(['thread1', 'thread2', 'thread3', 'thread4', 'thread5']);
  });

  test('thread trigger entities exist in the expected maps', () => {
    const hasAction = (mapId, action) => MAPS[mapId].entities.some((entity) => entity.action === action);
    expect(hasAction('park', 'thread1')).toBe(true);
    expect(hasAction('office', 'thread2')).toBe(true);
    expect(hasAction('tower', 'thread3')).toBe(true);
    expect(hasAction('home', 'thread4')).toBe(true);
    expect(hasAction('void', 'thread5')).toBe(true);
    expect(hasAction('street', 'library-door')).toBe(true);
    expect(hasAction('apartment', 'intro-window')).toBe(true);
  });

  test('library has an archivist npc with action archivist-talk', () => {
    const archivist = MAPS.library.entities.find((entity) => entity.id === 'archivist');
    expect(archivist).toBeDefined();
    expect(archivist.kind).toBe('npc');
    expect(archivist.action).toBe('archivist-talk');
  });
});

describe('sprite contract', () => {
  test('every npc entity sprite exists in SPRITES', () => {
    for (const id of EXPECTED_MAP_IDS) {
      for (const entity of MAPS[id].entities) {
        if (entity.kind !== 'npc') continue;
        expect(typeof entity.sprite).toBe('string');
        expect(SPRITES[entity.sprite]).toBeDefined();
      }
    }
  });

  test('every sprite has down/up/left animations with 2 frames of 18x14', () => {
    const spriteNames = ['malady', 'youngMalady', 'lia', 'bully', 'henderson', 'marcus', 'archivist', 'worker', 'commuter'];
    expect(Object.keys(SPRITES).sort()).toEqual([...spriteNames].sort());
    for (const name of spriteNames) {
      const sprite = SPRITES[name];
      const palette = SPRITE_PALETTES[name];
      for (const direction of ['down', 'up', 'left']) {
        expect(Array.isArray(sprite[direction])).toBe(true);
        expect(sprite[direction].length).toBe(2);
        for (const frame of sprite[direction]) {
          expect(Array.isArray(frame)).toBe(true);
          expect(frame.length).toBe(18);
          for (const row of frame) {
            expect(typeof row).toBe('string');
            expect(row.length).toBe(14);
            expect([...row].every(ink => ink === '.' || Object.hasOwn(palette, ink))).toBe(true);
          }
        }
      }
    }
  });
});
