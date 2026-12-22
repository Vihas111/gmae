import Card from '../components/Card.jsx';
import Meter from '../components/Meter.jsx';
import Results from '../components/Results.jsx';
import WordCards from '../components/WordCards.jsx';

export default function Vote({ S, me, isHost, send }) {
  const active = S.players.filter(p => p.alive && p.connected);
  const done = active.filter(p => p.voted).length;
  const targets = S.players.filter(p => p.alive && p.id !== S.killer && p.id !== S.you);
  const btn = (target, body, extra = '') => (
    <button key={target} type="button" disabled={!me.alive} aria-pressed={S.my_vote === target}
      className={`vbtn${extra}${S.my_vote === target ? ' sel' : ''}`} onClick={() => send({ type: 'vote', target })}>
      {body}
    </button>
  );
  return (
    <Card className="vote">
      <h2 className="h-lg">The reveal</h2>
      <Results text={S.last} />
      <WordCards S={S} />
      <h3 className="h-sm vote__ask">Vote out a word that doesn't fit</h3>
      <p className="mut small">A player needs more than half the votes to go. You can't vote for yourself or the killer.</p>
      <div className="votes">
        {targets.map(p => btn(p.id, <><small>{p.name}</small><span className="vbtn__w">{p.word || 'no answer'}</span></>))}
        {btn('skip', 'Skip, all fine', ' vbtn--skip')}
      </div>
      <Meter done={done} total={active.length} label={`${done} of ${active.length} voted. You can change your vote until everyone's in.`} />
      {isHost && <button type="button" className="btn btn--ghost btn--sm" onClick={() => send({ type: 'next' })}>Count votes now (host)</button>}
    </Card>
  );
}
