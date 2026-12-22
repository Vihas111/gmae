import DecryptedText from '../reactbits/DecryptedText.jsx';
import Card from '../components/Card.jsx';
import Wheel from '../components/Wheel.jsx';
import Primary from '../components/Primary.jsx';

export default function Spin({ S, isHost, send, wheelDone, onWheelDone }) {
  const killer = S.players.find(p => p.id === S.killer);
  const me = killer && killer.id === S.you;
  return (
    <Card className="spin">
      <h2 className="h-lg center">Who's the killer?</h2>
      <Wheel players={S.players} killer={S.killer} seq={S.spin_seq} onDone={onWheelDone} />
      <div className="spin__result" aria-live="polite">
        {wheelDone && killer && (
          me ? <span>You are the <DecryptedText text="KILLER" animateOn="view" sequential speed={45} className="red" encryptedClassName="red dim" /></span>
             : <span><DecryptedText text={killer.name} animateOn="view" sequential speed={40} className="red" encryptedClassName="red dim" /> is the killer</span>
        )}
      </div>
      {wheelDone && (isHost
        ? <div className="center"><Primary onClick={() => send({ type: 'next' })}>Continue</Primary></div>
        : <p className="mut center">Waiting for the host to continue.</p>)}
    </Card>
  );
}
