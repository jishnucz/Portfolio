import { useRef, useState } from 'react';

/** Virtual joystick for touch screens. Reports x, y in −1..1 (y up = −1). */
export default function Joystick({ onChange }) {
  const base = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const R = 52;

  const move = (e) => {
    const r = base.current.getBoundingClientRect();
    let x = e.clientX - (r.left + r.width / 2);
    let y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y);
    if (d > R) {
      x = (x / d) * R;
      y = (y / d) * R;
    }
    setKnob({ x, y });
    const nx = x / R;
    const ny = y / R;
    // Small dead zone so a resting thumb doesn't creep.
    onChange(Math.abs(nx) < 0.12 ? 0 : nx, Math.abs(ny) < 0.12 ? 0 : ny);
  };
  const end = () => {
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={base}
      role="application"
      aria-label="Driving joystick: drag up to drive forward, sideways to steer"
      className="absolute bottom-6 left-6 h-36 w-36 touch-none rounded-full border border-white/20 bg-[#1b1528]/55 backdrop-blur"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.buttons && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span
        className="pointer-events-none absolute top-1/2 left-1/2 h-14 w-14 rounded-full border border-accent/70 bg-accent/30"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
