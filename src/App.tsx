import React, { lazy, Suspense } from 'react';
import { AuthProvider } from './lib/auth';
import { admin, loadAdmin } from './lib/pages';
import { usePath } from './lib/router';
import { Moves } from './motion';
import { Dash } from './Dash';
import { Footer, Header } from './Shell';
import { Roller } from './loader';
import { Failed, Loading } from './ui';
import { ApiError } from './lib/api';
import { About, PersonPage, Policies } from './pages/About';
import { Account, Details, MyBooks, MyClasses, MyQuestions, Forgot, Login, Payments, Reset, Signup, Verify } from './pages/Account';
import { BookPage, Books } from './pages/Books';
import { Ask, Forum, Thread } from './pages/Forum';
import { ExpertPage } from './pages/Expert';
import { Home } from './pages/Home';
import { ArticlePage, Learn } from './pages/Learn';
import { Checkout, NeedAccount, PaymentResult, Ticket, WebinarPage, Webinars } from './pages/Webinars';

/** The admin is only downloaded when it's opened. After an update an open tab may ask for a file that is gone; one refresh fixes that. */
const LateAdmin = lazy(async () => {
  try {
    const m = await loadAdmin();
    sessionStorage.removeItem('agro-refreshed');
    return m;
  } catch (err) {
    if (sessionStorage.getItem('agro-refreshed')) throw err;
    sessionStorage.setItem('agro-refreshed', '1');
    window.location.reload();
    return new Promise<never>(() => {});
  }
});
const Admin: React.FC<{ path: string[] }> = ({ path }) => { const Page = admin.Page || LateAdmin; return <Page path={path} />; };

const mine = (page: React.ReactNode) => <NeedAccount>{page}</NeedAccount>;
/** The pages behind the side menu. */
const ACCOUNT: Record<string, React.ReactNode> = { '': <Account />, classes: <MyClasses />, books: <MyBooks />, questions: <MyQuestions />, expert: <ExpertPage />, payments: <Payments />, details: <Details /> };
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
    case 'account': return !c && Object.hasOwn(ACCOUNT, b) ? { page: mine(<Dash>{ACCOUNT[b]}</Dash>), bare: true } : null;
    case 'login': return b ? null : { page: <Login />, bare: true };
    case 'signup': return b ? null : { page: <Signup />, bare: true };
    case 'forgot': return b ? null : { page: <Forgot />, bare: true };
    case 'reset': return b ? null : { page: <Reset token={query.get('token') || ''} />, bare: true };
    case 'verify': return one(<Verify token={query.get('token') || ''} />);
    case 'admin': return { page: mine(<Admin path={[b, c]} />), bare: true };
  }
  return null;
}

const Site: React.FC = () => {
  const [path, search] = usePath().split('?');
  const query = new URLSearchParams(search);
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
  return <Moves><AuthProvider><Roller /><Site /></AuthProvider></Moves>;
}
