// Real page addresses, without a library: the browser's own history plus one <Link>.
import React, { useEffect, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
window.addEventListener('popstate', emit);
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));

export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname + window.location.search);

export function go(to: string, { replace = false } = {}) {
  if (to !== window.location.pathname + window.location.search) window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
  emit();
  const hash = to.split('#')[1];
  if (hash && document.getElementById(hash)) return document.getElementById(hash)!.scrollIntoView();
  window.scrollTo(0, 0);
  // Tell screen readers a new page has opened.
  requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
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
      go(href);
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
