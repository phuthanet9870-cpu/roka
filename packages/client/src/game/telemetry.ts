// Read-only measured values for the Debug Panel. The client cannot write game results here.
export interface Telemetry {
  fps: number | null; frameMs: number | null; mapId: string; x: number; y: number;
  chunk: string; loadedChunks: number | null; visibleEntities: number | null;
  nearbyPlayers: number | null; monsters: number | null; ping: number | null; tickRate: number | null;
  network: string; ready: boolean;
}
export const telemetry: Telemetry = {
  fps: null, frameMs: null, mapId: 'N/A', x: 0, y: 0, chunk: 'N/A', loadedChunks: null,
  visibleEntities: null, nearbyPlayers: null, monsters: null, ping: null, tickRate: null,
  network: 'N/A', ready: false,
};
