import React, { lazy, Suspense, useEffect } from 'react';
import { AuthProvider } from './lib/auth';
import { go, usePath } from './lib/router';
import { Moves } from './motion';
import { Footer, Header } from './Shell';
import { Failed, Loading } from './ui';
import { ApiError } from './lib/api';
import { About, PersonPage, Policies } from './pages/About';
import { Account, Details, Forgot, Login, Payments, Reset, Signup, Verify } from './pages/Account';
import { BookPage, Books } from './pages/Books';
import { Ask, Forum, Thread } from './pages/Forum';
import { Home } from './pages/Home';
import { ArticlePage, Learn } from './pages/Learn';
import { Checkout, NeedAccount, PaymentResult, Ticket, WebinarPage, Webinars } from './pages/Webinars';

/** The admin is only downloaded when it's opened. After an update an open tab may ask for a file that is gone; one refresh fixes that. */
const Admin = lazy(async () => {
  try {
    const m = await import('./admin/Admin');
    sessionStorage.removeItem('agro-refreshed');
    return m;
  } catch (err) {
    if (sessionStorage.getItem('agro-refreshed')) throw err;
    sessionStorage.setItem('agro-refreshed', '1');
    window.location.reload();
    return new Promise<never>(() => {});
  }
});

const mine = (page: React.ReactNode) => <NeedAccount>{page}</NeedAccount>;
/** Address → page. Pages marked `mine` need an account. */
function find(path: string, query: URLSearchParams): { page: React.ReactNode; bare?: boolean } | null {
  const [a = '', b = '', c = '', extra] = path.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  if (extra && a !== 'admin') return null;
  const one = (page: React.ReactNode) => (b ? null : { page });
  switch (a) {
    case '': return { page: <Home /> };
    case 'webinars':
      if (!b) return { page: <Webinars /> };
      if (!c) return { page: <WebinarPage key={b} id={b} /> };
      return c === 'pay' ? { page: mine(<Checkout key={b} id={b} />) } : c === 'ticket' ? { page: mine(<Ticket key={b} id={b} />) } : null;
    case 'learn': return c ? null : { page: b ? <ArticlePage key={b} slug={b} /> : <Learn /> };
    case 'books': return c ? null : { page: b ? <BookPage key={b} id={b} /> : <Books /> };
    case 'forum': return c ? null : { page: !b ? <Forum /> : b === 'ask' ? mine(<Ask />) : <Thread key={b} id={b} /> };
    case 'about': return one(<About />);
    case 'people': return b && !c ? { page: <PersonPage key={b} id={b} /> } : null;
    case 'policies': return one(<Policies />);
    case 'payment': return b && !c ? { page: mine(<PaymentResult key={b} reference={b} />) } : null;
    case 'account': return c ? null : !b ? { page: mine(<Account />) } : b === 'details' ? { page: mine(<Details />) } : b === 'payments' ? { page: mine(<Payments />) } : null;
    case 'login': return b ? null : { page: <Login />, bare: true };
    case 'signup': return b ? null : { page: <Signup />, bare: true };
    case 'forgot': return b ? null : { page: <Forgot />, bare: true };
    case 'reset': return b ? null : { page: <Reset token={query.get('token') || ''} />, bare: true };
    case 'verify': return one(<Verify token={query.get('token') || ''} />);
    case 'admin': return { page: mine(<Admin path={[b, c]} />), bare: true };
  }
  return null;
}

/** Links in emails and from the payment company arrive as /?verify=… /?reset=… /?payment=… */
function incoming(query: URLSearchParams) {
  const [v, r, p] = ['verify', 'reset', 'payment'].map((k) => query.get(k));
  return v ? `/verify?token=${encodeURIComponent(v)}` : r ? `/reset?token=${encodeURIComponent(r)}` : p ? `/payment/${encodeURIComponent(p)}` : '';
}

const Site: React.FC = () => {
  const [path, search] = usePath().split('?');
  const query = new URLSearchParams(search);
  const to = path === '/' ? incoming(query) : '';
  useEffect(() => { if (to) go(to, { replace: true }); }, [to]);
  if (to) return <Loading />;
  const found = find(path, query);
  if (found?.bare) return <Suspense fallback={<Loading />}>{found.page}</Suspense>;
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>{found ? found.page : <Failed error={new ApiError(404, 'not_found', '')} />}</main>
      <Footer />
    </>
  );
};

export default function App() {
  return <Moves><AuthProvider><Site /></AuthProvider></Moves>;
}
