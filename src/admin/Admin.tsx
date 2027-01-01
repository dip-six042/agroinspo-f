import React, { useState } from 'react';
import { api, Payment, Site, useData, Webinar } from '../lib/api';
import { useAuth } from '../lib/auth';
import { ago, date, naira, plural, shortDay } from '../lib/format';
import { go, Link, usePath, useTitle } from '../lib/router';
import { DRAFT_POLICIES } from '../pages/About';
import { PAY_STATUS } from '../pages/Account';
import { m } from '../motion';
import { Mark } from '../Shell';
import { Area, Confirm, Dialog, Failed, Field, Loading, Problem, SearchBox, useAction } from '../ui';
import { ArticleForm, ArticleList, BookForm, BookList, PeopleList, PersonForm, WebinarForm, WebinarList } from './Content';
import { Table, Tag } from './Table';

const TABS: [string, string][] = [['Overview', ''], ['Webinars', 'webinars'], ['Articles', 'articles'], ['E-books', 'books'], ['Forum', 'forum'], ['Members', 'members'], ['Payments', 'payments'], ['Messages', 'messages'], ['Experts', 'people'], ['Site details', 'site']];

export const Top: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => {
  useTitle(`${title}, admin`);
  return <div className="split"><h1>{title}</h1><div className="row">{children}</div></div>;
};

export default function Admin({ path: [tab, id] }: { path: string[] }) {
  const { user } = useAuth();
  if (user!.role !== 'admin') return <section className="wrap band col gap-24" style={{ alignItems: 'flex-start' }}><h1 className="h-mid">This page is for the Agro Inspo team</h1><Link href="/" className="btn">Go to the home page</Link></section>;
  const page = () => {
    switch (tab) {
      case '': return <Overview />;
      case 'webinars': return id ? <WebinarForm key={id} id={id} /> : <WebinarList />;
      case 'articles': return id ? <ArticleForm key={id} id={id} /> : <ArticleList />;
      case 'books': return id ? <BookForm key={id} id={id} /> : <BookList />;
      case 'people': return id ? <PersonForm key={id} id={id} /> : <PeopleList />;
      case 'forum': return <ForumAdmin />;
      case 'members': return <Members />;
      case 'payments': return <PaymentsAdmin />;
      case 'messages': return <Messages />;
      case 'site': return <SiteDetails />;
      default: return <p className="note">There is no such page.</p>;
    }
  };
  return (
    <div className="admin">
      <header className="blue"><div className="wrap" style={{ paddingTop: 12 }}>
        <div className="split" style={{ alignItems: 'center' }}><Mark light /><Link href="/" style={{ color: '#fff', fontWeight: 600 }}>View the site</Link></div>
        <nav className="admin-nav" aria-label="Admin">{TABS.map(([t, h]) => <Link key={h} href={`/admin${h && `/${h}`}`} aria-current={h === tab ? 'page' : undefined}>{t}</Link>)}</nav>
      </div></header>
      <main id="main" tabIndex={-1} className="wrap col gap-36" style={{ paddingBlock: 'clamp(26px, 3.5vw, 48px) 72px' }}>{page()}</main>
    </div>
  );
}

/* ---------- overview ---------- */
interface OverviewData {
  next: (Webinar & { incomeNgn: number }) | null; profit: { id: string; title: string; profitNgn: number }[]; testPayments: boolean;
  todo: { reports: number; appeals: number; experts: number; ideas: number; requests: number; messages: number; drafts: number; noLink: string | null; contact: boolean; policies: boolean };
}
const Overview: React.FC = () => {
  const { data, error, reload } = useData<OverviewData>('/admin/institute');
  const { data: pay } = useData<{ payments: Payment[] }>('/admin/payments');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const t = data.todo;
  const todo = ([
    t.noLink && ['Add the joining link for the next webinar', `/admin/webinars/${t.noLink}`], t.reports && [`Check ${plural(t.reports, 'forum report')}`, '/admin/forum'], t.appeals && [`Answer ${plural(t.appeals, 'appeal')}`, '/admin/forum'],
    t.experts && [`Check ${plural(t.experts, 'expert')}`, '/admin/people'], t.ideas && [`Answer ${plural(t.ideas, 'class idea')}`, '/admin/people'],
    t.requests && [`Answer ${plural(t.requests, 'refund or help request')}`, '/admin/payments'], t.messages && [`Read ${plural(t.messages, 'message')}`, '/admin/messages'], t.drafts && [`Finish ${plural(t.drafts, 'draft article')}`, '/admin/articles'],
    t.contact && ['Add your phone number and email address', '/admin/site'], t.policies && ['Agree the terms and refund rules', '/admin/site']
  ].filter(Boolean)) as [string, string][];
  const most = Math.max(1, ...data.profit.map((p) => Math.abs(p.profitNgn)));
  return (
    <>
      <Top title="Overview"><Link href="/admin/webinars/new" className="btn">New webinar</Link></Top>
      {data.testPayments && <p className="note bad">Payments are in test mode. No real money is taken, and anyone can press “Pay” on the test page and get a ticket or e-book.</p>}
      <section className="yolk box split">
        {data.next ? (
          <><div style={{ flex: '1 1 340px' }}><p className="strong" style={{ fontSize: 18, marginBottom: 10 }}>Next webinar, {shortDay(data.next.startsAt)}</p><h2 style={{ fontSize: 'clamp(36px, 4.6vw, 60px)' }}><Link className="plain" href={`/admin/webinars/${data.next.id}`}>{data.next.title}</Link></h2></div>
            <div><p className="xl-head" style={{ fontSize: 'clamp(64px, 7vw, 96px)', lineHeight: 0.85 }}>{data.next.sold}{data.next.capacity ? ` of ${data.next.capacity}` : ''}</p><p className="strong" style={{ fontSize: 18, marginTop: 12 }}>seats taken, {naira(data.next.incomeNgn)}</p></div></>
        ) : <h2>No webinar is open for booking</h2>}
      </section>
      <div className="grid" style={{ '--min': '380px', '--gap': '56px' } as React.CSSProperties}>
        <div className="col"><h2>To do</h2>{todo.length ? <nav className="menu-list" aria-label="To do">{todo.map(([x, h]) => <Link key={x} href={h} style={{ fontSize: 20 }}>{x}</Link>)}</nav> : <p className="lead">Nothing is waiting for you.</p>}</div>
        <div className="col"><h2>Profit per webinar</h2>
          {data.profit.length ? data.profit.map((p) => <div className="bar" key={p.id}><p><span>{p.title}</span><span>{naira(p.profitNgn)}</span></p><div><m.i className={p.profitNgn < 0 ? 'loss' : ''} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformOrigin: '0 50%', width: `${(100 * Math.abs(p.profitNgn)) / most}%` }} /></div></div>) : <p className="lead">This fills in after your first webinar.</p>}
          <p className="fine">Ticket sales less refunds, payment charges, the expert’s fee and other costs.</p></div>
      </div>
      <div className="col"><h2>Latest payments</h2><PaymentTable list={(pay?.payments ?? []).slice(0, 5)} /></div>
    </>
  );
};

/* ---------- payments ---------- */
const PaymentTable: React.FC<{ list: Payment[]; onRefund?: (p: Payment) => void }> = ({ list, onRefund }) => list.length ? (
  <Table heads={['Member', 'For', 'Amount', 'When', 'Status', ...(onRefund ? [''] : [])]} rows={list.map((p) => {
    const [label, ok] = PAY_STATUS[p.status] ?? [p.status, false];
    return { key: p.reference, cells: [p.user?.name, p.description, naira(p.amountNgn), ago(p.createdAt), <Tag ok={ok}>{label}</Tag>, ...(onRefund ? [['successful', 'partially_refunded', 'under_review'].includes(p.status) && <button className="btn line sm" onClick={() => onRefund(p)}>Refund</button>] : [])] };
  })} />
) : <p className="lead">No payments yet.</p>;

interface Ask { id: string; category: string; title: string; subjectType: string; status: string; user?: { name: string }; createdAt: string; messages: { id: string; body: string; name: string }[] }
const Answer: React.FC<{ t: Ask; onClose: () => void; onDone: () => void }> = ({ t, onClose, onDone }) => {
  const [text, setText] = useState('');
  const [amount, setAmount] = useState('');
  const { busy, error, run } = useAction();
  return (
    <Dialog title="Answer this request" onClose={onClose}>
      <form className="col gap-24" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.post(`/admin/support/${t.id}/resolve`, { resolution: text, refundNgn: amount ? Number(amount) : 0 }))) onDone(); }}>
        <p>{t.title}, from {t.user?.name}</p>
        <Area label="Your answer" rows={4} value={text} onChange={setText} required minLength={10} hint="The member sees this in their account." />
        {t.subjectType && <Field label="Refund in naira" type="number" min={0} value={amount} onChange={setAmount} hint="Leave empty to refund nothing. A full refund takes back the ticket or e-book." />}
        <Problem>{error}</Problem>
        <div className="row"><button className="btn" disabled={busy}>{Number(amount) ? `Refund ${naira(Number(amount))} and close` : 'Send and close'}</button><button type="button" className="btn line" onClick={onClose}>Go back</button></div>
      </form>
    </Dialog>
  );
};

const PaymentsAdmin: React.FC = () => {
  const { data, error, reload } = useData<{ payments: Payment[] }>('/admin/payments');
  const { data: money, reload: reloadMoney } = useData<{ soldThisMonthNgn: number; owedNgn: number; refundedNgn: number }>('/admin/money');
  const { data: open, reload: reloadAsks } = useData<{ tickets: Ask[] }>('/admin/support?status=open');
  const { data: waiting, reload: reloadWaiting } = useData<{ tickets: Ask[] }>('/admin/support?status=waiting_on_user');
  const [refund, setRefund] = useState<Payment | null>(null);
  const [answer, setAnswer] = useState<Ask | null>(null);
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const refresh = async () => { await Promise.all([reload(), reloadMoney(), reloadAsks(), reloadWaiting()]); };
  const asks = [...(open?.tickets ?? []), ...(waiting?.tickets ?? [])];
  return (
    <>
      <Top title="Payments"><a className="btn line sm" href="/api/admin/payments.csv" download>Download list</a></Top>
      {money && <div className="grid" style={{ '--min': '230px', '--gap': '14px' } as React.CSSProperties}><div className="stat yolk"><b>{naira(money.soldThisMonthNgn)}</b>Sold this month</div><div className="stat pale"><b>{naira(money.owedNgn)}</b>Owed to experts</div><div className="stat pale"><b>{naira(money.refundedNgn)}</b>Refunded in total</div></div>}
      {asks.length > 0 && <div className="col"><h2>Requests to answer</h2>{asks.map((t) => <article key={t.id} className="item"><div><h3>{t.title}</h3><p className="muted" style={{ marginTop: 5 }}>{t.user?.name}, {ago(t.createdAt)}</p><p style={{ marginTop: 8, whiteSpace: 'pre-line' }}>{t.messages[0]?.body}</p></div><button className="btn sm" onClick={() => setAnswer(t)}>Answer</button></article>)}</div>}
      <PaymentTable list={data.payments} onRefund={setRefund} />
      {refund && <Confirm title={`Refund ${naira(refund.amountNgn - refund.refundedNgn)}?`} text={<>{refund.user?.name}, {refund.description}. They lose the ticket or e-book this payment bought.</>} reason="Why?" yes="Refund it" danger onClose={() => setRefund(null)} onYes={async (reason) => { await api.post(`/admin/payments/${refund.reference}/refund`, { reason }); await refresh(); }} />}
      {answer && <Answer t={answer} onClose={() => setAnswer(null)} onDone={() => { setAnswer(null); refresh(); }} />}
    </>
  );
};

/* ---------- forum ---------- */
interface ReportRow { id: string; targetType: string; targetId: string; reason: string; details: string; createdAt: string; reporter: { name: string }; targetPreview: string; targetImageUrl: string; targetOwnerId: string; questionId: string | null }
interface Appeal { id: string; message: string; createdAt: string; user: { name: string }; decision: { action: string; note: string } }
const REASON: Record<string, string> = { spam: 'Advert', scam: 'Scam', harassment: 'Abusive', misinformation: 'Unsafe or wrong advice', inappropriate: 'Doesn’t belong', other: 'Something else' };

const ForumAdmin: React.FC = () => {
  const { user, site, reloadSite } = useAuth();
  const { data, error, reload } = useData<{ reports: ReportRow[] }>('/admin/reports');
  const { data: ap, reload: reloadAppeals } = useData<{ appeals: Appeal[] }>('/admin/appeals');
  const [suspend, setSuspend] = useState<ReportRow | null>(null);
  const [sections, setSections] = useState<string | null>(null);
  const act = useAction();
  const save = useAction();
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const decide = (r: ReportRow, action: string, note: string) => api.post(`/admin/reports/${r.id}/resolve`, { action, note }).then(reload);
  return (
    <>
      <Top title="Forum" />
      <div><h2 style={{ marginBottom: 20 }}>{data.reports.length ? `${plural(data.reports.length, 'report')} to check` : 'No reports to check'}</h2><Problem>{act.error}</Problem>
        {data.reports.map((r) => { const [title, ...body] = r.targetPreview.split('\n'); return (
          <article key={r.id} className="col rule" style={{ paddingBlock: 26, gap: 12 }}>
            <p className="row"><Tag>{REASON[r.reason] || r.reason}</Tag><span className="fine muted">Reported by {r.reporter.name}, {ago(r.createdAt)}</span></p>
            <h3>{r.targetType === 'comment' ? 'A reply' : title}</h3><p style={{ fontSize: 18, whiteSpace: 'pre-line' }}>{r.targetType === 'comment' ? r.targetPreview : body.join('\n')}</p>
            {r.targetImageUrl && <img src={r.targetImageUrl} alt="Reported photo" style={{ maxHeight: 220, alignSelf: 'flex-start' }} />}
            {r.details && <p className="note">{r.details}</p>}
            <div className="row">
              <button className="btn line sm" disabled={act.busy} onClick={() => act.run(() => decide(r, 'dismiss', 'Checked. It can stay.'))}>Keep it</button>
              {r.targetType !== 'user' && <button className="btn line sm" disabled={act.busy} onClick={() => act.run(() => decide(r, 'remove_content', `It broke our forum rules (${(REASON[r.reason] || 'other').toLowerCase()}).`))}>Remove post</button>}
              {r.targetOwnerId !== user!.id && <button className="btn danger sm" onClick={() => setSuspend(r)}>Suspend the member</button>}
              {r.questionId && <Link href={`/forum/${r.questionId}`} className="btn clear sm">See it on the forum</Link>}
            </div>
          </article>
        ); })}
      </div>
      {!!ap?.appeals.length && <div className="col"><h2>Appeals</h2>{ap.appeals.map((a) => <article key={a.id} className="item"><div><h3>{a.user.name}</h3><p style={{ marginTop: 5 }}>{a.message}</p><p className="fine muted">We said: {a.decision.note}</p></div><div className="row">
        <button className="btn line sm" disabled={act.busy} onClick={() => act.run(() => api.post(`/admin/appeals/${a.id}/decide`, { decision: 'overturned', note: 'We looked again and changed our decision.' }).then(reloadAppeals))}>Put it back</button>
        <button className="btn line sm" disabled={act.busy} onClick={() => act.run(() => api.post(`/admin/appeals/${a.id}/decide`, { decision: 'upheld', note: 'We looked again and our decision stays.' }).then(reloadAppeals))}>Keep our decision</button></div></article>)}</div>}
      <form className="form" onSubmit={async (e) => { e.preventDefault(); if (await save.run(() => api.put('/admin/site', { sections: (sections ?? '').split('\n').map((s) => s.trim()).filter(Boolean) }))) { reloadSite(); setSections(null); } }}>
        <h2>Sections</h2><Area label="One section on each line" rows={8} value={sections ?? site?.sections.join('\n') ?? ''} onChange={setSections} hint="Old questions keep the section they were posted in." /><Problem>{save.error}</Problem>
        <div><button className="btn" disabled={sections === null || save.busy}>Save sections</button></div>
      </form>
      {suspend && <Confirm title="Suspend this member?" text="They can still log in and use what they paid for, but they can’t post." reason="Why? They will see this." yes="Suspend" danger onClose={() => setSuspend(null)} onYes={(note) => decide(suspend, 'suspend_user', note)} />}
    </>
  );
};

/* ---------- members ---------- */
interface Member { id: string; name: string; email: string; phone: string; status: string; emailVerified: boolean; createdAt: string; webinars: number; books: number; type: string }
const Members: React.FC = () => {
  const q = new URLSearchParams(usePath().split('?')[1]).get('q') || '';
  const { user } = useAuth();
  const { data, error, reload } = useData<{ members: Member[]; total: number }>(`/admin/members${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  const [open, setOpen] = useState<Member | null>(null);
  const [change, setChange] = useState<{ m: Member; body: Record<string, string>; title: string; yes: string } | null>(null);
  const ask = (m: Member, body: Record<string, string>, title: string, yes: string) => { setOpen(null); setChange({ m, body, title, yes }); };
  return (
    <>
      <Top title="Members"><a className="btn line sm" href="/api/admin/members.csv" download>Download list</a></Top>
      <SearchBox label="Search by name or email" value={q} onSearch={(v) => go(v ? `/admin/members?q=${encodeURIComponent(v)}` : '/admin/members')} />
      {!data ? (error ? <Failed error={error} retry={reload} /> : <Loading />) : (
        <><p className="fact">{q ? `${plural(data.members.length, 'member')} found` : `${plural(data.total, 'member')}${data.total > data.members.length ? `, showing the newest ${data.members.length}` : ''}`}</p>
          <Table min={720} heads={['Name', 'Joined', 'Webinars', 'E-books', 'Type', '']} rows={data.members.map((m) => ({ key: m.id, cells: [m.name, date(m.createdAt), m.webinars, m.books, m.status === 'suspended' ? <Tag>Suspended</Tag> : m.type, <button className="btn line sm" onClick={() => setOpen(m)}>Open</button>] }))} /></>
      )}
      {open && (
        <Dialog title={open.name} onClose={() => setOpen(null)}>
          <p style={{ overflowWrap: 'anywhere' }}><a href={`mailto:${open.email}`}>{open.email}</a>{!open.emailVerified && ' (not confirmed)'}<br />{open.phone ? <a href={`tel:${open.phone}`}>{open.phone}</a> : 'No phone number'}<br />Joined {date(open.createdAt)}<br />{plural(open.webinars, 'webinar')}, {plural(open.books, 'e-book')}</p>
          <div className="row">
            {open.id !== user!.id && (open.status === 'suspended' ? <button className="btn" onClick={() => ask(open, { status: 'active' }, `Let ${open.name} back in?`, 'Let them back')}>Let them back</button> : <button className="btn danger" onClick={() => ask(open, { status: 'suspended' }, `Suspend ${open.name}?`, 'Suspend')}>Suspend</button>)}
            {open.id !== user!.id && (open.type === 'Admin' ? <button className="btn line" onClick={() => ask(open, { role: 'farmer' }, `Stop ${open.name} being an admin?`, 'Remove admin')}>Remove admin</button> : <button className="btn line" onClick={() => ask(open, { role: 'admin' }, `Make ${open.name} an admin?`, 'Make admin')}>Make admin</button>)}
            <button className="btn clear" onClick={() => setOpen(null)}>Close</button>
          </div>
        </Dialog>
      )}
      {change && <Confirm title={change.title} text={change.body.role === 'admin' ? 'Admins can see every member, change the site and refund payments.' : undefined} reason="Why?" yes={change.yes} danger onClose={() => setChange(null)} onYes={async (reason) => { await api.patch(`/admin/users/${change.m.id}`, { ...change.body, reason }); await reload(); }} />}
    </>
  );
};

/* ---------- messages ---------- */
interface Msg { id: string; name: string; contact: string; message: string; done: boolean; createdAt: string }
const Messages: React.FC = () => {
  const { data, error, reload } = useData<{ messages: Msg[] }>('/admin/contact');
  const act = useAction();
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <Top title="Messages" /><p className="lead">Sent from the contact form on the About page.</p><Problem>{act.error}</Problem>
      {!data.messages.length && <p className="note">No messages yet.</p>}
      <div>{data.messages.map((m) => (
        <article key={m.id} className="item"><div><h3>{m.name}</h3><p className="muted" style={{ overflowWrap: 'anywhere' }}><a href={m.contact.includes('@') ? `mailto:${m.contact}` : `tel:${m.contact.replace(/[^\d+]/g, '')}`}>{m.contact}</a>, {ago(m.createdAt)}</p><p style={{ marginTop: 10, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{m.message}</p></div>
          <button className="btn line sm" disabled={act.busy} onClick={() => act.run(async () => { await api.post(`/admin/contact/${m.id}/done`, { done: !m.done }); await reload(); })}>{m.done ? 'Answered. Undo' : 'Mark as answered'}</button></article>
      ))}</div>
    </>
  );
};

/* ---------- site details ---------- */
const SiteDetails: React.FC = () => {
  const { site } = useAuth();
  return <><Top title="Site details" />{site ? <SiteForm site={site} /> : <Loading />}</>;
};
const SiteForm: React.FC<{ site: Site }> = ({ site }) => {
  const { reloadSite } = useAuth();
  const [d, set] = useState({ phone: site.phone, email: site.email, address: site.address, policies: site.policies || DRAFT_POLICIES });
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  const put = (k: keyof typeof d) => (v: string) => { set({ ...d, [k]: v }); setSaved(false); };
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.put('/admin/site', d))) { setSaved(true); reloadSite(); } }}>
      <p className="lead">Anything you leave empty is not shown on the site.</p>
      <Field label="Phone number" type="tel" value={d.phone} onChange={put('phone')} /><Field label="Email address" type="email" value={d.email} onChange={put('email')} hint="Messages from the contact form are sent here too." /><Area label="Office address" rows={3} value={d.address} onChange={put('address')} />
      {!site.policies && <p className="note"><strong>These terms are a draft.</strong> The owner and a lawyer should agree the final wording before real payments start. Saving this page confirms them.</p>}
      <Area label="Terms, refunds and privacy" rows={22} value={d.policies} onChange={put('policies')} hint="Start a line with ## to make it a heading." />
      <Problem>{error}</Problem>{saved && <p className="note good" role="status">Saved. The site shows it now.</p>}
      <div><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
    </form>
  );
};
