// ROKA P0-03: writes a minimal empty test room (no NPCs, mobs, doors, warps, quests) as the server and client map.
// Reuses one existing upstream ground tile (id 415, plain grass). Usage: node tools/roka/make-testroom.mjs [size]
import fs from 'node:fs';
import path from 'node:path';

let size = Number(process.argv[2] ?? 128),
    dir = path.resolve(import.meta.dirname, '../..'),
    version = 1, // replaced below by a hash of the tile layout so the server's region cache (server/cache) is regenerated when the room changes
    GRASS = 415,
    tilesets = JSON.parse(fs.readFileSync(path.join(dir, 'client/data/maps/map.json'), 'utf8')).tilesets;

let WATER = 403, ROCK = 9620, PAD = 4097,
    data = Array.from({ length: size * size }, () => GRASS),
    at = (x, y) => y * size + x,
    c = size / 2; // room centre (72,72 for size 144); the player spawns here
// P1-03 layout, relative to the centre: a lake east of spawn, rock pillars, a pair of portal pads.
for (let y = c - 3; y <= c + 2; y++) for (let x = c + 6; x <= c + 14; x++) data[at(x, y)] = WATER;
for (let [dx, dy] of [[-4, -3], [-4, 3], [3, -4], [2, 5], [-8, 0]]) data[at(c + dx, c + dy)] = [GRASS, ROCK];
let doors = [
    { id: 1, x: c - 6, y: c, width: 1, height: 1, destination: 2, orientation: 'r' },
    { id: 2, x: c + 2, y: c + 10, width: 1, height: 1, destination: 1, orientation: 'l' }
];
for (let d of doors) data[at(d.x, d.y)] = [GRASS, PAD];

let server = {
    version, width: size, height: size, tileSize: 16,
    data,
    collisions: [WATER, ROCK],
    areas: Object.fromEntries(['signs', 'music', 'minigame', 'warps', 'doors', 'chest', 'chests', 'pvp', 'overlay', 'camera', 'lights', 'dynamic', 'area names'].map((k) => [k, []])),
    plateau: {}, high: [], objects: [], cursors: {}, entities: {}
};
server.areas.doors = doors;
// Map edges: the server treats out-of-bounds tiles as collisions.

let client = { width: size, height: size, tileSize: 16, version, high: [], tilesets, animations: {} };
version = [...JSON.stringify([server.data, server.collisions, server.areas])].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7) % 2_000_000_000 + 2;
server.version = client.version = version;
fs.writeFileSync(path.join(dir, 'server/data/map/world.json'), JSON.stringify(server));
fs.writeFileSync(path.join(dir, 'client/data/maps/map.json'), JSON.stringify(client));
console.log('wrote test room', size, 'x', size);
