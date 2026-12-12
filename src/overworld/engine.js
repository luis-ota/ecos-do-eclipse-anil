// Overworld engine: tile map, player movement/collision and canvas rendering.
// The visible canvas also hosts the fallback when WebGL is unavailable.

import { drawFallback, themeKey } from './fallback.js';
import { createDiorama } from './diorama.js';
import { makeHitMap, drawTarget } from './picking.js';

export const TILE_SIZE = 32;

const T = TILE_SIZE;
const SPEED = 4.5 * T;
const WALKABLE = new Set(['.', ',', 'G', 'P', 'D', '~']);
const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

export function tileAt(map, tx, ty) {
  const row = map?.grid?.[ty];
  if (!row || tx < 0 || ty < 0 || tx >= row.length) return '#';
  return row[tx] ?? '#';
}

export function isWalkable(map, tx, ty) {
  if (!WALKABLE.has(tileAt(map, tx, ty))) return false;
  for (const entity of map?.entities ?? []) {
    if (entity.x === tx && entity.y === ty && entity.solid !== false) return false;
  }
  return true;
}

function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
function normDir(dir, fallback = 'down') {
  if (DIRS[dir]) return dir;
  return { south: 'down', north: 'up', west: 'left', east: 'right' }[dir] ?? fallback;
}
function readInput(input) {
  if (!input || typeof input !== 'object') return { x: 0, y: 0 };
  let x = Number(input.x ?? input.dx ?? 0) || 0;
  let y = Number(input.y ?? input.dy ?? 0) || 0;
  if (input.left) x -= 1; if (input.right) x += 1;
  if (input.up) y -= 1; if (input.down) y += 1;
  return { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
}

export class Overworld {
  constructor(canvas) {
    this.canvas = canvas ?? null;
    this.ctx = null;
    try { this.ctx = canvas?.getContext?.('2d') ?? null; } catch { this.ctx = null; }
    this.currentMap = null;
    this.controlsEnabled = true;
    this.input = { x: 0, y: 0 };
    this.player = { px: 0, py: 0, dir: 'down', moving: false, walkPhase: 0, frame: 0 };
    this.resize();
  }

  get map() { return this.currentMap; }
  set map(value) { this.currentMap = value ?? null; }

  get theme() { return themeKey(this.currentMap); }

  get playerTile() {
    return { x: Math.floor(this.player.px / TILE_SIZE), y: Math.floor(this.player.py / TILE_SIZE) };
  }

  setMap(map, spawn) {
    this.currentMap = map ?? null;
    this.destination = null;
    this.fallbackHit = null;
    let start = spawn;
    if (typeof start === 'string') start = map?.spawns?.[start];
    if (!start || typeof start !== 'object') start = map?.spawns?.start ?? map?.spawns?.fromThread ?? { x: 1, y: 1, dir: 'down' };
    const sx = Number.isFinite(start.x) ? start.x : 1;
    const sy = Number.isFinite(start.y) ? start.y : 1;
    this.player.px = sx * T + T / 2;
    this.player.py = sy * T + T / 2;
    this.player.dir = normDir(start.dir);
    this.player.moving = false;
    this.player.walkPhase = 0;
    this.player.frame = 0;
    this.step = null;
    this.input = { x: 0, y: 0 };
    return this.currentMap;
  }

  update(dt, input) {
    const player = this.player;
    const move = readInput(input);
    this.input = move;
    if (!this.controlsEnabled || !this.currentMap || !(Number(dt) > 0)) {
      player.moving = false;
      player.frame = 0;
      return player;
    }
    // Commit a step only after checking its destination. Releasing a key
    // completes that tile, and a held direction carries excess time forward.
    let budget = Math.min(dt, .25) * SPEED * (input?.run ? 1.65 : 1);
    while (budget > 0) {
      if (!this.step) {
        if (!move.x && !move.y) break;
        player.dir = move.x ? (move.x < 0 ? 'left' : 'right') : (move.y < 0 ? 'up' : 'down');
        const [dx, dy] = DIRS[player.dir];
        const {x,y} = this.playerTile;
        if (!isWalkable(this.currentMap, x+dx, y+dy)) break;
        this.step = { dx, dy, remaining:T, px:player.px+dx*T, py:player.py+dy*T };
      }
      const step = this.step;
      const distance = Math.min(budget, step.remaining);
      player.px += step.dx * distance;
      player.py += step.dy * distance;
      player.walkPhase += distance;
      step.remaining -= distance;
      budget -= distance;
      if (!step.remaining) {
        player.px = step.px;
        player.py = step.py;
        this.step = null;
        if (input?.singleStep) break;
      }
    }
    player.moving = Boolean(this.step);
    player.frame = player.moving ? Math.floor(player.walkPhase / 16) % 2 : 0;
    return player;
  }

  frontInteractable() {
    if (!this.currentMap) return null;
    const tile = this.playerTile;
    const [dx, dy] = DIRS[this.player.dir] ?? DIRS.down;
    const entities = this.currentMap.entities ?? [];
    return entities.find(e => e.x === tile.x + dx && e.y === tile.y + dy)
      ?? entities.find(e => e.solid === false && e.x === tile.x && e.y === tile.y)
      ?? null;
  }

  pick(x, y) {
    if (this.fallbackHit) return this.fallbackHit(x + this.offset.x, y + this.offset.y);
    return this._diorama?.pick(x,y);
  }

  resize() {
    const canvas = this.canvas;
    if (!canvas) return { w: 0, h: 0, dpr: 1 };
    const w = canvas.clientWidth || this._cssW || canvas.width || 960;
    const h = canvas.clientHeight || this._cssH || canvas.height || 540;
    const dpr = Math.min(globalThis.devicePixelRatio || 1, 2, Math.sqrt(1800000 / (w * h)));
    this._cssW = w;
    this._cssH = h;
    this._dpr = dpr;
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== pw) canvas.width = pw;
    if (canvas.height !== ph) canvas.height = ph;
    return { w, h, dpr };
  }

  draw(t = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.canvas || globalThis.document?.hidden) return;
    const time = Number.isFinite(Number(t)) ? Number(t) : 0;
    const { w: vw, h: vh, dpr } = this.resize();
    const map = this.currentMap;
    const key = themeKey(map);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (map?.grid?.length && this._diorama !== null) {
      try {
        this._diorama ??= createDiorama(normDir);
        if (this._diorama?.draw(ctx, map, key, this.player, T, time, vw, vh, dpr, this.destination, this.examined)) {
          this.fallbackHit = null;
          return;
        }
      } catch (error) {
        console.warn('Switching to the 2D overworld.', error);
        this._diorama?.dispose();
        this._diorama = null;
      }
    }
    this.offset = drawFallback(ctx, map, key, this.player, T, time, vw, vh, tileAt, normDir);
    if (!map) return;
    this.fallbackHit ??= makeHitMap(map, (x,h,z) => ({x:x*T,y:(z-h)*T}));
    if (this.destination) {
      const {x,y} = this.destination;
      drawTarget(ctx,(x+.5)*T-this.offset.x,(y+.5)*T-this.offset.y,T,time);
    }
  }
}
