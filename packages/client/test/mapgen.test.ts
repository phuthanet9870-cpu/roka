import { describe, expect, it } from 'vitest';
import { CHUNK, MAP_H, MAP_W, T, TILE, chunkOf, dir8, generateMap, isSolidTile, moveWithCollision, tileAt, wantedChunks } from '../src/game/mapgen';

describe('mapgen', () => {
  const m = generateMap();
  it('is deterministic', () => expect(Buffer.from(generateMap().tiles).equals(Buffer.from(m.tiles))).toBe(true));
  it('has correct size', () => expect(m.tiles.length).toBe(MAP_W * MAP_H));
  it('spawn is walkable', () => expect(isSolidTile(tileAt(m, Math.floor(m.spawn.x / TILE), Math.floor(m.spawn.y / TILE)))).toBe(false));
  it('out of bounds is solid', () => expect(isSolidTile(tileAt(m, -1, 5))).toBe(true));
  it('has mixed terrain', () => { const s = new Set(m.tiles); for (const t of [T.Grass, T.Water, T.Tree, T.Stone, T.Path]) expect(s.has(t)).toBe(true); });
});
describe('collision', () => {
  const m = generateMap();
  it('free move works', () => { const r = moveWithCollision(m, m.spawn.x, m.spawn.y, 1, 0); expect(r.x).toBe(m.spawn.x + 1); });
  it('cannot walk into solid tile', () => {
    let x = m.spawn.x; const y = m.spawn.y;
    for (let i = 0; i < 5000; i++) x = moveWithCollision(m, x, y, 2, 0).x;
    expect(isSolidTile(tileAt(m, Math.floor((x + 5) / TILE), Math.floor(y / TILE)))).toBe(false);
    expect(x).toBeLessThan(MAP_W * TILE);
  });
  it('slides along a wall on the free axis', () => {
    const wx = 10 * TILE, wy = 10 * TILE;
    const mm = { ...m, tiles: new Uint8Array(m.tiles) }; mm.tiles[10 * MAP_W + 11] = T.Stone;
    const r = moveWithCollision(mm, wx + 8, wy + 8, 6, 3);
    expect(r.x).toBe(wx + 8); expect(r.y).toBe(wy + 11);
  });
});
describe('chunks & input', () => {
  it('chunkOf', () => expect(chunkOf(CHUNK * TILE + 1, 0)).toEqual({ cx: 1, cy: 0 }));
  it('wantedChunks corner = 4, centre = 9', () => { expect(wantedChunks(0, 0).length).toBe(4); expect(wantedChunks(2, 2).length).toBe(9); });
  it('dir8 normalises diagonals', () => { const d = dir8(1, 1); expect(Math.hypot(d.x, d.y)).toBeCloseTo(1); expect(dir8(0.1, 0)).toEqual({ x: 0, y: 0 }); });
});
