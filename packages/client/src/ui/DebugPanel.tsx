import { useEffect, useState } from 'react';
import { telemetry } from '../game/telemetry';
import { BUILD_VERSION } from '../version';

const na = (v: number | string | null, unit = '') => (v === null || v === undefined ? 'N/A' : `${v}${unit}`);
function memory(): string {
  const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  return m ? `${(m.usedJSHeapSize / 1048576).toFixed(1)} MB` : 'N/A';
}

// Display only. No setters for Gold/EXP/HP or any game result exist in the client.
export function DebugPanel() {
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(n => n + 1), 250); return () => clearInterval(i); }, []);
  const t = telemetry;
  const rows: [string, string][] = [
    ['Build', BUILD_VERSION], ['FPS', na(t.fps)], ['Frame time', na(t.frameMs, ' ms')], ['Memory', memory()],
    ['Ping', na(t.ping, ' ms')], ['Server tick', na(t.tickRate, ' Hz')], ['Map ID', t.mapId],
    ['Position', `${t.x}, ${t.y}`], ['Chunk', t.chunk], ['Loaded chunks', na(t.loadedChunks)],
    ['Visible entities', na(t.visibleEntities)], ['Nearby players', na(t.nearbyPlayers)], ['Monsters', na(t.monsters)], ['Network', t.network],
  ];
  return (
    <div data-testid="debug-panel" style={{ position: 'absolute', top: 6, left: 6, background: '#000b', color: '#9fffa8', font: '12px/1.45 monospace', padding: '6px 8px', borderRadius: 4, pointerEvents: 'none', minWidth: 190 }}>
      {rows.map(([k, v]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span style={{ opacity: .7 }}>{k}</span><span>{v}</span></div>)}
    </div>
  );
}
