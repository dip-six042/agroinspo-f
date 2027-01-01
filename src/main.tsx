import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { preload } from './lib/api';
import { session } from './lib/auth';
import { prepare } from './lib/pages';
import { arrive, atMost, prepareWith, returnToPlace } from './lib/router';
import { crackOpen } from './loader';

// Links in emails and from the payment company arrive as /?verify=… /?reset=… /?payment=…
const query = new URLSearchParams(window.location.search);
const [v, r, p] = ['verify', 'reset', 'payment'].map((k) => query.get(k));
if (window.location.pathname === '/' && (v || r || p)) arrive(v ? `/verify?token=${encodeURIComponent(v)}` : r ? `/reset?token=${encodeURIComponent(r)}` : `/payment/${encodeURIComponent(p!)}`);

// The egg waits for the first page, but never longer than this. After that the page shows its own loading message.
prepareWith(prepare);
const first = prepare(window.location.pathname + window.location.search).then((other) => { if (other) arrive(other); }, () => {});
atMost(Promise.all([first, session.ready, preload('/site'), document.fonts.load('800 40px "Archivo Variable"').catch(() => {})]), 4000).then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
  requestAnimationFrame(() => requestAnimationFrame(() => { returnToPlace(); crackOpen(); }));
});
