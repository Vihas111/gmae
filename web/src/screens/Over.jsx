import GradientText from '../reactbits/GradientText.jsx';
import '../reactbits/GradientText.css';
import Card from '../components/Card.jsx';
import Primary from '../components/Primary.jsx';
import Results from '../components/Results.jsx';
import WordCards from '../components/WordCards.jsx';

export default function Over({ S, me, isHost, send }) {
  const kWin = S.winner === 'killer', amKiller = S.killer === S.you;
  const mine = kWin && amKiller ? 'You won.' : !kWin && !amKiller && me.alive ? 'You survived.' : '';
  return (
    <Card className={`over over--${kWin ? 'killer' : 'survivors'}`}>
      <div className="eyebrow">Game over</div>
      <h2 className="over__title">
        <GradientText colors={kWin ? ['#ff2e4d', '#ff8a5c', '#ff2e4d'] : ['#3fd68b', '#f4f1ec', '#3fd68b']} animationSpeed={6}>
          {kWin ? 'The killer wins' : 'Survivors win'}
        </GradientText>
      </h2>
      {mine && <p className="over__mine">{mine}</p>}
      <Results text={S.last} className="over__results" />
      <WordCards S={S} />
      {isHost
        ? <Primary big onClick={() => send({ type: 'restart' })}>Play again</Primary>
        : <p className="mut">Waiting for the host to start a new game.</p>}
    </Card>
  );
}
