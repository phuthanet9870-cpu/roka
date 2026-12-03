// Deterministic test-map generator + collision. Pure functions (unit tested).
export const TILE = 16;
export const MAP_W = 160;
export const MAP_H = 160;
export const CHUNK = 32; // tiles per chunk side
export const CHUNKS_X = MAP_W / CHUNK;
export const CHUNKS_Y = MAP_H / CHUNK;

export enum T { Grass = 0, Grass2 = 1, Water = 2, Tree = 3, Stone = 4, Path = 5, Sand = 6 }
const SOLID = new Set<number>([T.Water, T.Tree, T.Stone]);
export const isSolidTile = (t: number) => SOLID.has(t);

function hash(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  const u = s(xf), v = s(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export interface WorldMap { w: number; h: number; tiles: Uint8Array; spawn: { x: number; y: number } }

export function generateMap(seed = 1337): WorldMap {
  const tiles = new Uint8Array(MAP_W * MAP_H);
  const cx = MAP_W / 2, cy = MAP_H / 2;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const n = vnoise(x / 14, y / 14, seed) * 0.65 + vnoise(x / 5, y / 5, seed + 7) * 0.35;
    let t: number = hash(x, y, seed + 3) < 0.18 ? T.Grass2 : T.Grass;
    if (n < 0.34) t = T.Water;
    else if (n < 0.4) t = T.Sand;
    else if (n > 0.66 && hash(x, y, seed + 11) < 0.55) t = T.Tree;
    const edge = Math.min(x, y, MAP_W - 1 - x, MAP_H - 1 - y);
    if (edge < 2) t = T.Water;
    else if (edge < 4 && t !== T.Water) t = T.Tree;
    tiles[y * MAP_W + x] = t;
  }
  // clear spawn plaza + paths
  for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 8; x <= cx + 8; x++) tiles[y * MAP_W + x] = T.Grass;
  for (let i = 4; i < MAP_W - 4; i++) { tiles[cy * MAP_W + i] = T.Path; tiles[i * MAP_W + cx] = T.Path; }
  // stone ruin with a gap (collision test area)
  const rx = cx + 12, ry = cy - 12;
  for (let i = 0; i < 12; i++) for (const [x, y] of [[rx + i, ry], [rx + i, ry + 9], [rx, ry + i % 10], [rx + 11, ry + i % 10]]) {
    if (!(y === ry + 9 && (x === rx + 5 || x === rx + 6))) tiles[y * MAP_W + x] = T.Stone;
  }
  return { w: MAP_W, h: MAP_H, tiles, spawn: { x: cx * TILE + TILE / 2, y: (cy + 2) * TILE + TILE / 2 } };
}

export const tileAt = (m: WorldMap, tx: number, ty: number): number =>
  tx < 0 || ty < 0 || tx >= m.w || ty >= m.h ? T.Water : m.tiles[ty * m.w + tx];

function boxBlocked(m: WorldMap, x: number, y: number, r: number): boolean {
  const x0 = Math.floor((x - r) / TILE), x1 = Math.floor((x + r) / TILE);
  const y0 = Math.floor((y - r) / TILE), y1 = Math.floor((y + r) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (isSolidTile(tileAt(m, tx, ty))) return true;
  return false;
}

/** Axis-separated move so the player slides along walls. */
export function moveWithCollision(m: WorldMap, x: number, y: number, dx: number, dy: number, r = 5) {
  let nx = x, ny = y;
  if (dx !== 0 && !boxBlocked(m, x + dx, y, r)) nx = x + dx;
  if (dy !== 0 && !boxBlocked(m, nx, y + dy, r)) ny = y + dy;
  return { x: nx, y: ny };
}

export const chunkOf = (px: number, py: number) => ({
  cx: Math.min(CHUNKS_X - 1, Math.max(0, Math.floor(px / TILE / CHUNK))),
  cy: Math.min(CHUNKS_Y - 1, Math.max(0, Math.floor(py / TILE / CHUNK))),
});

/** Chunks within `radius` of the player's chunk (square). */
export function wantedChunks(cx: number, cy: number, radius = 1): string[] {
  const out: string[] = [];
  for (let y = Math.max(0, cy - radius); y <= Math.min(CHUNKS_Y - 1, cy + radius); y++)
    for (let x = Math.max(0, cx - radius); x <= Math.min(CHUNKS_X - 1, cx + radius); x++) out.push(`${x},${y}`);
  return out;
}

/** 8-direction unit vector from key/joystick axes. */
export function dir8(ax: number, ay: number): { x: number; y: number } {
  const sx = Math.abs(ax) < 0.25 ? 0 : Math.sign(ax), sy = Math.abs(ay) < 0.25 ? 0 : Math.sign(ay);
  const l = Math.hypot(sx, sy);
  return l === 0 ? { x: 0, y: 0 } : { x: sx / l, y: sy / l };
}
