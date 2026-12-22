import { hueOf, initial } from '../lib.js';

export default function Avatar({ name, index, host, size }) {
  return (
    <span className="av" style={{ '--h': hueOf(index), ...(size ? { '--av': size + 'px' } : null) }} aria-hidden="true">
      {initial(name)}
      {host && <span className="av__crown" title="Host">♛</span>}
    </span>
  );
}
