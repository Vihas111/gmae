export const PHASES = ['lobby', 'spin', 'prompts', 'guess', 'vote', 'over'];
export const STEPS = ['Lobby', 'Wheel', 'Prompts', 'Answer', 'Vote', 'End'];
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
// keep in sync with YT in app.py
const YT_RE = /(?:youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/;

export const ytId = t => { const m = String(t).match(YT_RE); return m && m[1]; };
// golden angle, so neighbouring players never get similar colours; skips the purple band
export const hueOf = i => { const h = Math.round((i * 137.508 + 8) % 360); return h > 250 && h < 300 ? (h + 60) % 360 : h; };
export const initial = name => (String(name).trim()[0] || '?').toUpperCase();
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// The server sends one sentence per step ("Out for matching..." then "Vote: ..."): split them into lines.
export function resultLines(text) {
  return String(text || '').split(/ (?=Vote:)/).map(t => t.trim()).filter(Boolean)
    .map(line => ({ line, calm: /^Nobody matched|nobody voted out/.test(line) }));
}

// crypto.randomUUID only exists on https/localhost; LAN play over plain http needs a fallback.
export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}
