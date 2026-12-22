import SpotlightCard from '../reactbits/SpotlightCard.jsx';
import '../reactbits/SpotlightCard.css';

// Every panel on the stage: a SpotlightCard with a soft red light that follows the pointer.
export default function Card({ children, className = '', ...rest }) {
  return (
    <SpotlightCard theme="dark" spotlightColor="rgba(255, 46, 77, 0.22)" intensity={0.12} spotlightSize={320}
      borderGlow={0.5} flare={false} className={`card ${className}`} {...rest}>
      {children}
    </SpotlightCard>
  );
}
