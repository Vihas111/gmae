import { DarkVeil } from '../reactbits/DarkVeil.jsx';
import '../reactbits/DarkVeil.css';

// A slow red veil behind everything. It rests (no animation) when effects are off or the
// system asks for reduced motion, and DarkVeil itself stops drawing when the tab is hidden.
export default function Background({ animate }) {
  return (
    <div className="bg" aria-hidden="true">
      <DarkVeil color="#ff2440" speed={0.35} brightness={0.6} glow={0.25} grain={0.05}
        quality={0.45} opacity={0.7} mouseStrength={0.6} paused={!animate} />
      <div className="bg__shade" />
    </div>
  );
}
