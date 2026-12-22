import SplitFlapText from '../reactbits/SplitFlapText.jsx';
import '../reactbits/SplitFlapText.css';
import CountUp from '../reactbits/CountUp.jsx';
import ShinyText from '../reactbits/ShinyText.jsx';
import '../reactbits/ShinyText.css';
import Card from '../components/Card.jsx';
import Primary from '../components/Primary.jsx';
import { MAX_PLAYERS, MIN_PLAYERS } from '../lib.js';

export default function Lobby({ S, isHost, send, copyInvite }) {
  const n = S.players.length, need = MIN_PLAYERS - n;
  const setRounds = v => send({ type: 'set_rounds', n: Math.min(50, Math.max(1, v | 0 || 1)) });
  return (
    <Card className="lobby">
      <div className="eyebrow">Room code</div>
      <button type="button" className="flapcode" onClick={copyInvite} aria-label={`Room code ${S.code}. Copy invite link`}>
        <SplitFlapText text={S.code} padTo={4} loop={false} fontSize={56} tileColor="#17171a" textColor="#f4f1ec"
          tileRadius={10} gap={8} charset="ABCDEFGHIJKLMNOPQRSTUVWXYZ" />
      </button>
      <p className="mut small">Tap the code to copy an invite link.</p>

      <div className="lobby__count">
        <span className="bignum"><CountUp to={n} from={Math.max(0, n - 1)} duration={0.6} trigger="load" /></span>
        <span className="mut">/ {MAX_PLAYERS} players</span>
      </div>
      <p className="mut">{need > 0 ? `Need ${need} more to start.` : 'Ready when you are. More players can still join.'}</p>

      <div className="setting">
        <div><b>Rounds</b><div className="mut small">How many rounds the killer gets</div></div>
        {isHost ? (
          <div className="stepper">
            <button type="button" aria-label="Fewer rounds" disabled={S.rounds <= 1} onClick={() => setRounds(S.rounds - 1)}>−</button>
            <output aria-live="polite">{S.rounds}</output>
            <button type="button" aria-label="More rounds" disabled={S.rounds >= 50} onClick={() => setRounds(S.rounds + 1)}>+</button>
          </div>
        ) : <b className="bignum bignum--sm">{S.rounds}</b>}
      </div>

      {isHost
        ? <Primary big disabled={need > 0} onClick={() => send({ type: 'spin' })}>Spin the wheel</Primary>
        : <ShinyText text="Waiting for the host to spin the wheel" color="#9b978f" shineColor="#f4f1ec" speed={3} className="wait" />}
    </Card>
  );
}
