import Phaser from 'phaser';
import { GameScene } from './GameScene';
import { telemetry } from './telemetry';

export function startGame(parent: HTMLElement): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, backgroundColor: '#0b0f19', pixelArt: true, roundPixels: true,
    scale: { mode: Phaser.Scale.RESIZE, width: parent.clientWidth || 800, height: parent.clientHeight || 600 },
    scene: [GameScene], input: { activePointers: 3 },
  });
  // Read-only inspection hook for automated tests (does not allow writing game state)
  (window as unknown as Record<string, unknown>).__ROKA__ = { getState: () => ({ ...telemetry }) };
  return game;
}
