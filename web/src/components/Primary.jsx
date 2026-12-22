import StarBorder from '../reactbits/StarBorder.jsx';
import '../reactbits/StarBorder.css';

// The one main action on a screen: a red button with a light running round its edge.
export default function Primary({ children, className = '', big, ...rest }) {
  return (
    <StarBorder as="button" color="#ffd1d8" trailColor="#ff2e4d" backgroundColor="#ff2e4d" textColor="#0a0a0b"
      borderColor="rgba(255,255,255,.18)" radius={14} thickness={1.5} duration={3.5} glow={0.5} hover="lap"
      className={`primary${big ? ' primary--big' : ''} ${className}`} {...rest}>
      {children}
    </StarBorder>
  );
}
