import React, { useEffect, useRef } from 'react';
import { useAuth } from './lib/auth';
import { Link, usePath } from './lib/router';
import { Mark } from './Shell';
import { Icon } from './ui';

type Item = [label: string, href: string, icon: string];
const HOME = 'M4 11L12 4L20 11V20H14V14H10V20H4Z';
const CLASSES = 'M3 6H21V17H3ZM8 21H16M10 9L14.5 11.500L10 14Z';
const BOOK = 'M5 4H19V20H7A2 2 0 0 1 5 18ZM5 17H19M9 8H15';
const ASK = 'M4 5H20V16H12L7 20V16H4ZM8 9H16M8 12H13';
const PAY = 'M3 6H21V18H3ZM3 10H21M7 14H10';
const PERSON = 'M12 4A4 4 0 1 0 12 12A4 4 0 1 0 12 4ZM4 21C4 16 8 15 12 15S20 16 20 21';
const TEACH = 'M2 9L12 4L22 9L12 14ZM6 11V17C9 19.500 15 19.500 18 17V11';
const HELP = 'M4 6H20V18H4ZM4 7L12 13L20 7';
const PAGE = 'M6 3H18V21H6ZM9 8H15M9 12H15M9 16H12';
const PEOPLE = 'M9 5A3 3 0 1 0 9 11A3 3 0 1 0 9 5ZM3 20C3 15 6 14 9 14S15 15 15 20M16 5A3 3 0 0 1 16 11M17 14C20 14.500 21 17 21 20';
const SITE = 'M4 7H20M4 17H20M9 4V10M15 14V20';

const ADMIN: Item[] = [
  ['Overview', '/admin', HOME], ['Webinars', '/admin/webinars', CLASSES], ['Articles', '/admin/articles', PAGE], ['E-books', '/admin/books', BOOK], ['Forum', '/admin/forum', ASK],
  ['Experts', '/admin/people', TEACH], ['Members', '/admin/members', PEOPLE], ['Payments', '/admin/payments', PAY], ['Messages', '/admin/messages', HELP], ['Site details', '/admin/site', SITE]
];

const Side: React.FC<{ admin?: boolean; name: string }> = ({ admin, name }) => {
  const path = usePath().split('?')[0].replace(/(.)\/$/, '$1');
  const { user, unread, logout } = useAuth();
  const expert = user!.role === 'specialist';
  const teach: Item = [expert ? 'Teaching' : 'Teach with us', '/account/expert', TEACH];
  const items: Item[] = admin ? ADMIN : [
    ['Home', '/account', HOME], ...(expert ? [teach] : []), ['My classes', '/account/classes', CLASSES], ['My e-books', '/account/books', BOOK], ['My questions', '/account/questions', ASK],
    ['Payments', '/account/payments', PAY], ['My details', '/account/details', PERSON], ...(expert ? [] : [teach])
  ];
  const on = (h: string) => (path === h || (h !== '/admin' && h !== '/account' && path.startsWith(`${h}/`)) ? 'page' : undefined);
  return (
    <>
      <nav aria-label={name}>{items.map(([t, h, d]) => <Link key={h} href={h} aria-current={on(h)}><Icon d={d} />{t}{h === '/account' && unread > 0 && <b aria-label={`${unread} new`}>{unread}</b>}</Link>)}</nav>
      <div className="dash-end">
        <p title={user!.email}>{user!.name}</p>
        {user!.role === 'admin' && (admin ? <Link href="/account">My account</Link> : <Link href="/admin">Admin</Link>)}
        {!admin && <Link href="/about#contact">Get help</Link>}
        <Link href="/">View the site</Link>
        <button onClick={logout}>Log out</button>
      </div>
    </>
  );
};

/** The frame around every page people see after they log in: a side menu on computers, and the same menu sliding in on phones. */
export const Dash: React.FC<{ admin?: boolean; children: React.ReactNode }> = ({ admin, children }) => {
  const path = usePath();
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  useEffect(close, [path]);
  useEffect(() => {
    // A phone turned on its side, or a window made wider, shows the fixed menu instead.
    const wide = window.matchMedia('(min-width: 1000px)');
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);
  const name = admin ? 'Admin' : 'Your account';
  return (
    <div className={`dash ${admin ? 'admin' : ''}`}>
      <aside className="dash-side"><Mark light /><Side admin={admin} name={name} /></aside>
      <header className="dash-bar"><Mark light /><button aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}><Icon d="M4 7h16M4 12h16M4 17h16" size={20} />Menu</button></header>
      <dialog ref={drawer} className="dash-drawer" aria-label={`${name} menu`} onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).closest('a')) close(); }}>
        <div><div className="split" style={{ flexWrap: 'nowrap', alignItems: 'center' }}><Mark light /><button className="dash-x" aria-label="Close menu" onClick={close}><Icon d="M6 6l12 12M18 6L6 18" /></button></div><Side admin={admin} name={name} /></div>
      </dialog>
      <main id="main" tabIndex={-1}>{children}</main>
    </div>
  );
};
