import Phaser from 'phaser';
import { CHUNK, MAP_H, MAP_W, TILE, WorldMap, chunkOf, dir8, generateMap, moveWithCollision, wantedChunks } from './mapgen';
import { makeTextures } from './textures';
import { telemetry } from './telemetry';
import { touchInput } from './input';
import { NetworkAdapter, OfflineAdapter } from './net';

const SPEED = 90;   // px/s
export const ZOOM = 3;

export class GameScene extends Phaser.Scene {
  private map!: WorldMap;
  private player!: Phaser.GameObjects.Sprite;
  private marker!: Phaser.GameObjects.Image;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private target: { x: number; y: number } | null = null;
  private chunks = new Map<string, Phaser.Tilemaps.Tilemap>();
  private net: NetworkAdapter = new OfflineAdapter();
  private walkT = 0;
  private facing = 0;
  private lastSample = 0;

  constructor() { super('Game'); }

  create() {
    makeTextures(this);
    this.map = generateMap();
    this.player = this.add.sprite(this.map.spawn.x, this.map.spawn.y, 'player', 0).setDepth(10);
    this.marker = this.add.image(0, 0, 'marker').setVisible(false).setDepth(5);
    const cam = this.cameras.main;
    cam.setZoom(ZOOM).setRoundPixels(true).startFollow(this.player, true, 0.15, 0.15);
    cam.setBounds(0, 0, MAP_W * TILE, MAP_H * TILE);
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as Record<string, Phaser.Input.Keyboard.Key>;
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (touchInput.active) return;
      const w = cam.getWorldPoint(p.x, p.y);
      this.target = { x: w.x, y: w.y };
      this.marker.setPosition(w.x, w.y).setVisible(true);
    });
    void this.net.connect();
    this.updateChunks();
    telemetry.mapId = 'TEST_FIELD_01';
    telemetry.network = 'Offline (Preview - no server)';
    telemetry.ready = true;
    this.events.once('shutdown', () => { this.chunks.forEach(t => t.destroy()); this.chunks.clear(); this.net.disconnect(); telemetry.ready = false; });
  }

  private updateChunks() {
    const { cx, cy } = chunkOf(this.player.x, this.player.y);
    const want = new Set(wantedChunks(cx, cy, 1));
    for (const [k, tm] of this.chunks) if (!want.has(k)) { tm.destroy(); this.chunks.delete(k); }  // unload
    for (const k of want) if (!this.chunks.has(k)) this.loadChunk(k);                              // load
    telemetry.chunk = `${cx},${cy}`;
    telemetry.loadedChunks = this.chunks.size;
  }

  private loadChunk(key: string) {
    const [cx, cy] = key.split(',').map(Number);
    const data: number[][] = [];
    for (let y = 0; y < CHUNK; y++) { const row: number[] = []; for (let x = 0; x < CHUNK; x++) row.push(this.map.tiles[(cy * CHUNK + y) * MAP_W + cx * CHUNK + x]); data.push(row); }
    const tm = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const ts = tm.addTilesetImage('tiles', 'tiles', TILE, TILE, 1, 2)!;
    tm.createLayer(0, ts, cx * CHUNK * TILE, cy * CHUNK * TILE)!.setDepth(0);
    this.chunks.set(key, tm);
  }

  update(time: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    const k = this.keys;
    let ax = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    let ay = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    if (ax || ay) this.target = null, this.marker.setVisible(false);
    if (!ax && !ay && touchInput.active) { ax = touchInput.ax; ay = touchInput.ay; this.target = null; }
    if (!ax && !ay && this.target) {
      const dx = this.target.x - this.player.x, dy = this.target.y - this.player.y;
      if (Math.hypot(dx, dy) < 3) { this.target = null; this.marker.setVisible(false); } else { ax = dx; ay = dy; }
    }
    const d = this.target && !(k.D.isDown || k.A.isDown || k.W.isDown || k.S.isDown)
      ? (() => { const l = Math.hypot(ax, ay); return { x: ax / l, y: ay / l }; })()   // click-to-move: free angle
      : dir8(ax, ay);                                                                   // keyboard / joystick: 8 directions
    const moving = d.x !== 0 || d.y !== 0;
    if (moving) {
      const before = { x: this.player.x, y: this.player.y };
      const r = moveWithCollision(this.map, before.x, before.y, d.x * SPEED * dt, d.y * SPEED * dt);
      this.player.setPosition(r.x, r.y);
      if (this.target && r.x === before.x && r.y === before.y) { this.target = null; this.marker.setVisible(false); } // blocked
      this.facing = Math.abs(d.x) > Math.abs(d.y) ? 2 : d.y < 0 ? 1 : 0;
      this.player.setFlipX(d.x < 0 && this.facing === 2);
      this.walkT += dt * 8;
      this.net.sendMove(r.x, r.y);
    } else this.walkT = 0;
    this.player.setFrame(this.facing * 2 + (moving ? Math.floor(this.walkT) % 2 : 0));
    this.player.setDepth(10 + this.player.y / 10000);

    const { cx, cy } = chunkOf(this.player.x, this.player.y);
    if (`${cx},${cy}` !== telemetry.chunk) this.updateChunks();
    telemetry.x = Math.round(this.player.x); telemetry.y = Math.round(this.player.y);

    if (time - this.lastSample > 250) {
      this.lastSample = time;
      const loop = this.game.loop;
      telemetry.fps = Math.round(loop.actualFps); telemetry.frameMs = Math.round(loop.delta * 10) / 10;
      telemetry.visibleEntities = 1; // player only; no NPC/monsters exist in v0.1.0
      telemetry.nearbyPlayers = null; telemetry.monsters = null; // no such systems yet -> N/A (never faked)
      telemetry.ping = this.net.getPing(); telemetry.tickRate = this.net.getTickRate();
    }
  }
}

