import { memo } from 'react';
import Card from './Card.jsx';

// The round's clip or question. memo keeps the iframe alive across state updates,
// so the video doesn't restart every time someone locks in.
function PromptView({ current, round, rounds, compact }) {
  if (!current) return null;
  return (
    <Card className={`promptview${compact ? ' promptview--compact' : ''}`}>
      <div className="eyebrow">Round {round} of {rounds}</div>
      {current.kind === 'yt'
        ? <iframe key={current.text} title="Round video"
            src={`https://www.youtube-nocookie.com/embed/${current.text}?rel=0`}
            referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : <p className="question">{current.text}</p>}
    </Card>
  );
}
export default memo(PromptView, (a, b) => a.current?.text === b.current?.text && a.current?.kind === b.current?.kind
  && a.round === b.round && a.compact === b.compact);
