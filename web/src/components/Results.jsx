import { resultLines } from '../lib.js';

export default function Results({ text, className = '' }) {
  const lines = resultLines(text);
  if (!lines.length) return null;
  return (
    <ul className={`results ${className}`}>
      {lines.map(({ line, calm }) => <li key={line} className={calm ? 'calm' : 'bad'}>{line}</li>)}
    </ul>
  );
}
