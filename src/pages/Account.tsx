import React, { useEffect, useState } from 'react';
import { api, MyExpert, Book, Me, Notice, Payment, Question, useData, Webinar } from '../lib/api';
import { useAuth } from '../lib/auth';
import { ago, clock, date, naira, plural, shortDay } from '../lib/format';
import { PhotoName } from '../lib/photos';
import { go, Link, safeNext, usePath, useTitle } from '../lib/router';
import { Mark } from '../Shell';
import { Area, BookCover, Dialog, Failed, Field, Loading, Problem, Tray, useAction, Wait } from '../ui';
import { RockingEgg } from '../loader';
import { ConfirmEmail } from './Forum';

/* ---------- log in, create an account, passwords ---------- */
const AuthPage: React.FC<{ photos: PhotoName[]; onSubmit?: () => void; children: React.ReactNode }> = ({ photos, onSubmit, children }) => (
  <div className="auth">
    <main id="main" tabIndex={-1}><Mark /><form onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>{children}</form></main>
    <div className="pic"><Tray photos={photos} hideOnPhone={2} /><p className="desk">Classes, guides and a forum for new poultry farmers.</p></div>
  </div>
);
const Password: React.FC<{ value: string; onChange: (v: string) => void; fresh?: boolean; label?: string }> = ({ value, onChange, fresh, label = 'Password' }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <Field label={label} type={show ? 'text' : 'password'} value={value} onChange={onChange} required minLength={fresh ? 10 : undefined} autoComplete={fresh ? 'new-password' : 'current-password'} hint={fresh ? 'Use at least 10 characters.' : undefined} />
      <button type="button" className="link-btn" onClick={() => setShow(!show)}>{show ? 'Hide password' : 'Show password'}</button>
    </div>
  );
};
const useNext = () => new URLSearchParams(usePath().split('?')[1]).get('next');
const useSkipIfIn = (next: string | null) => {
  const { user, loading } = useAuth();
  useEffect(() => { if (!loading && user) go(safeNext(next), { replace: true }); }, [loading, user]);
};

export const Login: React.FC = () => {
  const next = useNext();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const { busy, error, run } = useAction();
  useTitle('Log in');
  useSkipIfIn(next);
  return (
    <AuthPage photos={['nigeria', 'trays']} onSubmit={() => run(() => login(email, pw))}>
      <h1>Log in</h1>
      {next && <p className="lead">You need an account for the next step.</p>}
      <Field label="Email address" type="email" autoComplete="email" value={email} onChange={setEmail} required />
      <Password value={pw} onChange={setPw} />
      <Problem>{error}</Problem>
      <button className="btn yellow full" style={{ minHeight: 60, fontSize: 19 }} disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <p style={{ lineHeight: 1.9 }}><Link href="/forgot" className="blue-link">Forgot your password?</Link><br />New here? <Link className="yellow-link" href={`/signup${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Create a free account</Link></p>
    </AuthPage>
  );
};

export const Signup: React.FC = () => {
  const next = useNext();
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [expert, setExpert] = useState(new URLSearchParams(usePath().split('?')[1]).get('as') === 'expert');
  const { busy, error, run } = useAction();
  useTitle('Create your account');
  useSkipIfIn(next ?? (expert ? '/account/expert' : null));
  return (
    <AuthPage photos={['chick', 'eggs']} onSubmit={() => run(() => signup(name, email, pw, expert))}>
      <h1>Create an account</h1>
      <fieldset className="choices"><legend>What brings you here?</legend>
        <label><input type="radio" name="kind" checked={!expert} onChange={() => setExpert(false)} /><span><b>I want to learn</b>Join classes, buy e-books and ask questions.</span></label>
        <label><input type="radio" name="kind" checked={expert} onChange={() => setExpert(true)} /><span><b>I’m an expert</b>Teach classes. We check every expert first.</span></label>
      </fieldset>
      <Field label="Full name" autoComplete="name" value={name} onChange={setName} required minLength={2} />
      <Field label="Email address" type="email" autoComplete="email" value={email} onChange={setEmail} required />
      <Password value={pw} onChange={setPw} fresh />
      <Problem>{error}</Problem>
      <button className="btn yellow full" style={{ minHeight: 60, fontSize: 19 }} disabled={busy}>{busy ? 'Creating…' : expert ? 'Create expert account' : 'Create account'}</button>
      <p className="fine">By joining you accept our <Link href="/policies">terms and privacy rules</Link>. Have an account? <Link className="yellow-link" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Log in</Link></p>
    </AuthPage>
  );
};

export const Forgot: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState<{ devResetLink?: string } | null>(null);
  const { busy, error, run } = useAction();
  useTitle('Forgot password');
  return (
    <AuthPage photos={['nigeria', 'trays']} onSubmit={() => run(async () => setSent(await api.post('/auth/request-reset', { email })))}>
      <h1>Choose a new password</h1>
      {sent ? (
        <><p className="note" role="status">If {email} has an account, we have sent it a link. It works for one hour. Check your spam folder too.</p>{sent.devResetLink && <p><a href={sent.devResetLink}>Test link (only on this computer)</a></p>}</>
      ) : (
        <><p className="lead">Type the email address you joined with. We will send you a link.</p><Field label="Email address" type="email" autoComplete="email" value={email} onChange={setEmail} required /><Problem>{error}</Problem><button className="btn full" disabled={busy}>{busy ? 'Sending…' : 'Send the link'}</button></>
      )}
      <p><Link href="/login" className="yellow-link">Back to log in</Link></p>
    </AuthPage>
  );
};

export const Reset: React.FC<{ token: string }> = ({ token }) => {
  const [pw, setPw] = useState('');
  const [done, setDone] = useState(false);
  const { setUser } = useAuth();
  const { busy, error, run } = useAction();
  useTitle('New password');
  return (
    <AuthPage photos={['nigeria', 'trays']} onSubmit={() => run(async () => { await api.post('/auth/reset-password', { token, password: pw }); setUser(null); setDone(true); })}>
      <h1>{done ? 'Password changed' : 'Choose a new password'}</h1>
      {done ? <Link href="/login" className="btn yellow full">Log in</Link> : <><Password label="New password" value={pw} onChange={setPw} fresh /><Problem>{error}</Problem><button className="btn full" disabled={busy}>Save password</button><p><Link href="/forgot">Send me a new link</Link></p></>}
    </AuthPage>
  );
};

let verifying: { token: string; result: Promise<{ user: Me }> } | null = null; // a link works once, so never send it twice
export const Verify: React.FC<{ token: string }> = ({ token }) => {
  const { user, setUser } = useAuth();
  const [state, setState] = useState<'wait' | 'ok' | string>('wait');
  useTitle('Confirm your email');
  useEffect(() => {
    if (verifying?.token !== token) verifying = { token, result: api.post<{ user: Me }>('/auth/verify-email', { token }) };
    verifying.result.then(async () => { const me = await api.get<{ user: Me | null }>('/auth/me').catch(() => null); if (me) setUser(me.user); setState('ok'); }, (e: Error) => setState(e.message));
  }, [token]);
  return (
    <section className="yolk" style={{ minHeight: '60vh' }}><div className="wrap band col gap-24" style={{ alignItems: 'flex-start' }} role="status">
      <h1 className="h-mid">{state === 'wait' ? 'Confirming your email…' : state === 'ok' ? 'Your email is confirmed' : 'That link didn’t work'}</h1>
      {state === 'ok' && <><p className="lead">You can now ask and answer questions on the forum.</p><div className="row"><Link href={user ? '/account' : '/login'} className="btn">{user ? 'Go to my account' : 'Log in'}</Link><Link href="/forum" className="btn line">Open the forum</Link></div></>}
      {state !== 'ok' && state !== 'wait' && <><p className="lead">{state} You can send a new one from your account.</p><Link href="/account" className="btn">Go to my account</Link></>}
      {state === 'wait' && <div className="egg-wait"><RockingEgg /></div>}
    </div></section>
  );
};

/* ---------- my account ---------- */
/** Notices carry short codes from the server ("webinar:id"); this turns them into page addresses. */
export const noticeHref = (link: string) => {
  const [kind, id] = link.split(':');
  return kind === 'webinar' || kind === 'event' ? `/webinars/${id}/ticket` : kind === 'expert' ? '/account/expert' : kind === 'post' ? `/forum/${id}` : kind === 'payment' || kind === 'support' ? '/account/payments' : '';
};
const Notices: React.FC<{ list: Notice[] }> = ({ list }) => {
  const { readNotice } = useAuth();
  if (!list.length) return null;
  return (
    <section className="wrap" style={{ paddingTop: 'clamp(36px, 4vw, 56px)' }}>
      <div className="split" style={{ marginBottom: 14 }}><h2>New for you</h2><button className="link-btn" onClick={() => readNotice()}>Clear all</button></div>
      {list.slice(0, 5).map((n) => { const href = noticeHref(n.link); return (
        <article key={n.id} className="item"><div><h3>{n.title}</h3><p className="muted" style={{ marginTop: 5 }}>{n.body}{n.body && <br />}<span className="fine">{ago(n.createdAt)}</span></p></div>
          {href ? <Link href={href} className="btn line sm" onClick={() => readNotice(n.id)}>Open</Link> : <button className="btn line sm" onClick={() => readNotice(n.id)}>Clear</button>}</article>
      ); })}
    </section>
  );
};

const none = (text: string, href: string, label: string) => <div className="item"><div><p className="lead">{text}</p></div><Link href={href} className="btn line sm">{label}</Link></div>;
const ClassRow: React.FC<{ w: Webinar }> = ({ w }) => (
  <article className="item"><div><h3>{w.title}</h3><p className="muted" style={{ marginTop: 5 }}>{w.state === 'cancelled' ? 'Cancelled' : `${shortDay(w.startsAt)}${w.replayReady ? ', replay ready' : ''}`}</p></div><Link href={`/webinars/${w.id}/ticket`} className="btn line sm">{w.replayReady ? 'Watch replay' : 'Open'}</Link></article>
);
const BookRow: React.FC<{ b: Book }> = ({ b }) => <div className="row rule" style={{ paddingTop: 20, gap: 22, flexWrap: 'nowrap' }}><BookCover {...b} width={84} /><div className="col" style={{ gap: 12, alignItems: 'flex-start' }}><h3>{b.title}</h3><a className="btn line sm" href={`/api/books/${b.id}/download`} download>Download</a></div></div>;
const QuestionLine: React.FC<{ q: Question }> = ({ q }) => <article className="item"><div><h3>{q.title}</h3><p className="muted" style={{ marginTop: 5 }}>{q.commentCount ? plural(q.commentCount, 'reply', 'replies') : 'No replies yet'}</p></div><Link href={`/forum/${q.id}`} className="btn line sm">Read</Link></article>;
/** Coming classes first, soonest at the top. */
const byTime = (list: Webinar[]) => {
  const soon = list.filter((w) => ['upcoming', 'live'].includes(w.state)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return { soon, past: list.filter((w) => !soon.includes(w)) };
};
const Page: React.FC<{ title: string; width?: number; action?: React.ReactNode; children: React.ReactNode }> = ({ title, width = 940, action, children }) => {
  useTitle(title);
  return <section className="wrap col gap-36 dash-page"><div className="split"><h1>{title}</h1>{action}</div><div className="col gap-36" style={{ maxWidth: width }}>{children}</div></section>;
};

export const Account: React.FC = () => {
  const { user, notices } = useAuth();
  const { data, error, reload } = useData<{ webinars: Webinar[] }>('/me/webinars');
  const { data: lib, error: noLib, reload: reloadLib } = useData<{ books: Book[] }>('/me/library');
  const { data: x, error: noX, reload: reloadX } = useData<MyExpert>(user!.role === 'specialist' ? '/me/expert' : null);
  useTitle('My account');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const { soon: [next, ...later], past } = byTime(data.webinars);
  const others = [...later, ...past];
  const head = (title: string, href: string, more: boolean) => <div className="split" style={{ alignItems: 'center' }}><h2>{title}</h2>{more && <Link href={href} className="strong">See all</Link>}</div>;
  return (
    <>
      <section className="yolk"><div className="wrap" style={{ paddingBlock: 'clamp(28px, 4vw, 56px)' }}>
        <h1 style={{ marginBottom: 30 }}>Hello, {user!.name.split(' ')[0]}</h1>
        <div className="col">
          <ConfirmEmail />
          {x && <div className="note split" style={{ alignItems: 'center' }}><p><strong>{x.profile ? 'You are an approved expert.' : x.application?.status === 'waiting' ? 'We are checking your expert details.' : x.application ? 'Your expert profile needs a change.' : 'Finish your expert profile.'}</strong> {x.profile ? 'Suggest a class or see the ones you teach.' : x.application?.status === 'waiting' ? 'We will email you.' : x.application ? 'Read our message and send it again.' : 'Tell us what you can teach so we can approve you.'}</p><Link href="/account/expert" className="btn sm">{x.profile ? 'Teaching' : 'Open'}</Link></div>}
          {!x && user!.role === 'specialist' && <Wait error={noX} retry={reloadX} />}
          <div className="pass">
            {next ? <><div style={{ gap: 14 }}><p style={{ fontSize: 19 }}>You have a seat for this one:</p><h2>{next.title}</h2></div><div><p className="fact">{shortDay(next.startsAt)}</p><p className="fact">{clock(next.startsAt)}, Nigeria time</p><Link href={`/webinars/${next.id}/ticket`} className="btn">Open my ticket</Link></div></>
              : <><div><h2>You have no classes booked</h2></div><div><Link href="/webinars" className="btn">See the webinars</Link></div></>}
          </div>
        </div>
      </div></section>
      <Notices list={notices.filter((n) => !n.read)} />
      <section className="wrap band grid" style={{ '--min': '340px', '--gap': '56px' } as React.CSSProperties}>
        <div className="col" style={{ gap: 20 }}>
          {head('My classes', '/account/classes', others.length > 3)}
          <div>{others.slice(0, 3).map((w) => <ClassRow key={w.id} w={w} />)}{!others.length && none(next ? 'Your other classes will show here.' : 'Classes you join will show here.', '/webinars', 'See webinars')}</div>
        </div>
        <div className="col" style={{ gap: 20 }}>
          {head('My e-books', '/account/books', (lib?.books.length ?? 0) > 2)}
          {!lib && <Wait error={noLib} retry={reloadLib} />}
          {lib?.books.slice(0, 2).map((b) => <BookRow key={b.id} b={b} />)}
          {lib && !lib.books.length && none('E-books you buy will show here.', '/books', 'See e-books')}
        </div>
      </section>
    </>
  );
};

export const MyClasses: React.FC = () => {
  const { data, error, reload } = useData<{ webinars: Webinar[] }>('/me/webinars');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const { soon, past } = byTime(data.webinars);
  return (
    <Page title="My classes" action={<Link href="/webinars" className="btn">Find a class</Link>}>
      <div className="col" style={{ gap: 20 }}><h2>Coming up</h2><div>{soon.map((w) => <ClassRow key={w.id} w={w} />)}{!soon.length && <p className="lead">You have no classes booked.</p>}</div></div>
      {past.length > 0 && <div className="col" style={{ gap: 20 }}><h2>Finished</h2><div>{past.map((w) => <ClassRow key={w.id} w={w} />)}</div></div>}
    </Page>
  );
};

export const MyBooks: React.FC = () => {
  const { data, error, reload } = useData<{ books: Book[] }>('/me/library');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return <Page title="My e-books" action={<Link href="/books" className="btn">See all e-books</Link>}><div className="col" style={{ gap: 24 }}>{data.books.map((b) => <BookRow key={b.id} b={b} />)}{!data.books.length && <p className="lead">E-books you buy will show here.</p>}</div></Page>;
};

export const MyQuestions: React.FC = () => {
  const { data, error, reload } = useData<{ mine: Question[]; saved: Question[] }>('/me/questions');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <Page title="My questions" action={<Link href="/forum/ask" className="btn">Ask a question</Link>}>
      <div>{data.mine.map((q) => <QuestionLine key={q.id} q={q} />)}{!data.mine.length && <p className="lead">You haven’t asked anything yet.</p>}</div>
      {data.saved.length > 0 && <div className="col" style={{ gap: 20 }}><h2>Saved questions</h2><div>{data.saved.map((q) => <QuestionLine key={q.id} q={q} />)}</div></div>}
    </Page>
  );
};

export const Details: React.FC = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user!.name);
  const [phone, setPhone] = useState(user!.phone);
  const [saved, setSaved] = useState('');
  const [now, setNow] = useState('');
  const [fresh, setFresh] = useState('');
  const a = useAction();
  const b = useAction();
  return (
    <Page title="My details" width={640}>
      <ConfirmEmail />
      {saved && <p className="note good" role="status">{saved}</p>}
      <form className="form" onSubmit={async (e) => { e.preventDefault(); setSaved(''); if (await a.run(async () => setUser((await api.patch<{ user: Me }>('/me', { name, phone })).user))) setSaved('Your details are saved.'); }}>
        <Field label="Full name" autoComplete="name" value={name} onChange={setName} required minLength={2} hint="This shows next to what you post on the forum." />
        <Field label="Email address" value={user!.email} onChange={() => {}} readOnly hint="To change your email address, send us a message." />
        <Field label="Phone number" type="tel" autoComplete="tel" value={phone} onChange={setPhone} />
        <Problem>{a.error}</Problem><div><button className="btn" disabled={a.busy}>Save my details</button></div>
      </form>
      <form className="form rule" style={{ paddingTop: 30 }} onSubmit={async (e) => { e.preventDefault(); setSaved(''); if (await b.run(() => api.post('/me/password', { currentPassword: now, newPassword: fresh }))) { setSaved('Your password is changed. Other phones and computers have been logged out.'); setNow(''); setFresh(''); } }}>
        <h2 className="h-sub">Change my password</h2>
        <Password label="Password now" value={now} onChange={setNow} /><Password label="New password" value={fresh} onChange={setFresh} fresh />
        <Problem>{b.error}</Problem><div><button className="btn line" disabled={b.busy}>Change password</button></div>
      </form>
    </Page>
  );
};

export const PAY_STATUS: Record<string, [string, boolean]> = { successful: ['Paid', true], pending: ['Waiting', false], initiated: ['Waiting', false], failed: ['Failed', false], refunded: ['Refunded', false], partially_refunded: ['Part refunded', false], under_review: ['Being checked', false] };
interface Help { id: string; title: string; status: string; resolution: string; subjectType: string; subjectId: string }

const AskRefund: React.FC<{ p: Payment; onClose: () => void; onSent: () => void }> = ({ p, onClose, onSent }) => {
  const [why, setWhy] = useState('');
  const { busy, error, run } = useAction();
  return (
    <Dialog title="Ask for a refund" onClose={onClose}>
      <form className="col gap-24" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.post('/support', { category: 'refund', subjectType: p.purpose, subjectId: p.subjectId, title: `Refund: ${p.description}`.slice(0, 140), message: `${why}\n\nPayment ${p.reference}` }))) onSent(); }}>
        <p>{p.description}, {naira(p.amountNgn)}</p><Area label="Tell us why" rows={4} value={why} onChange={setWhy} required minLength={5} /><Problem>{error}</Problem>
        <div className="row"><button className="btn" disabled={busy}>Send</button><button type="button" className="btn line" onClick={onClose}>Go back</button></div>
      </form>
    </Dialog>
  );
};

export const Payments: React.FC = () => {
  const { data, error, reload } = useData<{ payments: Payment[] }>('/me/payments');
  const { data: help, error: noHelp, reload: reloadHelp } = useData<{ tickets: Help[] }>('/me/support');
  const [ask, setAsk] = useState<Payment | null>(null);
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const asked = (p: Payment) => help?.tickets.some((t) => t.status !== 'resolved' && t.subjectType === p.purpose && t.subjectId === p.subjectId);
  const list = data.payments.filter((p) => p.status !== 'initiated');
  return (
    <Page title="Payments and receipts">
      {!list.length && <p className="note">You haven’t paid for anything yet.</p>}
      <div>{list.map((p) => { const [label, ok] = PAY_STATUS[p.status] ?? [p.status, false]; return (
        <article key={p.reference} className="item">
          <div><h3>{p.description}</h3><p className="muted" style={{ marginTop: 5 }}>{date(p.paidAt || p.createdAt)}, reference {p.reference}</p></div>
          <span className="price" style={{ fontSize: 25 }}>{naira(p.amountNgn)}</span><span className={`tag ${ok ? '' : 'warn'}`}>{label}</span>
          {help && p.status === 'successful' && ['event_ticket', 'book_purchase'].includes(p.purpose) && (asked(p) ? <span className="fine">Refund requested</span> : <button className="btn line sm" onClick={() => setAsk(p)}>Ask for a refund</button>)}
          {p.status === 'pending' && p.checkoutUrl && <a className="btn line sm" href={p.checkoutUrl}>Finish paying</a>}
        </article>
      ); })}</div>
      {!help && <Wait error={noHelp} retry={reloadHelp} />}
      {!!help?.tickets.length && <><h2 className="h-sub">My requests</h2><div>{help.tickets.map((t) => <article key={t.id} className="item"><div><h3>{t.title}</h3><p className="muted" style={{ marginTop: 5 }}>{t.status === 'resolved' ? t.resolution : 'We are looking at it.'}</p></div></article>)}</div></>}
      {ask && <AskRefund p={ask} onClose={() => setAsk(null)} onSent={() => { setAsk(null); reloadHelp(); }} />}
    </Page>
  );
};
