import { drawSprite, spriteScale } from './sprites.js';

const TAU = Math.PI * 2;
// --- small deterministic helpers (seeded only; stable between frames) ---

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x, y) { return (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663)) >>> 0; }
function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }

// --- themes: floor checker, walls and special-tile tint per locale ---

const THEMES = {
  apartment: { floorA: '#4b4052', floorB: '#463b4d', wall: '#2c2439', wallTop: '#6a5a7d', grass: '#41563d', grassB: '#4a6246', path: '#77615c', rug: '#6d3a4a', door: '#8a6748', void: '#17122b', bg: '#130f20' },
  street: { floorA: '#403a4c', floorB: '#3b3547', wall: '#282035', wallTop: '#5b4c6e', grass: '#3f563c', grassB: '#475f43', path: '#77635f', rug: '#5d3b4c', door: '#8a6748', void: '#171227', bg: '#100c1c' },
  library: { floorA: '#5a4638', floorB: '#524033', wall: '#33261f', wallTop: '#775f4d', grass: '#3d5238', grassB: '#465c40', path: '#6d5942', rug: '#74384a', door: '#8a6748', void: '#191226', bg: '#17101a' },
  park: { floorA: '#48644a', floorB: '#425c44', wall: '#2d4636', wallTop: '#68845e', grass: '#55784f', grassB: '#5f8558', path: '#9a8668', rug: '#7d5a52', door: '#8a6748', void: '#14201e', bg: '#131e1c' },
  office: { floorA: '#465062', floorB: '#414a5c', wall: '#293244', wallTop: '#66788f', grass: '#40563e', grassB: '#4a6246', path: '#6c7688', rug: '#4c4a68', door: '#7a6248', void: '#15162c', bg: '#10141f' },
  tower: { floorA: '#5a5257', floorB: '#534c52', wall: '#38313a', wallTop: '#7d747d', grass: '#3d4f42', grassB: '#475c4c', path: '#776a68', rug: '#5f4652', door: '#8a6748', void: '#171226', bg: '#141118' },
  home: { floorA: '#654a52', floorB: '#5d434c', wall: '#3d2a36', wallTop: '#866274', grass: '#41563d', grassB: '#4a6246', path: '#8a6a5c', rug: '#7d3b4c', door: '#9a744a', void: '#1a1228', bg: '#160f1a' },
  void: { floorA: '#1d1740', floorB: '#1a1438', wall: '#120d2a', wallTop: '#3c2f74', grass: '#14251f', grassB: '#18302a', path: '#262050', rug: '#2a1e52', door: '#33255e', void: '#08061c', bg: '#05030f' },
};
const THEME_ALIASES = { 'eclipse-street': 'street', eclipse: 'void' };

export function themeKey(map) {
  const raw = map?.theme ?? map?.locale ?? 'void';
  const key = THEME_ALIASES[raw] ?? raw;
  return THEMES[key] ? key : 'void';
}

// --- tiny canvas primitives ---

function R(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function C(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); }
function P(ctx, pts, color) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
function shadow(ctx, x, y, rx) {
  ctx.beginPath();
  if (typeof ctx.ellipse === 'function') ctx.ellipse(x, y + 2, rx, rx * 0.32, 0, 0, TAU);
  else ctx.arc(x, y + 2, rx, 0, TAU);
  ctx.fillStyle = 'rgba(5,2,12,0.28)'; ctx.fill();
}

// Box with a fake top face + darker right side, anchored at bottom-center (cx, by).
function boxTop(ctx, cx, by, w, h, front, top, depth = 6) {
  const x = cx - w / 2;
  const y = by - h;
  R(ctx, x, y, w, h, front);
  P(ctx, [x, y, x + depth, y - depth, x + w + depth, y - depth, x + w, y], top);
  P(ctx, [x + w, y, x + w + depth, y - depth, x + w + depth, by - depth, x + w, by], 'rgba(0,0,0,0.20)');
}

const TALL_PROPS = new Set(['shelf', 'tree', 'crane', 'scaffold', 'pillar', 'statue', 'board', 'window']);
function tallShadow(ctx, cx, by) {
  P(ctx, [cx - 14, by - 1, cx + 14, by - 1, cx + 30, by + 9, cx + 2, by + 9], 'rgba(4,2,10,0.16)');
}

// --- prop painters: one compact function per prop, dispatched via PROP_PAINTERS ---

function drawCrate(ctx, cx, by) {
  boxTop(ctx, cx, by, 26, 22, '#7a5a3c', '#a07a50');
  line(ctx, cx - 11, by - 20, cx + 11, by - 2, 'rgba(40,24,10,0.55)', 2);
  line(ctx, cx + 11, by - 20, cx - 11, by - 2, 'rgba(40,24,10,0.55)', 2);
}

const PROP_PAINTERS = {
  tv(ctx, cx, by) {
    boxTop(ctx, cx, by, 32, 9, '#463049', '#9a7050');
    R(ctx, cx - 14, by - 29, 28, 19, '#191936');
    R(ctx, cx - 12, by - 27, 24, 15, '#759de4');
    C(ctx, cx + 4, by - 22, 4, '#252043');
    R(ctx, cx - 12, by - 16, 24, 4, '#ff745b');
  },
  desk(ctx, cx, by) {
    boxTop(ctx, cx, by - 6, 30, 12, '#6d4c36', '#9a7050');
    R(ctx, cx - 13, by - 6, 3, 6, '#4a3324'); R(ctx, cx + 10, by - 6, 3, 6, '#4a3324');
    R(ctx, cx - 9, by - 15, 18, 2, 'rgba(30,16,6,0.45)'); R(ctx, cx - 5, by - 21, 9, 3, '#ddd6c4');
  },
  table(ctx, cx, by) {
    boxTop(ctx, cx, by - 8, 30, 9, '#5d4230', '#8a6647');
    R(ctx, cx - 13, by - 8, 3, 8, '#3d2a1e'); R(ctx, cx + 10, by - 8, 3, 8, '#3d2a1e');
  },
  bed(ctx, cx, by) {
    R(ctx, cx - 15, by - 28, 4, 28, '#5a4030'); boxTop(ctx, cx, by - 2, 30, 10, '#71506b', '#8d6d86');
    R(ctx, cx - 12, by - 16, 11, 5, '#ddd6c8');
  },
  plant(ctx, cx, by) {
    C(ctx, cx, by - 24, 7, '#4d7a44'); C(ctx, cx - 7, by - 18, 5, '#5d8a50'); C(ctx, cx + 7, by - 18, 5, '#40683a');
    line(ctx, cx, by - 10, cx, by - 20, '#3d5c34', 2);
    P(ctx, [cx - 8, by, cx + 8, by, cx + 6, by - 10, cx - 6, by - 10], '#8a5140'); R(ctx, cx - 7, by - 12, 14, 3, '#a06850');
  },
  window(ctx, cx, by) {
    R(ctx, cx - 12, by - 46, 24, 42, '#3c3448'); R(ctx, cx - 9, by - 43, 18, 36, '#8fa3cc');
    R(ctx, cx - 1, by - 43, 2, 36, '#3c3448'); R(ctx, cx - 9, by - 26, 18, 2, '#3c3448');
    P(ctx, [cx - 12, by - 46, cx - 6, by - 52, cx + 18, by - 52, cx + 12, by - 46], '#5a4c66');
    R(ctx, cx - 14, by - 4, 28, 3, '#5a4c66');
  },
  door(ctx, cx, by) {
    R(ctx, cx - 11, by - 40, 22, 40, '#554235'); R(ctx, cx - 8, by - 36, 16, 36, '#7a5c40');
    R(ctx, cx - 5, by - 32, 10, 12, 'rgba(0,0,0,0.16)'); R(ctx, cx - 5, by - 16, 10, 12, 'rgba(0,0,0,0.16)');
    C(ctx, cx + 5, by - 18, 2, '#d8b96a');
  },
  shelf(ctx, cx, by, t, seed) {
    R(ctx, cx - 14, by - 74, 28, 74, '#4c382a'); R(ctx, cx - 15, by - 78, 30, 4, '#6d5540');
    P(ctx, [cx - 15, by - 78, cx - 9, by - 84, cx + 21, by - 84, cx + 15, by - 78], '#8a6d52');
    const rnd = mulberry32(seed);
    const cols = ['#8a4a56', '#4a6a8a', '#6a7a4a', '#8a7a4a', '#5a4a7a'];
    for (let row = 0; row < 4; row++) {
      const shelfY = by - 12 - row * 15;
      let bx = cx - 12;
      while (bx < cx + 11) { const bw = 3 + rnd() * 2; R(ctx, bx, shelfY - 10, bw, 10, cols[Math.floor(rnd() * cols.length)]); bx += bw + 1; }
      R(ctx, cx - 14, shelfY, 28, 2, '#2e2119');
    }
  },
  pedestal(ctx, cx, by) {
    boxTop(ctx, cx, by, 18, 18, '#6b6472', '#9890a0'); R(ctx, cx - 11, by - 21, 22, 3, '#8a8292');
    C(ctx, cx, by - 26, 8, 'rgba(141,123,255,0.20)'); C(ctx, cx, by - 26, 3.5, '#9d8bff');
  },
  statue(ctx, cx, by) {
    boxTop(ctx, cx, by, 22, 14, '#6b6472', '#9890a0');
    P(ctx, [cx - 7, by - 14, cx + 7, by - 14, cx + 5, by - 52, cx - 5, by - 52], '#9a94a4');
    C(ctx, cx, by - 58, 6, '#a8a2b2');
    line(ctx, cx + 5, by - 46, cx + 13, by - 56, '#9a94a4', 3); line(ctx, cx - 5, by - 46, cx - 12, by - 54, '#8a8494', 3);
    P(ctx, [cx - 6, by - 62, cx + 6, by - 62, cx + 4, by - 66, cx - 4, by - 66], '#b0aabd');
  },
  board(ctx, cx, by) {
    line(ctx, cx - 12, by - 20, cx - 8, by, '#3a2c20', 3); line(ctx, cx + 12, by - 20, cx + 8, by, '#3a2c20', 3);
    R(ctx, cx - 14, by - 52, 28, 32, '#2e3448'); R(ctx, cx - 11, by - 49, 22, 26, '#3d465e');
    P(ctx, [cx - 14, by - 52, cx - 8, by - 58, cx + 20, by - 58, cx + 14, by - 52], '#4a546e');
    ctx.beginPath(); ctx.moveTo(cx - 8, by - 28); ctx.lineTo(cx - 3, by - 40); ctx.lineTo(cx + 2, by - 34); ctx.lineTo(cx + 8, by - 44);
    ctx.strokeStyle = '#d86a7a'; ctx.lineWidth = 1.6; ctx.stroke();
  },
  projector(ctx, cx, by) {
    line(ctx, cx - 9, by - 14, cx - 12, by, '#2c2c34', 2); line(ctx, cx + 9, by - 14, cx + 12, by, '#2c2c34', 2); line(ctx, cx, by - 14, cx, by, '#2c2c34', 2);
    R(ctx, cx - 8, by - 27, 16, 11, '#3a3f4e'); C(ctx, cx + 9, by - 21, 3, '#cfe0ff');
    P(ctx, [cx + 11, by - 24, cx + 30, by - 34, cx + 30, by - 10, cx + 11, by - 18], 'rgba(255,240,200,0.14)');
  },
  papers(ctx, cx, by, t, seed) {
    const rnd = mulberry32(seed);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(cx + (rnd() - 0.5) * 14, by - 3 - i * 2); ctx.rotate((rnd() - 0.5) * 0.6);
      R(ctx, -8, -3, 16, 5, i % 2 ? '#d8d2c4' : '#c9c2b2'); ctx.restore();
    }
  },
  chair(ctx, cx, by) {
    R(ctx, cx - 9, by - 30, 3, 18, '#5d4230'); R(ctx, cx + 6, by - 30, 3, 18, '#5d4230'); R(ctx, cx - 10, by - 30, 20, 4, '#6d4c36');
    R(ctx, cx - 10, by - 14, 20, 4, '#7a5a40');
    R(ctx, cx - 8, by - 10, 3, 10, '#4a3324'); R(ctx, cx + 5, by - 10, 3, 10, '#4a3324');
  },
  bench(ctx, cx, by) {
    R(ctx, cx - 13, by - 26, 3, 16, '#4a3324'); R(ctx, cx + 10, by - 26, 3, 16, '#4a3324');
    R(ctx, cx - 15, by - 27, 30, 3, '#7a5a40'); R(ctx, cx - 15, by - 20, 30, 3, '#6d4c36'); R(ctx, cx - 15, by - 12, 30, 4, '#8a6647');
    R(ctx, cx - 12, by - 8, 3, 8, '#3d2a1e'); R(ctx, cx + 9, by - 8, 3, 8, '#3d2a1e');
  },
  sofa(ctx, cx, by) {
    R(ctx, cx - 15, by - 28, 30, 16, '#5d4258'); boxTop(ctx, cx, by, 30, 12, '#73506a', '#8a657e');
    R(ctx, cx - 16, by - 20, 5, 20, '#66465e'); R(ctx, cx + 11, by - 20, 5, 20, '#66465e');
    line(ctx, cx, by - 24, cx, by - 13, 'rgba(20,8,16,0.4)', 2);
  },
  lamp(ctx, cx, by) {
    C(ctx, cx, by - 24, 13, 'rgba(255,200,120,0.16)'); R(ctx, cx - 5, by - 2, 10, 2, '#3a3f4e');
    line(ctx, cx, by - 2, cx, by - 24, '#3a3f4e', 3);
    P(ctx, [cx - 8, by - 30, cx + 8, by - 30, cx + 5, by - 20, cx - 5, by - 20], '#2e3448'); C(ctx, cx, by - 20, 3, '#ffd88a');
  },
  crane(ctx, cx, by, t) {
    const top = by - 84;
    line(ctx, cx - 8, by, cx - 8, top, '#24202c', 3); line(ctx, cx + 2, by, cx + 2, top, '#24202c', 3);
    for (let yy = by - 12; yy > top; yy -= 12) line(ctx, cx - 8, yy, cx + 2, yy - 8, '#24202c', 1.6);
    line(ctx, cx - 12, top, cx + 28, top, '#24202c', 3);
    P(ctx, [cx - 12, top, cx - 6, top - 5, cx + 28, top - 5, cx + 28, top], '#3d3648');
    line(ctx, cx - 3, by - 94, cx - 12, top, '#24202c', 2); line(ctx, cx - 3, by - 94, cx + 28, top, '#24202c', 2);
    line(ctx, cx + 18, top, cx + 18, by - 52, 'rgba(20,16,28,0.8)', 1.6);
    R(ctx, cx + 15, by - 52, 6, 5, '#4a4256'); R(ctx, cx - 12, by - 5, 20, 5, '#3a3544');
    C(ctx, cx + 28, top, 2.5, Math.sin(t * 2.4) > 0 ? '#ff5a5a' : '#7a2a33');
  },
  scaffold(ctx, cx, by) {
    line(ctx, cx - 13, by, cx - 13, by - 72, '#4a4256', 3); line(ctx, cx + 13, by, cx + 13, by - 72, '#4a4256', 3);
    for (const lvl of [by - 24, by - 48, by - 72]) R(ctx, cx - 16, lvl, 32, 3, '#7a6248');
    P(ctx, [cx - 16, by - 72, cx - 10, by - 78, cx + 22, by - 78, cx + 16, by - 72], '#9a7c5c');
    line(ctx, cx - 13, by - 24, cx + 13, by - 48, 'rgba(74,66,86,0.7)', 2); line(ctx, cx + 13, by - 24, cx - 13, by - 48, 'rgba(74,66,86,0.7)', 2);
    line(ctx, cx - 13, by - 48, cx + 13, by - 72, 'rgba(74,66,86,0.7)', 2);
  },
  fence(ctx, cx, by) {
    for (const px of [cx - 14, cx - 1, cx + 11]) R(ctx, px, by - 20, 4, 20, '#6d5540');
    R(ctx, cx - 16, by - 17, 32, 3, '#8a6a4c'); R(ctx, cx - 16, by - 9, 32, 3, '#7a5c40');
  },
  tree(ctx, cx, by, t, seed) {
    const rnd = mulberry32(seed);
    P(ctx, [cx - 3, by, cx + 3, by, cx + 2, by - 40, cx - 2, by - 40], '#5a4030');
    line(ctx, cx, by - 32, cx - 11, by - 46, '#5a4030', 2); line(ctx, cx, by - 35, cx + 12, by - 48, '#5a4030', 2);
    const cols = ['#4c6b3f', '#5d7d4a', '#425e3a', '#6b7d44'];
    for (let i = 0; i < 6; i++) C(ctx, cx + (rnd() - 0.5) * 26, by - 56 - rnd() * 20, 8 + rnd() * 5, cols[i % 4]);
    C(ctx, cx - 4, by - 72, 7, 'rgba(190,220,150,0.35)');
  },
  bookpile(ctx, cx, by, t, seed) {
    const rnd = mulberry32(seed);
    const cols = ['#8a4a56', '#4a6a8a', '#6a7a4a', '#8a7a4a'];
    for (let i = 0; i < 4; i++) {
      const w = 26 - i * 3;
      const x = cx - w / 2 + (rnd() - 0.5) * 4;
      R(ctx, x, by - 6 - i * 6, w, 5, cols[i % 4]); R(ctx, x + 2, by - 5 - i * 6, w - 5, 1.6, 'rgba(255,240,210,0.5)');
    }
  },
  pillar(ctx, cx, by) {
    R(ctx, cx - 10, by - 5, 20, 5, '#7d7684'); R(ctx, cx - 7, by - 68, 14, 63, '#8d8694');
    line(ctx, cx - 3, by - 66, cx - 3, by - 7, 'rgba(40,36,48,0.5)', 1.6); line(ctx, cx + 3, by - 66, cx + 3, by - 7, 'rgba(40,36,48,0.5)', 1.6);
    R(ctx, cx - 10, by - 73, 20, 5, '#9a93a2');
    P(ctx, [cx - 10, by - 73, cx - 4, by - 79, cx + 16, by - 79, cx + 10, by - 73], '#b0aabd');
  },
  rugbook(ctx, cx, by) {
    ctx.beginPath(); ctx.ellipse(cx, by - 2, 16, 5, 0, 0, TAU); ctx.fillStyle = '#7d3b4c'; ctx.fill();
    R(ctx, cx - 11, by - 10, 22, 6, '#5d2e3e');
    R(ctx, cx - 10, by - 9, 9, 4, '#e6ddc8'); R(ctx, cx + 1, by - 9, 9, 4, '#ddd2ba');
  },
};

function drawProp(ctx, prop, cx, by, t, seed) {
  (PROP_PAINTERS[prop] ?? drawCrate)(ctx, cx, by, t, seed);
}

function drawFigure(ctx, cx, feetY) {
  P(ctx, [cx - 7, feetY, cx - 5, feetY - 18, cx + 5, feetY - 18, cx + 7, feetY], '#4a3d63');
  C(ctx, cx, feetY - 23, 5, '#e0bfa8');
  P(ctx, [cx - 5, feetY - 24, cx + 5, feetY - 24, cx + 3, feetY - 29, cx - 3, feetY - 29], '#3a2c22');
}

// --- theme backdrop / particle helpers (positions seeded, no per-frame randomness) ---

function drawEclipse(ctx, cx, cy, t) {
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 115);
  glow.addColorStop(0, 'rgba(130,105,255,0.32)'); glow.addColorStop(1, 'rgba(130,105,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(cx - 115, cy - 115, 230, 230);
  for (let i = 0; i < 3; i++) {
    const start = t * 0.07 * (i + 1) + i * 1.3;
    ctx.beginPath(); ctx.arc(cx, cy, 54 + i * 7, start, start + 2.1);
    ctx.strokeStyle = `rgba(205,185,255,${0.55 - i * 0.14})`; ctx.lineWidth = 3 - i * 0.7; ctx.stroke();
  }
  C(ctx, cx, cy, 44, '#04020e');
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, TAU); ctx.strokeStyle = 'rgba(224,204,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawDust(ctx, x, y, w, h, t, seed, count, color) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const ox = rnd() * w; const oy = rnd() * h; const speed = 3 + rnd() * 7; const phase = rnd() * TAU;
    ctx.globalAlpha = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + phase));
    ctx.fillStyle = color; ctx.fillRect(x + ox, y + ((oy + t * speed) % h), 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawShafts(ctx, x, y, w, h, seed) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < 4; i++) {
    const sx = x + w * (0.12 + i * 0.22) + (rnd() - 0.5) * w * 0.05;
    const drift = w * (0.03 + rnd() * 0.06);
    const grad = ctx.createLinearGradient(sx, y, sx, y + h * 0.85);
    grad.addColorStop(0, 'rgba(255,226,175,0.13)'); grad.addColorStop(1, 'rgba(255,226,175,0)');
    P(ctx, [sx, y, sx + w * 0.015, y, sx + w * 0.09 + drift, y + h * 0.85, sx + drift, y + h * 0.85], grad);
  }
}

function drawLeaves(ctx, x, y, w, h, t) {
  const rnd = mulberry32(4242);
  const cols = ['#9a5b3a', '#b17a45', '#6d8a4a', '#8c4a52'];
  for (let i = 0; i < 18; i++) {
    const bx = rnd() * w; const by = rnd() * h; const speed = 14 + rnd() * 20; const phase = rnd() * TAU; const size = 2 + rnd() * 3;
    ctx.save(); ctx.translate(x + bx + Math.sin(t * 0.9 + phase) * 10, y + ((by + t * speed) % (h + 20)) - 10);
    ctx.rotate(t * 0.6 + phase); ctx.globalAlpha = 0.55; ctx.fillStyle = cols[i % 4];
    ctx.fillRect(-size, -size * 0.4, size * 2, size * 0.8); ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawFallback(ctx, map, key, player, T, time, vw, vh, tileAt, normDir) {
  const th = THEMES[key];
  R(ctx, 0, 0, vw, vh, th.bg);
  if (!map?.grid?.length) return;

  const rows = map.grid.length;
  const cols = map.grid.reduce((max, row) => Math.max(max, row?.length ?? 0), 0);
  const mapW = cols * T;
  const mapH = rows * T;
  const camX = Math.round(mapW <= vw ? (mapW - vw) / 2 : clamp(player.px - vw / 2, 0, Math.max(0, mapW - vw)));
  const camY = Math.round(mapH <= vh ? (mapH - vh) / 2 : clamp(player.py - vh / 2, 0, Math.max(0, mapH - vh)));

  ctx.save();
  ctx.translate(-camX, -camY);

  const tx0 = Math.max(0, Math.floor(camX / T) - 1);
  const ty0 = Math.max(0, Math.floor(camY / T) - 1);
  const tx1 = Math.min(cols - 1, Math.ceil((camX + vw) / T));
  const ty1 = Math.min(rows - 1, Math.ceil((camY + vh) / T));
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const ch = tileAt(map, tx, ty);
      const x = tx * T;
      const y = ty * T;
      if (ch === '#') {
        // Full-height front face (~1 tile above the floor line) + lighter top cap.
        R(ctx, x, y - 20, T, T + 20, th.wall); R(ctx, x, y - 28, T, 8, th.wallTop);
        R(ctx, x, y - 20, T, 3, 'rgba(255,255,255,0.10)'); R(ctx, x, y + 10, T, 2, 'rgba(0,0,0,0.16)');
        R(ctx, x, y + T - 5, T, 5, 'rgba(0,0,0,0.28)');
        continue;
      }
      const even = (tx + ty) % 2 === 0;
      let base = even ? th.floorA : th.floorB;
      if (ch === 'G') base = even ? th.grass : th.grassB;
      else if (ch === 'P') base = th.path;
      else if (ch === ',') base = th.rug;
      else if (ch === 'D') base = th.door;
      else if (ch === '~') base = th.void;
      R(ctx, x, y, T, T, base);
      if ((key === 'street' || key === 'library') && tileAt(map, tx, ty - 1) === '#') R(ctx, x, y, T, 5, 'rgba(0,0,0,0.22)');
      if (ch === ',' || ch === 'D') {
        ctx.strokeStyle = ch === ',' ? 'rgba(255,235,200,0.35)' : 'rgba(0,0,0,0.30)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, T - 8, T - 8);
        if (ch === 'D') R(ctx, x + 6, y + 14, T - 12, 3, 'rgba(0,0,0,0.18)');
      } else if (ch === 'G') {
        const rnd = mulberry32(hash2(tx, ty));
        ctx.strokeStyle = 'rgba(10,30,12,0.35)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          const gx = x + 6 + rnd() * 20;
          ctx.beginPath(); ctx.moveTo(gx, y + 24); ctx.lineTo(gx + 2, y + 17); ctx.stroke();
        }
      } else if (ch === '~') {
        const rnd = mulberry32(hash2(tx, ty) ^ 0x9e37);
        if (rnd() < 0.4) C(ctx, x + 8 + rnd() * 16, y + 8 + rnd() * 16, 1.5, 'rgba(180,170,255,0.5)');
      }
    }
  }

  if (key === 'void') {
    drawEclipse(ctx, mapW / 2, 64, time);
    drawDust(ctx, camX, camY, vw, vh, time, 9917, 46, '#cfc8ff');
  } else if (key === 'library') {
    drawShafts(ctx, camX, camY, vw, vh, 777);
    drawDust(ctx, camX, camY, vw, vh, time, 5150, 18, '#ffe2af');
  }

  const items = [];
  for (const entity of map.entities ?? []) {
    if (!entity || !Number.isFinite(entity.x) || !Number.isFinite(entity.y)) continue;
    const cx = entity.x * T + T / 2;
    if (entity.kind === 'npc' && entity.sprite) {
      const feetY = entity.y * T + T / 2;
      const dir = normDir(entity.dir);
      const scale = spriteScale(entity.sprite);
      const phase = ((entity.x * 31 + entity.y * 17) % 628) / 100;
      items.push({
        y: feetY,
        fn: () => {
          shadow(ctx, cx, feetY, 10);
          const bobY = feetY + Math.sin(time * 2 + phase) * 1.5;
          drawSprite(ctx, entity.sprite, dir, 0, cx, bobY, scale);
        },
      });
    } else if (entity.prop || entity.kind === 'object') {
      const by = (entity.y + 1) * T;
      const seed = hash2(entity.x, entity.y);
      items.push({
        y: by,
        fn: () => {
          shadow(ctx, cx, by, 13);
          if (TALL_PROPS.has(entity.prop)) tallShadow(ctx, cx, by);
          drawProp(ctx, entity.prop, cx, by, time, seed);
        },
      });
    } else if (entity.kind === 'npc') {
      const feetY = entity.y * T + T / 2;
      const phase = ((entity.x * 31 + entity.y * 17) % 628) / 100;
      items.push({
        y: feetY,
        fn: () => {
          shadow(ctx, cx, feetY, 10);
          drawFigure(ctx, cx, feetY + Math.sin(time * 2 + phase) * 1.5);
        },
      });
    }
  }
  items.push({
    y: player.py,
    fn: () => {
      shadow(ctx, player.px, player.py, 11);
      drawSprite(ctx, 'malady', player.dir, player.frame, player.px, player.py, 2);
    },
  });
  items.sort((a, b) => a.y - b.y);
  for (const item of items) item.fn();

  if (key === 'park') drawLeaves(ctx, camX, camY, vw, vh, time);
  ctx.restore();
  return { x:camX, y:camY };
}
