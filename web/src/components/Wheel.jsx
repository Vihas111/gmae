import { useEffect, useRef } from 'react';
import { hueOf, reduceMotion } from '../lib.js';

/**
 * The killer wheel. Spins once per spin_seq and calls onDone(seq) when it stops.
 * Every client animates on its own, but the server already chose the killer, so all wheels
 * land in the same slice (with a little random offset so it doesn't stop dead centre).
 */
export default function Wheel({ players, killer, seq, onDone }) {
  const ref = useRef(null);
  const n = players.length, step = 360 / n;
  const fs = n > 8 ? 12 : n > 5 ? 14 : 16;

  useEffect(() => {
    const w = ref.current;
    if (!w) return;
    const idx = Math.max(0, players.findIndex(p => p.id === killer));
    const target = 360 * 6 - (idx + 0.5) * step + (Math.random() - 0.5) * step * 0.6;
    w.style.transition = 'none'; w.style.transform = 'rotate(0deg)'; void w.offsetWidth;
    if (reduceMotion()) { w.style.transform = `rotate(${target}deg)`; onDone(seq); return; }
    w.style.transition = 'transform 4.6s cubic-bezier(.12,.6,.1,1)';
    w.style.transform = `rotate(${target}deg)`;
    const t = setTimeout(() => onDone(seq), 4700);
    return () => clearTimeout(t);
    // spin only when a new spin starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq]);

  return (
    <div className="wheelbox">
      <div className="wheel__pointer" />
      <div ref={ref} className="wheel" style={{
        '--fs': fs + 'px',
        background: 'conic-gradient(' + players.map((_, i) =>
          `hsl(${hueOf(i)} 70% ${i % 2 ? 38 : 46}%) ${i * step}deg ${(i + 1) * step}deg`).join(',') + ')',
      }}>
        {players.map((p, i) => (
          // labels run along the radius, so 12 names still fit
          <span key={p.id} style={{ transform: `rotate(${(i + 0.5) * step - 90}deg)` }}><b>{p.name}</b></span>
        ))}
      </div>
      <div className="wheel__hub" />
    </div>
  );
}
