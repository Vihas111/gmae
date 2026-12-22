import { PHASES, STEPS } from '../lib.js';

export default function PhaseBar({ phase, round, rounds }) {
  const cur = PHASES.indexOf(phase);
  return (
    <div className="phasebar-wrap">
      <ol className="phasebar" aria-label="Game progress">
        {STEPS.map((s, i) => (
          <li key={s} className={i < cur ? 'done' : i === cur ? 'now' : ''} aria-current={i === cur ? 'step' : undefined}>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      {round > 0 && phase !== 'lobby' && <span className="roundpill">Round {round}/{rounds}</span>}
    </div>
  );
}
