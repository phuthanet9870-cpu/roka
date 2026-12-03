import { useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import { BUILD_NAME, BUILD_VERSION, NETWORK_MODE } from '../version';
import { startGame } from '../game/start';
import { DebugPanel } from './DebugPanel';
import { Joystick } from './Joystick';
import { telemetry } from '../game/telemetry';

const READY = ['หน้าเข้าสู่เกมทดสอบ (ไม่มีบัญชีจริง)', 'ฉาก 2D Pixel Art Top-down + Tilemap 160×160', 'เดิน 8 ทิศ (WASD/ลูกศร/Joystick) + คลิกเพื่อเดิน', 'Camera Follow', 'Collision (น้ำ/ต้นไม้/กำแพงหิน)', 'Chunk Load/Unload ในแมพ (32×32 tile, รัศมี 1)', 'Debug Panel (F3)', 'ควบคุมบนมือถือ'];
const NOT_READY = ['Multiplayer จริง (Colyseus) — v0.2.0', 'Server / Database / Redis', 'วาร์ปข้ามแมพ, 44 แมพ, 4 อาณาจักร', 'ต่อสู้, สกิล, อาชีพ, มอนสเตอร์', 'Inventory, ตลาด, Auto Hunt'];

export function App() {
  const [started, setStarted] = useState(false);
  const [name, setName] = useState('Tester');
  const [debug, setDebug] = useState(true);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!started || !host.current) return;
    const game: Phaser.Game = startGame(host.current);
    return () => { game.destroy(true); telemetry.ready = false; };
  }, [started]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'F3') { e.preventDefault(); setDebug(d => !d); } };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, []);

  if (!started) return (
    <div style={{ height: '100%', overflow: 'auto', color: '#e8ecf5', background: 'radial-gradient(circle at 50% 0,#1d2b4d,#0b0f19 70%)' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
        <h1 style={{ margin: 0, letterSpacing: 4 }}>ROKA ONLINE</h1>
        <div style={{ opacity: .8, marginBottom: 12 }}>{BUILD_VERSION} — {BUILD_NAME}</div>
        <div style={{ background: '#3a2a10', border: '1px solid #b8860b', padding: 10, borderRadius: 6, fontSize: 14 }}>
          ⚠ Build นี้คือ <b>PREVIEW (ออฟไลน์)</b> — ยังไม่เชื่อมต่อ Multiplayer Server จริง ({NETWORK_MODE}) ไม่มีผู้เล่นอื่นหรือ NPC ปลอมในเกม
        </div>
        <label style={{ display: 'block', margin: '16px 0 4px' }}>ชื่อตัวละครทดสอบ</label>
        <input value={name} maxLength={16} onChange={e => setName(e.target.value)} style={{ padding: 10, fontSize: 16, width: '100%', boxSizing: 'border-box' }} />
        <button onClick={() => setStarted(true)} style={{ marginTop: 14, width: '100%', padding: 14, fontSize: 20, fontWeight: 700, background: '#ffb703', border: 0, borderRadius: 6, cursor: 'pointer' }}>▶ เริ่มเกม</button>
        <h3>วิธีเล่น</h3>
        <ul style={{ lineHeight: 1.6 }}>
          <li>คีย์บอร์ด: W A S D หรือ ลูกศร (8 ทิศทาง)</li><li>เมาส์: คลิกที่พื้นเพื่อเดินไปยังจุดนั้น</li>
          <li>มือถือ: ลาก Joystick ที่มุมซ้ายล่าง</li><li>F3 หรือปุ่ม DEBUG: เปิด/ปิด Debug Panel</li>
          <li>ลองเดินชนน้ำ ต้นไม้ และกำแพงหินทางขวาบน (มีช่องว่างตรงกลางด้านล่าง); เดินไกลๆ เพื่อดู Chunk เปลี่ยน</li>
        </ul>
        <h3>✅ พร้อมทดลอง</h3><ul>{READY.map(s => <li key={s}>{s}</li>)}</ul>
        <h3>⏳ ยังไม่พร้อม</h3><ul>{NOT_READY.map(s => <li key={s}>{s}</li>)}</ul>
      </div>
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 6 }}>
        <button onClick={() => setDebug(d => !d)} style={btn}>DEBUG</button>
        <button onClick={() => setStarted(false)} style={btn}>ออก</button>
      </div>
      <div style={{ position: 'absolute', bottom: 6, right: 8, color: '#fff', font: '12px monospace', opacity: .7, pointerEvents: 'none' }}>{name} · {BUILD_VERSION} PREVIEW</div>
      {debug && <DebugPanel />}
      <Joystick />
    </div>
  );
}
const btn: React.CSSProperties = { background: '#000a', color: '#fff', border: '1px solid #fff5', borderRadius: 4, padding: '6px 10px', cursor: 'pointer' };
