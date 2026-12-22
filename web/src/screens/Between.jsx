import Card from '../components/Card.jsx';
import Primary from '../components/Primary.jsx';
import Results from '../components/Results.jsx';
import { plural } from '../lib.js';

export default function Between({ S, isHost, send }) {
  return (
    <Card className="between">
      <div className="eyebrow">{S.round ? `Round ${S.round} of ${S.rounds} done` : `${plural(S.rounds, 'round')} to play`}</div>
      <h2 className="h-lg">{S.round ? 'Next round' : 'Fill the prompt pool'}</h2>
      <Results text={S.last} />
      <p className="mut">{S.prompts ? `${plural(S.prompts, 'prompt')} in the pool.` : 'The pool is empty. Add at least one prompt to start.'}</p>
      {isHost
        ? <Primary big disabled={!S.prompts} onClick={() => send({ type: 'start_round' })}>Start round</Primary>
        : <p className="mut">Waiting for the host to start the round.</p>}
    </Card>
  );
}
