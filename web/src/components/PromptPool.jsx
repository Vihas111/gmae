import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Card from './Card.jsx';
import { ytId } from '../lib.js';

const SHOWN = 6;

// Add YouTube links or questions to the pool. Your own prompts show as cards with nothing
// cut off: full thumbnails, full question text, and no scroll box inside the page.
export default function PromptPool({ S, send, toast }) {
  const [kind, setKind] = useState('yt');
  const [text, setText] = useState('');
  const [all, setAll] = useState(false);
  const mine = [...S.mine].reverse();  // newest first
  const shown = all ? mine : mine.slice(0, SHOWN);

  const submit = e => {
    e.preventDefault();
    const t = text.trim(); if (!t) return;
    if (kind === 'yt' && !ytId(t)) return toast("That doesn't look like a YouTube link");
    if (send({ type: 'add_prompt', text: t, kind })) setText('');
  };

  return (
    <Card className="pool">
      <div className="row-between">
        <h2 className="h-sm">Prompt pool</h2>
        <span className="mut small">Yours <b className="count">{S.mine.length}</b> · All <b className="count">{S.prompts}</b></span>
      </div>
      <p className="mut small">Only you see your prompts until one gets played.</p>
      <div className="seg" role="group" aria-label="Prompt type">
        {[['yt', 'YouTube link'], ['q', 'Question']].map(([k, label]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{label}</button>
        ))}
      </div>
      <form className="row" onSubmit={submit} autoComplete="off">
        <textarea rows={1} maxLength={2000} value={text} aria-label="Prompt"
          placeholder={kind === 'yt' ? 'Paste one or more YouTube links' : 'Type a question, e.g. "Best pizza topping?"'}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) submit(e); }} />
        <button className="btn">Add</button>
      </form>
      {mine.length > 0 && (
        <ul className="mine">
          <AnimatePresence initial={false}>
            {shown.map(x => (
              <motion.li key={x.id} layout className={`mine__item mine__item--${x.kind}`}
                initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                {x.kind === 'yt'
                  ? <img src={`https://i.ytimg.com/vi/${x.text}/mqdefault.jpg`} alt="YouTube clip" loading="lazy" />
                  : <p>{x.text}</p>}
                <button type="button" className="mine__x" aria-label="Remove prompt"
                  onClick={() => send({ type: 'remove_prompt', id: x.id })}>✕</button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {mine.length > SHOWN && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAll(a => !a)}>
          {all ? 'Show fewer' : `Show all ${mine.length}`}
        </button>
      )}
    </Card>
  );
}
