import Phaser from 'phaser';
import { T, TILE } from './mapgen';

const rnd = (s: number) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Procedural pixel-art tileset (no external assets). Tiles are extruded by 1px to avoid seams. */
export function makeTextures(scene: Phaser.Scene) {
  const n = 7, S = TILE + 2;
  const c = document.createElement('canvas'); c.width = S * n; c.height = S;
  const g = c.getContext('2d')!;
  const base: Record<number, string[]> = {
    [T.Grass]: ['#3f8f3a', '#46993f', '#38823a'], [T.Grass2]: ['#44963f', '#4fa646', '#3a8a3a'],
    [T.Water]: ['#2f6fd0', '#3a7be0', '#2860b8'], [T.Tree]: ['#3f8f3a', '#1f5a24', '#2c7a30'],
    [T.Stone]: ['#7b7f88', '#8b9099', '#696d76'], [T.Path]: ['#b08a5a', '#bd9766', '#a37d4f'], [T.Sand]: ['#e3d08f', '#ecdb9c', '#d6c27f'],
  };
  for (let t = 0; t < n; t++) {
    const r = rnd(t * 977 + 13), pal = base[t], ox = t * S + 1;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { g.fillStyle = pal[(r() * 3) | 0]; g.fillRect(ox + x, 1 + y, 1, 1); }
    if (t === T.Tree) {
      g.fillStyle = '#5a3a1a'; g.fillRect(ox + 7, 1 + 10, 3, 6);
      g.fillStyle = '#1a4a1e'; g.fillRect(ox + 2, 1 + 1, 12, 10);
      g.fillStyle = '#2f8a34'; g.fillRect(ox + 3, 1 + 2, 6, 4); g.fillRect(ox + 8, 1 + 5, 5, 4);
    }
    if (t === T.Stone) { g.fillStyle = '#4e525b'; g.fillRect(ox, 1 + 7, TILE, 1); g.fillRect(ox + 8, 1, 1, 7); g.fillRect(ox + 4, 1 + 8, 1, 8); }
    if (t === T.Water) { g.fillStyle = '#9cc4ff'; g.fillRect(ox + 3, 1 + 4, 4, 1); g.fillRect(ox + 9, 1 + 11, 4, 1); }
    // extrude edges
    g.drawImage(c, ox, 1, 1, TILE, ox - 1, 1, 1, TILE); g.drawImage(c, ox + TILE - 1, 1, 1, TILE, ox + TILE, 1, 1, TILE);
    g.drawImage(c, ox - 1, 1, S, 1, ox - 1, 0, S, 1); g.drawImage(c, ox - 1, TILE, S, 1, ox - 1, TILE + 1, S, 1);
  }
  scene.textures.addCanvas('tiles', c);

  // Player: 3 facings (down/up/side) x 2 walk frames, 16x16
  const pc = document.createElement('canvas'); pc.width = 16 * 6; pc.height = 16;
  const p = pc.getContext('2d')!;
  const px = (f: number, x: number, y: number, w: number, h: number, col: string) => { p.fillStyle = col; p.fillRect(f * 16 + x, y, w, h); };
  for (let facing = 0; facing < 3; facing++) for (let step = 0; step < 2; step++) {
    const f = facing * 2 + step;
    px(f, 4, 14, 8, 2, 'rgba(0,0,0,0.3)');
    px(f, 5, 7, 6, 6, '#c0392b');                       // tunic
    px(f, step ? 5 : 6, 12, 2, 3, '#2c3e50'); px(f, step ? 9 : 8, 12, 2, 3, '#2c3e50'); // legs
    px(f, 5, 1, 6, 6, '#f1c27d');                       // head
    px(f, 4, 0, 8, 3, '#4a2c0a');                       // hair
    if (facing === 0) { px(f, 6, 4, 1, 1, '#000'); px(f, 9, 4, 1, 1, '#000'); }
    if (facing === 2) { px(f, 9, 4, 1, 1, '#000'); px(f, 4, 3, 2, 3, '#4a2c0a'); }
    if (facing === 1) px(f, 4, 0, 8, 5, '#4a2c0a');
  }
  const tex = scene.textures.addCanvas('player', pc)!;
  for (let i = 0; i < 6; i++) tex.add(i, 0, i * 16, 0, 16, 16);

  const mk = document.createElement('canvas'); mk.width = mk.height = 16;
  const m = mk.getContext('2d')!; m.strokeStyle = '#ffe066'; m.lineWidth = 2; m.strokeRect(3, 3, 10, 10);
  scene.textures.addCanvas('marker', mk);
}
