// Real page addresses, without a library: the browser's own history plus one <Link>.
// A page stays on screen until the next one is ready, then one fades into the other.
import React, { useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const here = () => window.location.pathname + window.location.search;
/** The page on screen. The address bar can be one step ahead of it while the next page loads. */
let shown = here();
let waiting: { to: string; done: Promise<void> } | null = null;

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
export const usePath = () => useSyncExternalStore(subscribe, () => shown);
export const useWaiting = () => useSyncExternalStore(subscribe, () => !!waiting);

/** Gets a page's content. Set by lib/pages; may answer with another address, such as the log-in page. */
let prepare: (to: string) => Promise<string | void> = async () => {};
export const prepareWith = (fn: typeof prepare) => { prepare = fn; };
/** After this long we show the new page with its own loading message instead. */
const LONGEST_WAIT = 1500;
export const atMost = <T,>(work: Promise<T>, ms: number) => Promise.race([work, new Promise<undefined>((r) => setTimeout(r, ms))]);

/* Where the reader was on each page, for the Back button and for a refresh. */
window.history.scrollRestoration = 'manual';
const places: Record<string, number> = (() => { try { return JSON.parse(sessionStorage.getItem('agro-places') || '{}'); } catch { return {}; } })();
const newKey = () => Math.random().toString(36).slice(2);
let key: string = window.history.state?.key || newKey();
window.history.replaceState({ key }, '');
const remember = () => { places[key] = window.scrollY; };
window.addEventListener('pagehide', () => { remember(); try { sessionStorage.setItem('agro-places', JSON.stringify(places)); } catch { /* private window */ } });
export const returnToPlace = () => window.scrollTo(0, places[key] || 0);

/** Changes the address before the first page is drawn. */
export const arrive = (to: string) => { window.history.replaceState({ key }, '', to); shown = here(); emit(); };

function swap(change: () => void, y: number, plain: boolean) {
  const root = document.documentElement;
  // The site header holds still, unless the reader has scrolled past it.
  root.classList.toggle('head-stays', window.scrollY < 20 && y < 20);
  if (plain || !document.startViewTransition) {
    change();
    if (!plain) document.getElementById('main')?.animate([{ opacity: 0 }, { opacity: 1 }], 220);
    return Promise.resolve();
  }
  const t = document.startViewTransition(change);
  t.ready.catch(() => {}); // skipped when another tap comes first
  t.finished.catch(() => {});
  return t.updateCallbackDone;
}

function open(y: () => number, { hold = false, plain = false } = {}): Promise<void> {
  const to = here();
  if (waiting?.to === to) return waiting.done;
  if (to === shown) {
    waiting = null;
    emit();
    window.scrollTo(0, y());
    return Promise.resolve();
  }
  // After a form is sent, nobody should be able to send it again while the next page loads.
  const main = document.getElementById('main');
  if (hold) main?.setAttribute('inert', '');
  const mine = { to, done: Promise.resolve() };
  waiting = mine;
  mine.done = (async () => {
    const other = await atMost(prepare(to).catch(() => {}), LONGEST_WAIT);
    if (waiting !== mine) return main?.removeAttribute('inert');
    if (other) window.history.replaceState({ key }, '', other);
    await swap(() => {
      main?.removeAttribute('inert');
      waiting = null;
      shown = here();
      flushSync(emit);
      const part = window.location.hash && document.getElementById(window.location.hash.slice(1));
      if (part) part.scrollIntoView(); else window.scrollTo(0, y());
      document.getElementById('main')?.focus({ preventScroll: true }); // tells screen readers a new page has opened
    }, y(), plain);
  })();
  emit();
  return mine.done;
}

// The iPhone's swipe back already moves the page, so we don't fade on top of it.
window.addEventListener('popstate', (e) => {
  if (!waiting) remember();
  key = e.state?.key || newKey();
  if (!e.state?.key) window.history.replaceState({ key }, ''); // a tapped #link
  open(() => places[key] || 0, { plain: (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition });
});

/** Opens an address. The promise ends when the new page is on screen. */
export function go(to: string, { replace = false, hold = true } = {}) {
  const [path, hash] = to.split('#');
  if (!waiting) remember();
  if (path !== here()) {
    if (!replace) key = newKey();
    window.history[replace ? 'replaceState' : 'pushState']({ key }, '', to);
  } else if (hash && shown === path) {
    document.getElementById(hash)?.scrollIntoView();
    return Promise.resolve();
  }
  return open(() => 0, { hold });
}

/** Only addresses on this site may follow a log-in. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\]|login|signup)/.test(next) ? next : '/account');

export const Link: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }> = ({ href, onClick, ...rest }) => (
  <a
    href={href}
    onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(href, { hold: false });
    }}
    {...rest}
  />
);

export function useTitle(title?: string, description?: string) {
  useEffect(() => {
    if (title) document.title = `${title} | Agro Inspo`;
    if (description) document.querySelector('meta[name=description]')?.setAttribute('content', description);
  }, [title, description]);
}
