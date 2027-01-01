// Shows a small rocking egg on the button someone pressed, for as long as its work takes. The egg itself is drawn in index.css.
import { api } from './api';

let pressed: Element | null = null;
const active = new Set<Element>();

/** Marks the button pressed last. Quick work never shows the egg. Returns what to call when the work is over. */
export function working(el = pressed): () => void {
  if (!el?.isConnected) return () => {};
  active.add(el);
  const t = window.setTimeout(() => { el.setAttribute('data-working', ''); el.setAttribute('aria-busy', 'true'); }, 150);
  return () => { window.clearTimeout(t); active.delete(el); el.removeAttribute('data-working'); el.removeAttribute('aria-busy'); };
}

const sending = new WeakSet<Element>();
/** The server may be asleep, so wake it first: then the egg stays until the file really starts to come. */
async function download(a: HTMLAnchorElement) {
  const done = working(a);
  await Promise.race([api.get('/auth/me').catch(() => {}), new Promise((r) => window.setTimeout(r, 60_000))]);
  sending.add(a);
  a.click();
  sending.delete(a);
  window.setTimeout(done, 1200);
}

document.addEventListener('submit', (e) => { if (e.submitter) pressed = e.submitter; }, true);
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest?.('button, a');
  if (!el) return;
  if (el instanceof HTMLButtonElement) { pressed = el; return; }
  const a = el as HTMLAnchorElement;
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || sending.has(a)) return;
  if (a.hasAttribute('download')) {
    e.preventDefault();
    if (!active.has(a)) void download(a);
  } else if (!a.target && /^https?:$/.test(a.protocol) && (a.origin !== window.location.origin || a.pathname.startsWith('/api/'))) working(a); // leaving for the payment page
}, true);
// Coming back from the payment page with the Back button: the old page would still look busy.
window.addEventListener('pageshow', (e) => { if (e.persisted && active.size) window.location.reload(); });
