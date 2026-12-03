// ROKA P0-03: writes a minimal empty test room (no NPCs, mobs, doors, warps, quests) as the server and client map.
// Reuses one existing upstream ground tile (id 415, plain grass). Usage: node tools/roka/make-testroom.mjs [size]
import fs from 'node:fs';
import path from 'node:path';

let size = Number(process.argv[2] ?? 128),
    dir = path.resolve(import.meta.dirname, '../..'),
    version = 1,
    GRASS = 415,
    tilesets = JSON.parse(fs.readFileSync(path.join(dir, 'client/data/maps/map.json'), 'utf8')).tilesets;

let server = {
    version, width: size, height: size, tileSize: 16,
    data: Array.from({ length: size * size }, () => GRASS),
    collisions: [],
    areas: Object.fromEntries(['signs', 'music', 'minigame', 'warps', 'doors', 'chest', 'chests', 'pvp', 'overlay', 'camera', 'lights', 'dynamic', 'area names'].map((k) => [k, []])),
    plateau: {}, high: [], objects: [], cursors: {}, entities: {}
};
// Map edges: the server treats out-of-bounds tiles as collisions.

let client = { width: size, height: size, tileSize: 16, version, high: [], tilesets, animations: {} };
fs.writeFileSync(path.join(dir, 'server/data/map/world.json'), JSON.stringify(server));
fs.writeFileSync(path.join(dir, 'client/data/maps/map.json'), JSON.stringify(client));
console.log('wrote test room', size, 'x', size);
