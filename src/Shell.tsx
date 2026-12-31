import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from './lib/auth';
import { Link, usePath } from './lib/router';
import { AnimatePresence, m } from './motion';
import { Icon } from './ui';

export const NAV: [string, string][] = [['Webinars', '/webinars'], ['Learn', '/learn'], ['E-books', '/books'], ['Forum', '/forum'], ['About', '/about']];

export const Mark: React.FC<{ light?: boolean }> = ({ light }) => (
  <Link href="/" className="mark" aria-label="Agro Inspo home">
    <svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true" style={{ flex: 'none' }}>
      <path d="M13 1C20 1 25 12 25 20.5 25 28 19.5 33 13 33S1 28 1 20.5C1 12 6 1 13 1Z" fill="#ffc629" stroke={light ? '#fff' : '#161616'} strokeWidth="2" />
      <path d="M13 27V17M13 20c0-4 2.5-6 6-6 0 4-2.5 6-6 6ZM13 23c0-3-2-5-5.5-5 0 3.500 2 5 5.500 5Z" fill="none" stroke="#161616" strokeWidth="2" />
    </svg>
    Agro Inspo
  </Link>
);

export const Header: React.FC = () => {
  const path = usePath().split('?')[0];
  const { user, loading, unread } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, [open]);
  const on = (h: string) => (path === h || path.startsWith(`${h}/`) ? 'page' : undefined);
  const mine: [string, string][] = loading ? [] : user ? [...(user.role === 'admin' ? [['Admin', '/admin'] as [string, string]] : []), [unread ? `My account (${unread})` : 'My account', '/account']] : [['Log in', '/login']];
  const link = ([t, h]: [string, string]) => <Link key={h} href={h} aria-current={on(h)}>{t}</Link>;
  return (
    <header className={`site-head ${path === '/' ? 'on-yolk' : ''}`}>
      <div className="wrap">
        <div className="row" style={{ gap: 44, flexWrap: 'nowrap' }}><Mark /><nav className="nav" aria-label="Main">{NAV.map(link)}</nav></div>
        <nav className="nav" aria-label="Your account" style={{ gap: 22 }}>{mine.map(link)}<Link href="/webinars" className="btn">Join a webinar</Link></nav>
        <div className="menu" ref={box}>
          <button aria-expanded={open} aria-controls="phone-menu" onClick={() => setOpen(!open)}><Icon d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} size={20} />{open ? 'Close' : 'Menu'}</button>
          <AnimatePresence>{open && (
            <m.nav id="phone-menu" aria-label="Phone menu" onClick={() => setOpen(false)} initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.24, ease: [0.3, 0, 0.1, 1] }}>
              {[...NAV, ...mine].map((x, i) => <m.div key={x[1]} initial={{ x: -34 }} animate={{ x: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.03 }}>{link(x)}</m.div>)}
              <Link href="/webinars" className="btn">Join a webinar</Link>
            </m.nav>
          )}</AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export const Contacts: React.FC = () => {
  const { site } = useAuth();
  if (!site || !(site.phone || site.email || site.address)) return null;
  return (
    <div className="col fact" style={{ gap: 14, overflowWrap: 'anywhere' }}>
      {site.phone && <span>Call: <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>{site.phone}</a></span>}
      {site.email && <span>Email: <a href={`mailto:${site.email}`}>{site.email}</a></span>}
      {site.address && <span style={{ whiteSpace: 'pre-line' }}>{site.address}</span>}
    </div>
  );
};

export const Footer: React.FC = () => (
  <footer className="foot">
    <div className="wrap" style={{ paddingTop: 'clamp(44px, 5vw, 72px)' }}>
      <div className="grid" style={{ '--min': '280px', '--gap': '40px' } as React.CSSProperties}>
        <div className="col" style={{ gap: 22, alignItems: 'flex-start' }}>
          <p className="say">Agro Inspo teaches young people how to farm poultry.</p>
          <Link href="/webinars" className="btn on-blue">Join a webinar</Link>
        </div>
        <nav className="links" aria-label="Footer">{[...NAV, ['Your account', '/account'], ['Terms and refunds', '/policies']].map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</nav>
        <Contacts />
      </div>
      <p className="credits">
        Photos from Wikimedia Commons: Goleba Baitse, Ei'eke, Marvellousdurowaiye and Utibe Noah Silas (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>), safaritravelplus and Samson Ssemakadde (CC0), USDA and Susan Quinn, USAID (public domain). Other photos from Pexels, including Speak Media Uganda and 2xman Yef. The people pictured are not Agro Inspo staff.
      </p>
    </div>
  </footer>
);
