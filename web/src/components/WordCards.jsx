import { motion } from 'motion/react';

// One card per answer, killer first; anyone who matched the killer is struck through.
export default function WordCards({ S }) {
  const killer = S.players.find(p => p.id === S.killer);
  const kw = ((killer && killer.word) || '').toLowerCase();
  const list = S.players.filter(p => p.word || p.id === S.killer)
    .sort((a, b) => (b.id === S.killer) - (a.id === S.killer));
  if (!list.some(p => p.word)) return null;
  return (
    <div className="words">
      {list.map((p, i) => {
        const isK = p.id === S.killer;
        const hit = !isK && kw && (p.word || '').toLowerCase() === kw;
        return (
          <motion.div key={p.id} className={['wcard', isK && 'killer', hit && 'hit', !p.word && 'none'].filter(Boolean).join(' ')}
            initial={{ opacity: 0, rotateX: -70 }} animate={{ opacity: 1, rotateX: 0 }}
            transition={{ delay: i * 0.07, type: 'spring', stiffness: 260, damping: 22 }}>
            <div className="wcard__who">{p.name}{isK && ' · killer'}</div>
            <div className="wcard__w">{p.word || 'no answer'}</div>
          </motion.div>
        );
      })}
    </div>
  );
}
