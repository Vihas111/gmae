import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import ClickSpark from './reactbits/ClickSpark.jsx';
import HoldButton from './reactbits/HoldButton.jsx';
import './reactbits/HoldButton.css';
import GlitchText from './reactbits/GlitchText.jsx';
import Background from './components/Background.jsx';
import PhaseBar from './components/PhaseBar.jsx';
import PlayerList from './components/PlayerList.jsx';
import PromptPool from './components/PromptPool.jsx';
import PromptView from './components/PromptView.jsx';
import Toasts from './components/Toasts.jsx';
import Home from './screens/Home.jsx';
import Lobby from './screens/Lobby.jsx';
import Spin from './screens/Spin.jsx';
import Between from './screens/Between.jsx';
import Guess from './screens/Guess.jsx';
import Vote from './screens/Vote.jsx';
import Over from './screens/Over.jsx';
import { useGame } from './useGame.js';
import { reduceMotion } from './lib.js';

function useEffectsSetting() {
  const [on, setOn] = useState(() => localStorage.effects !== 'off' && !reduceMotion());
  const toggle = () => setOn(v => { localStorage.effects = v ? 'off' : 'on'; return !v; });
  return [on, toggle];
}

export default function App() {
  const game = useGame();
  const { S, send, toast, online } = game;
  const [effects, toggleEffects] = useEffectsSetting();
  const [wheelSeq, setWheelSeq] = useState(-1);   // spin_seq whose wheel has finished
  const stageTop = useRef(null);
  const lastPhase = useRef(null);

  const ph = S?.phase;
  const me = S?.players.find(p => p.id === S.you);
  const isHost = S && S.host === S.you;
  const wheelDone = !S || ph !== 'spin' || wheelSeq === S.spin_seq;
  const killer = S?.players.find(p => p.id === S.killer);
  const killerKnown = !!killer && wheelDone;
  const onWheelDone = useCallback(seq => setWheelSeq(seq), []);

  useEffect(() => { document.title = S ? `Killer · ${S.code}` : 'Killer'; }, [S?.code]);

  // New phase: if you were scrolled down (say, at the vote buttons), bring the new screen into view.
  useEffect(() => {
    if (!ph) { lastPhase.current = null; return; }
    if (lastPhase.current && lastPhase.current !== ph && stageTop.current) {
      const top = stageTop.current.getBoundingClientRect().top + window.scrollY - 12;
      if (window.scrollY > top + 4) window.scrollTo({ top, behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    lastPhase.current = ph;
  }, [ph]);

  const copyInvite = async () => {
    const link = location.origin + location.pathname + '?room=' + S.code;
    try { await navigator.clipboard.writeText(link); toast('Invite link copied', 'info'); }
    catch { toast('Room code: ' + S.code, 'info'); }  // the clipboard API needs https
  };


  return (
    <ClickSpark sparkColor="#ff2e4d" sparkSize={10} sparkRadius={22} sparkCount={8} duration={420} disabled={!effects}>
      <Background animate={effects} />
      <a className="skip" href="#stage">Skip to the game</a>
      <header className="top">
        <div className="brand">
          <GlitchText speed={0.6} intensity={0.3} trigger="hover" shadowColors={['#ff2e4d', '#f4f1ec']}>KILLER</GlitchText>
        </div>
        <div className="top__right">
          {S && (
            <button type="button" className="codepill" onClick={copyInvite} title="Copy invite link" aria-label={`Room ${S.code}. Copy invite link`}>
              <span>{S.code}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
            </button>
          )}
          {S && (
            <HoldButton size="sm" holdTime={900} backgroundColor="#1c1c1f" fillColor="#ff2e4d" textColor="#c9c5bd"
              doneLabel="Leaving" glow={false} wave={false} resetAfter={600} onHold={() => send({ type: 'leave' })}>
              Hold to leave
            </HoldButton>
          )}
          <button type="button" className="btn btn--ghost btn--sm" aria-pressed={effects} onClick={toggleEffects}
            title="Turn background motion and sparks on or off">
            Effects {effects ? 'on' : 'off'}
          </button>
        </div>
      </header>

      {!online && (S || game.rejoining) && <div className="conn" role="status">Reconnecting…</div>}

      <main id="stage">
        {!S ? (!game.rejoining && <Home create={game.create} join={game.join} toast={toast} />) : me && (
          <div className="game" data-phase={ph}>
            <PhaseBar phase={ph} round={S.round} rounds={S.rounds} />
            <div className="layout">
              <PlayerList S={S} killerKnown={killerKnown} />
              <div className="stage" ref={stageTop}>
                {killerKnown && ph !== 'spin' && ph !== 'over' && (
                  <div className="banner banner--role">
                    {killer.id === S.you
                      ? <>You are the <b>killer</b>. Try to get the others to say what you say.</>
                      : <><b>{killer.name}</b> is the killer. Don't say what they say.</>}
                  </div>
                )}
                {!me.alive && ph !== 'lobby' && ph !== 'over' && (
                  <div className="banner banner--out">You're out. You can keep watching, but you can't answer or vote.</div>
                )}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={ph} className="screen"
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: reduceMotion() ? 0 : 0.28, ease: [0.2, 0.7, 0.2, 1] }}>
                    {ph === 'lobby' && <Lobby S={S} isHost={isHost} send={send} copyInvite={copyInvite} />}
                    {ph === 'spin' && <Spin S={S} isHost={isHost} send={send} wheelDone={wheelDone} onWheelDone={onWheelDone} />}
                    {ph === 'prompts' && <Between S={S} isHost={isHost} send={send} />}
                    {ph === 'guess' && <Guess key={S.round} S={S} me={me} isHost={isHost} send={send} toast={toast} />}
                    {ph === 'vote' && <Vote S={S} me={me} isHost={isHost} send={send} />}
                    {ph === 'over' && <Over S={S} me={me} isHost={isHost} send={send} />}
                  </motion.div>
                </AnimatePresence>
                {(ph === 'guess' || ph === 'vote') && (
                  <PromptView current={S.current} round={S.round} rounds={S.rounds} compact={ph === 'vote'} />
                )}
                {['lobby', 'spin', 'prompts'].includes(ph) && <PromptPool S={S} send={send} toast={toast} />}
              </div>
            </div>
          </div>
        )}
      </main>
      <Toasts toasts={game.toasts} />
    </ClickSpark>
  );
}
