import { isWalkable } from './engine.js';

const steps = [
  {x:0,y:-1,dir:'up'}, {x:1,y:0,dir:'right'},
  {x:0,y:1,dir:'down'}, {x:-1,y:0,dir:'left'},
];

// Breadth-first search on the same four-direction grid used by manual input.
// A prop is reached from an adjacent cell, including doors with a walkable mat.
export function planRoute(map, start, destination) {
  const {x, y} = destination;
  const entity = map.entities.find(e => e.x === x && e.y === y);
  if (!entity && !isWalkable(map, x, y)) return null;
  const width = map.grid[0].length;
  const queue = [start];
  const visited = new Set([start.y * width + start.x]);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const at = queue[cursor];
    const face = steps.find(s => at.x + s.x === x && at.y + s.y === y);
    if (entity ? face : at.x === x && at.y === y) {
      const path = [];
      for (let node = at; node.previous; node = node.previous) path.push(node.step);
      return { path: path.reverse(), face:face?.dir, entity, destination };
    }
    for (const step of steps) {
      const nx = at.x + step.x, ny = at.y + step.y;
      const key = ny * width + nx;
      if (visited.has(key) || !isWalkable(map, nx, ny)) continue;
      visited.add(key);
      queue.push({x:nx, y:ny, previous:at, step});
    }
  }
  return null;
}

export class Navigator {
  clear() {
    this.route = null;
    this.pending = null;
  }

  go(destination) {
    this.clear();
    this.pending = destination;
  }

  update(world, dt) {
    if (world.step) {
      world.update(dt, {run:true});
      return;
    }
    if (this.pending) {
      this.route = planRoute(world.map, world.playerTile, this.pending);
      this.pending = null;
    }
    if (!this.route) return;
    const { path, face, entity } = this.route;
    if (path.length) {
      world.update(dt, { ...path.shift(), run:true, singleStep:true });
      return;
    }
    this.clear();
    if (entity) {
      world.player.dir = face;
      if (world.frontInteractable() === entity) return entity;
    }
  }
}
