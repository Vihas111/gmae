import { useCallback, useEffect, useRef, useState } from 'react';
import { newId } from './lib.js';

const pid = sessionStorage.pid || (sessionStorage.pid = newId());
const readSession = () => { try { return JSON.parse(sessionStorage.session || 'null'); } catch { return null; } };

/**
 * One WebSocket to /ws, reconnecting every 1.5 s.
 * The server pushes the whole room state after every change; we keep the latest copy in S.
 * session ({room, name}) lives in sessionStorage so a refresh rejoins the same seat.
 */
export function useGame() {
  const [S, setS] = useState(null);
  const [online, setOnline] = useState(false);
  const [toasts, setToasts] = useState([]);
  const ws = useRef(null);
  const session = useRef(readSession());
  const saved = useRef(!!session.current);   // true while we're trying to rejoin after a refresh
  const inGame = useRef(false);

  const toast = useCallback((msg, kind = 'error') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t.slice(-2), { id, msg, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3600);
  }, []);

  const goHome = useCallback(msg => {
    session.current = null; saved.current = false; inGame.current = false;
    delete sessionStorage.session;
    setS(null);
    if (msg) toast(msg);
  }, [toast]);

  const send = useCallback(o => {
    const s = ws.current;
    if (s && s.readyState === 1) { s.send(JSON.stringify(o)); return true; }
    toast('Still connecting. Try again in a moment.');
    return false;
  }, [toast]);

  useEffect(() => {
    let stopped = false, timer = 0;
    function connect() {
      const s = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
      ws.current = s;
      s.onopen = () => {
        setOnline(true);
        const ses = session.current;
        if (ses && ses.room) s.send(JSON.stringify({ type: 'join', room: ses.room, name: ses.name, pid }));
      };
      s.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.type === 'left') return goHome('');
        if (m.type === 'error') {
          if (m.msg === 'Room not found' || m.msg === 'Game already started' || !inGame.current) {
            if (inGame.current || saved.current) return goHome(saved.current ? 'That room has closed.' : m.msg);
            session.current = null; return toast(m.msg);
          }
          return toast(m.msg);
        }
        if (m.type !== 'state') return;
        saved.current = false; inGame.current = true;
        session.current = { room: m.code, name: session.current ? session.current.name : '' };
        sessionStorage.session = JSON.stringify(session.current);
        setS(m);
      };
      s.onclose = () => {
        setOnline(false);
        if (!stopped) timer = setTimeout(connect, 1500);
      };
    }
    connect();
    return () => { stopped = true; clearTimeout(timer); ws.current && ws.current.close(); };
  }, [goHome, toast]);

  const create = name => { session.current = { name }; return send({ type: 'create', name, pid }); };
  const join = (room, name) => { session.current = { room, name }; return send({ type: 'join', room, name, pid }); };

  return { S, online, rejoining: saved.current && !S, toasts, toast, send, create, join, inGame: !!S };
}
