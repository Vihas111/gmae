import { AnimatePresence, motion } from 'motion/react';
import Avatar from './Avatar.jsx';
import { MAX_PLAYERS } from '../lib.js';

export default function PlayerList({ S, killerKnown }) {
  const ph = S.phase;
  const alive = S.players.filter(p => p.alive).length;
  return (
    <aside className="panel players" aria-label="Players">
      <header className="panel__head">
        <h3>Players</h3>
        <span className="mut small">{ph === 'lobby' ? `${S.players.length}/${MAX_PLAYERS}` : `${alive} alive`}</span>
      </header>
      <ul className="plist">
        <AnimatePresence initial={false}>
          {S.players.map((p, i) => {
            const isK = killerKnown && p.id === S.killer;
            const showWord = p.word && (ph === 'vote' || ph === 'over' || p.id === S.you);
            return (
              <motion.li key={p.id} layout="position"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -12 }}
                className={['pl', p.id === S.you && 'me', isK && 'killer', !p.alive && 'out', !p.connected && 'offline'].filter(Boolean).join(' ')}>
                <Avatar name={p.name} index={i} host={p.id === S.host} />
                <div className="pl__main">
                  <span className="pl__name">{p.name}{p.id === S.you && <small> (you)</small>}</span>
                  <span className="tags">
                    {isK && <span className="tag tag--k">killer</span>}
                    {p.id === S.host && <span className="tag">host</span>}
                    {!p.alive && <span className="tag">out</span>}
                    {!p.connected && <span className="tag tag--warn">offline</span>}
                    {ph === 'guess' && p.alive && (p.ready ? <span className="tag tag--ok">locked in</span> : <span className="tag">thinking</span>)}
                    {ph === 'vote' && p.alive && (p.voted ? <span className="tag tag--ok">voted</span> : <span className="tag">voting</span>)}
                  </span>
                </div>
                {showWord && <span className="pl__word">{p.word}</span>}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </aside>
  );
}
