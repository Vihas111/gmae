import { useEffect, useRef, useState } from 'react';
import GlitchText from '../reactbits/GlitchText.jsx';
import '../reactbits/GlitchText.css';
import BlurText from '../reactbits/BlurText.jsx';
import Primary from '../components/Primary.jsx';

const STEPS = [
  ['Gather 3 to 12 friends', 'One of you hosts. Everyone joins with a 4-letter code.'],
  ['Spin for the killer', 'The wheel picks one player. Everyone knows who it is.'],
  ['Answer in one word', 'A clip or question plays. Match the killer and you\u2019re out.'],
  ['Vote out the bluffers', 'Words that don\u2019t fit get voted off. Survive the rounds to win.'],
];

export default function Home({ create, join, toast }) {
  const [name, setName] = useState(localStorage.name || '');
  const [code, setCode] = useState(() =>
    (new URLSearchParams(location.search).get('room') || '').replace(/[^a-z]/gi, '').toUpperCase().slice(0, 4));
  const nameRef = useRef(null), codeRef = useRef(null);
  useEffect(() => { if (code && !name) nameRef.current?.focus(); }, []);  // eslint-disable-line

  const needName = () => {
    const n = name.trim();
    if (!n) { toast('Enter your name first'); nameRef.current?.focus(); }
    else localStorage.name = n;
    return n;
  };
  const onCreate = e => { e.preventDefault(); const n = needName(); if (n) create(n); };
  const onJoin = e => {
    e.preventDefault();
    const n = needName(); if (!n) return;
    if (code.length !== 4) { toast('Room codes are 4 letters'); return codeRef.current?.focus(); }
    join(code, n);
  };

  return (
    <div className="home">
      <section className="hero">
        <h1 className="hero__title"><GlitchText speed={0.6} intensity={0.35} trigger="hover" shadowColors={['#ff2e4d', '#f4f1ec']}>KILLER</GlitchText></h1>
        <BlurText text="The party game where thinking alike gets you killed." className="hero__lead" delay={60} trigger="load" />
        <p className="hero__fact">3 to 12 players · one browser each · no sign-up</p>
      </section>

      <section className="panel entry" aria-label="Start playing">
        <form onSubmit={onCreate} autoComplete="off">
          <label htmlFor="name">Your name</label>
          <input id="name" ref={nameRef} value={name} maxLength={20} placeholder="e.g. Priya" autoComplete="nickname"
            onChange={e => setName(e.target.value)} />
          <Primary big type="submit" className="entry__create">Create a room</Primary>
        </form>
        <div className="divider">or join a friend</div>
        <form className="row" onSubmit={onJoin} autoComplete="off">
          <input ref={codeRef} className="codeinput" value={code} maxLength={4} placeholder="CODE" aria-label="Room code"
            autoCapitalize="characters" spellCheck={false}
            onChange={e => setCode(e.target.value.replace(/[^a-z]/gi, '').toUpperCase())} />
          <button className="btn">Join room</button>
        </form>
      </section>

      <section className="howto" aria-label="How to play">
        <h2 className="h-sm">How a game goes</h2>
        <ol>
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="howto__n">{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>
          ))}
        </ol>
      </section>
    </div>
  );
}
