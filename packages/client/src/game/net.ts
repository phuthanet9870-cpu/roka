// Network abstraction. v0.1.0 only has OfflineAdapter. v0.2.0 adds ColyseusAdapter with the same interface.
export interface PlayerSnapshot { id: string; x: number; y: number }
export interface NetworkAdapter {
  readonly kind: 'offline' | 'colyseus';
  connect(): Promise<void>;
  sendMove(x: number, y: number): void;      // client intent; server will be authoritative in v0.2.0
  onRemotePlayers(cb: (players: PlayerSnapshot[]) => void): void;
  getPing(): number | null;                  // null = not measurable
  getTickRate(): number | null;
  disconnect(): void;
}
export class OfflineAdapter implements NetworkAdapter {
  readonly kind = 'offline' as const;
  async connect() {}
  sendMove() {}
  onRemotePlayers() {} // no remote players: never faked
  getPing() { return null; }
  getTickRate() { return null; }
  disconnect() {}
}
