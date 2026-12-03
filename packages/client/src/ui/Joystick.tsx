import { useRef, useState } from 'react';
import { touchInput } from '../game/input';

const R = 50;
export function Joystick() {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const base = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const b = base.current!.getBoundingClientRect();
    let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    const l = Math.hypot(dx, dy); if (l > R) { dx = dx / l * R; dy = dy / l * R; }
    setKnob({ x: dx, y: dy }); touchInput.ax = dx / R; touchInput.ay = dy / R; touchInput.active = true;
  };
  const end = () => { id.current = null; setKnob({ x: 0, y: 0 }); touchInput.ax = touchInput.ay = 0; touchInput.active = false; };
  return (
    <div ref={base} data-testid="joystick"
      onPointerDown={e => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={e => { if (id.current === e.pointerId) move(e); }}
      onPointerUp={end} onPointerCancel={end}
      style={{ position: 'absolute', left: 20, bottom: 24, width: 2 * R + 20, height: 2 * R + 20, borderRadius: '50%', background: '#fff2', border: '2px solid #fff5', touchAction: 'none' }}>
      <div style={{ position: 'absolute', left: R + 10 - 22 + knob.x, top: R + 10 - 22 + knob.y, width: 44, height: 44, borderRadius: '50%', background: '#ffffffaa', pointerEvents: 'none' }} />
    </div>
  );
}
