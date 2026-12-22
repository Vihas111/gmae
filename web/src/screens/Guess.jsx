import { useEffect, useRef, useState } from 'react';
import StatusMark from '../reactbits/StatusMark.jsx';
import '../reactbits/StatusMark.css';
import Card from '../components/Card.jsx';
import Meter from '../components/Meter.jsx';

export default function Guess({ S, me, isHost, send, toast }) {
  const [word, setWord] = useState('');
  const input = useRef(null);
  const can = me.alive && !me.ready;
  const active = S.players.filter(p => p.alive && p.connected);
  const done = active.filter(p => p.ready).length, left = active.length - done;
  const spaced = /\s/.test(word.trim());

  // desktop: put the cursor in the box when the round starts (phones would pop the keyboard over the clip)
  useEffect(() => { if (can && matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true }); }, [S.round]); // eslint-disable-line

  const submit = e => {
    e.preventDefault();
    const w = word.trim();
    if (!w) return input.current?.focus();
    if (spaced) return toast('One word only');
    send({ type: 'word', word: w });
  };

  return (
    <Card className="guess">
      <h2 className="h-lg">Your word</h2>
      {can ? (
        <form onSubmit={submit} autoComplete="off">
          <div className="row">
            <input ref={input} className="wordinput" value={word} maxLength={30} placeholder="One word"
              autoCapitalize="off" spellCheck={false} aria-describedby="wordhint" onChange={e => setWord(e.target.value)} />
            <button className="btn btn--red">Lock in</button>
          </div>
          <div id="wordhint" className="hint" aria-live="polite">{spaced ? 'Just one word, no spaces.' : ''}</div>
        </form>
      ) : me.ready ? (
        <div className="lockedin">
          <StatusMark status="done" size={26} doneColor="#3fd68b" />
          <span>Locked in: <b>{me.word}</b></span>
        </div>
      ) : <p className="mut">You're out, so you're watching this round.</p>}
      <Meter done={done} total={active.length}
        label={me.ready && left ? `Waiting for ${left} more…` : `${done} of ${active.length} locked in`} />
      {isHost && <button type="button" className="btn btn--ghost btn--sm" onClick={() => send({ type: 'next' })}>Reveal now (host)</button>}
    </Card>
  );
}
