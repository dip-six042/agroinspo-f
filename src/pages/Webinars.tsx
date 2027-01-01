import React, { useEffect, useState } from 'react';
import { api, Payment, useData, Webinar } from '../lib/api';
import { useAuth } from '../lib/auth';
import { clock, date, naira, price, shortDay, span } from '../lib/format';
import { go, Link, useTitle } from '../lib/router';
import { m, useReducedMotion } from '../motion';
import { ArticleCard, Face, Failed, Field, Icon, Loading, Picture, Problem, seats, TicketCard, useAction } from '../ui';
import { RockingEgg } from '../loader';
import type { Article } from '../lib/api';

const PLAY = 'M8 5l11 7-11 7V5Z';

export const Webinars: React.FC = () => {
  const { data, error, reload } = useData<{ upcoming: Webinar[]; replays: Webinar[] }>('/webinars');
  useTitle('Webinars', 'Live online poultry farming classes. Join on your phone or laptop and watch the replay later.');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <section className="wrap band-top">
        <div className="split" style={{ marginBottom: 36 }}><h1>Webinars</h1><p className="lead" style={{ maxWidth: '36ch' }}>Join on your phone or laptop. If a class is recorded, the replay goes in your account.</p></div>
        {data.upcoming.length ? <div className="col" style={{ gap: 20 }}>{data.upcoming.map((w) => <TicketCard key={w.id} w={w} />)}</div> : (
          <div className="pale box col" style={{ alignItems: 'flex-start' }}><h2 className="h-sub">No classes are open yet</h2><p className="lead">New dates are posted on this page. Got a question now? Ask it on the forum.</p><Link href="/forum" className="btn">Go to the forum</Link></div>
        )}
      </section>
      {data.replays.length > 0 && (
        <section className="yolk"><div className="wrap band">
          <h2 style={{ marginBottom: 10 }}>Watch a replay</h2><p className="mb" style={{ fontSize: 19 }}>Included if you had a ticket for the class.</p>
          <div className="grid" style={{ '--min': '290px', '--gap': '28px' } as React.CSSProperties}>
            {data.replays.map((w, i) => (
              <article key={w.id} className="col" style={{ gap: 14 }}>
                <div style={{ position: 'relative' }}><Picture url={w.imageUrl} fallback={(['ghana', 'kampala', 'eggs'] as const)[i % 3]} style={{ width: '100%', aspectRatio: '16 / 10' }} /><span className="play"><Icon d={PLAY} size={28} /></span></div>
                <h3><Link href={w.myTicket ? `/webinars/${w.id}/ticket` : `/webinars/${w.id}`}>{w.title}</Link></h3>
                <p style={{ marginTop: -6 }}>{w.durationMin} minutes, {w.myTicket ? 'yours to watch' : price(w.replayPriceNgn!)}</p>
              </article>
            ))}
          </div>
        </div></section>
      )}
    </>
  );
};

/** What can be bought right now: a seat, a replay, or nothing. */
const offer = (w: Webinar) => {
  if (w.state === 'cancelled') return { note: 'This webinar was cancelled. Everyone who paid was refunded.' };
  if (w.state === 'ended') return w.replayReady && w.replayPriceNgn !== null ? { price: w.replayPriceNgn, label: 'The recorded class', button: w.replayPriceNgn ? 'Buy the replay' : 'Get the replay' } : { note: 'This class has finished.' };
  if (w.seatsLeft === 0) return { price: w.priceNgn, label: 'All the seats are taken' };
  return { price: w.priceNgn, label: w.recording ? 'One seat, with the replay' : 'One seat', button: w.priceNgn ? 'Pay and save my seat' : 'Save my seat' };
};

export const WebinarPage: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, reload } = useData<{ webinar: Webinar }>(`/webinars/${id}`);
  const w = data?.webinar;
  useTitle(w?.title, w?.description);
  if (!w) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const o = offer(w);
  const paid = w.priceNgn > 0;
  return (
    <>
      <section>
        <Picture url={w.imageUrl} fallback="layers" eager style={{ width: '100%', height: 'clamp(250px, 40vw, 520px)' }} sizes="100vw" />
        <div className="wrap"><div className="yolk" style={{ position: 'relative', marginTop: 'clamp(-150px, -11vw, -50px)', padding: 'clamp(22px, 3.5vw, 48px)', maxWidth: 900 }}>
          <h1 style={{ marginBottom: 18 }}>{w.title}</h1>
          <p className="row wide-gap fact"><span>{shortDay(w.startsAt)}</span><span>{span(w.startsAt, w.endsAt)}, Nigeria time</span><span>Online</span></p>
        </div></div>
      </section>
      <section className="wrap band" style={{ display: 'flex', flexWrap: 'wrap', flexDirection: 'row-reverse', gap: '48px 64px', alignItems: 'flex-start' }}>
        <aside style={{ flex: '1 1 320px', minWidth: 0, border: '2px solid var(--ink)' }}>
          {w.myTicket ? (
            <div className="col" style={{ padding: 28 }}><h2 className="h-sub">You have a ticket</h2><Link href={`/webinars/${w.id}/ticket`} className="btn full">Open my ticket</Link></div>
          ) : (
            <>
              {o.price !== undefined && <div style={{ padding: 28, borderBottom: '2px dashed var(--ink)' }}><p className="xl-head" style={{ fontSize: 76, lineHeight: 0.9 }}>{price(o.price)}</p><p className="fact" style={{ marginTop: 10 }}>{o.label}</p></div>}
              <div className="col" style={{ padding: '24px 28px 28px', gap: 18 }}>
                {o.button && <Link href={`/webinars/${w.id}/pay`} className="btn full" style={{ minHeight: 60, fontSize: 19 }}>{o.button}</Link>}
                {o.note && <p className="fact">{o.note}</p>}
                {w.state !== 'ended' && w.state !== 'cancelled' && <p className="fine">{[seats(w), paid && 'You get a full refund if we cancel.'].filter(Boolean).join(' ')}</p>}
              </div>
            </>
          )}
        </aside>
        <div className="col gap-56" style={{ flex: '999 1 460px' }}>
          <p style={{ fontSize: 22, lineHeight: 1.45, fontWeight: 500, whiteSpace: 'pre-line' }}>{w.description}</p>
          {w.outline.length > 0 && <div className="col" style={{ gap: 22 }}><h2>What you will learn</h2><ul className="ticks">{w.outline.map((t) => <li key={t}>{t}</li>)}</ul></div>}
          {w.facilitator && (
            <div className="row" style={{ gap: 28 }}>
              <div style={{ flex: 'none', width: 170 }}><Face person={w.facilitator} /></div>
              <div className="col" style={{ flex: '1 1 260px', gap: 10 }}><h2 style={{ fontSize: 40 }}>{w.facilitator.name}</h2><p className="fact">{w.facilitator.specialty}</p>{w.facilitator.visible && <Link href={`/people/${w.facilitator.id}`} className="arrow-link" style={{ fontSize: 17 }}>See their profile</Link>}</div>
            </div>
          )}
          <div className="col faq"><h2>Questions</h2><div>
            {([
              ['How do I join?', 'Open your ticket in your account and press “Join the webinar”. The button opens 30 minutes before we start. It works on a phone or a laptop.'],
              ['What if I miss it?', w.recording ? 'We record this class. The replay goes on your ticket when it is ready.' : 'This class is not recorded, so try to join on time.'],
              ...(paid ? [['Can I get my money back?', 'If we cancel, you get a full refund. See our terms and refunds page for everything else.']] : [])
            ] as [string, string][]).map(([q, a]) => <details key={q}><summary>{q}<Icon d="M12 5v14M5 12h14" size={26} /></summary><p>{a}</p></details>)}
          </div></div>
        </div>
      </section>
    </>
  );
};

/** Pages that need an account send people to log in and bring them back. */
export const NeedAccount: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  useEffect(() => { if (!loading && !user) go(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`, { replace: true }); }, [loading, user]);
  return user ? <>{children}</> : <Loading />;
};

export const Checkout: React.FC<{ id: string }> = ({ id }) => {
  const { user, setUser } = useAuth();
  const { data, error, reload } = useData<{ webinar: Webinar }>(`/webinars/${id}`);
  const [phone, setPhone] = useState(user!.phone);
  const { busy, error: problem, run } = useAction();
  const w = data?.webinar;
  useTitle(w && `Save your seat: ${w.title}`);
  if (!w) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const o = offer(w);
  if (w.myTicket || !o.button) return (
    <section className="wrap band col gap-24" style={{ alignItems: 'flex-start' }}><h1 className="h-mid">{w.myTicket ? 'You already have a ticket' : o.note || 'All the seats are taken'}</h1><Link className="btn" href={w.myTicket ? `/webinars/${id}/ticket` : '/webinars'}>{w.myTicket ? 'Open my ticket' : 'See other webinars'}</Link></section>
  );
  const replay = w.state === 'ended';
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const r = await api.post<{ status: string; checkoutUrl?: string }>(`/webinars/${id}/ticket`, { phone });
      if (r.checkoutUrl) { window.location.assign(r.checkoutUrl); return new Promise(() => {}); } // keep the button busy while the payment page opens
      if (phone !== user!.phone) setUser({ ...user!, phone });
      go(`/webinars/${id}/ticket`, { replace: true });
    });
  };
  return (
    <div className="halves">
      <aside className="yolk col" style={{ padding: 'clamp(28px, 5vw, 72px) clamp(16px, 4vw, 56px)', gap: 22 }}>
        <p><Link href={`/webinars/${id}`} className="strong">Back to the webinar</Link></p>
        <h2>{w.title}</h2>
        {replay ? <p className="fact">Recorded class, {w.durationMin} minutes</p> : <><p className="fact">{shortDay(w.startsAt)}, {clock(w.startsAt)} Nigeria time</p><p className="fact">Online{w.recording ? ', with the replay' : ''}</p></>}
        <div className="split rule" style={{ alignItems: 'baseline', paddingTop: 20 }}><span style={{ fontSize: 20, fontWeight: 700 }}>Total</span><span className="xl-head" style={{ fontSize: 52 }}>{price(o.price!)}</span></div>
      </aside>
      <form onSubmit={submit} className="col" style={{ flexGrow: 1.4, padding: 'clamp(28px, 5vw, 72px) clamp(16px, 5vw, 88px)', gap: 22 }}>
        <h1 style={{ fontSize: 'clamp(44px, 5.5vw, 72px)' }}>{replay ? 'Get the replay' : 'Save your seat'}</h1>
        <Field label="Your name" value={user!.name} onChange={() => {}} readOnly />
        <Field label="Email address" value={user!.email} onChange={() => {}} readOnly hint="We send your ticket here." />
        <Field label="Phone number (optional)" type="tel" autoComplete="tel" value={phone} onChange={setPhone} hint="Only used if the time changes." />
        <Problem>{problem}</Problem>
        <button className="btn big full" disabled={busy}>{busy ? 'Please wait…' : o.price ? `Pay ${naira(o.price)}` : 'Confirm'}</button>
        {!!o.price && <p className="fine muted">Pay by card or bank transfer on a secure Kora page. By paying you accept our <Link href="/policies">terms and refund rules</Link>.</p>}
      </form>
    </div>
  );
};

export const Ticket: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, reload } = useData<{ webinar: Webinar }>(`/webinars/${id}`);
  const { data: reading } = useData<{ articles: Article[] }>('/articles');
  const { busy, error: problem, run } = useAction();
  const [, tick] = useState(0);
  // The join button opens by itself when the time comes.
  useEffect(() => { const t = window.setInterval(() => tick((n) => n + 1), 15_000); return () => window.clearInterval(t); }, []);
  // Printed the first time only, so nobody waits for it when a class is starting.
  const still = useReducedMotion();
  const [printed] = useState(() => { try { return !!localStorage.getItem(`printed-${id}`); } catch { return true; } });
  const w = data?.webinar;
  useTitle(w && `Your ticket: ${w.title}`);
  if (!w) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  if (!w.myTicket) return (
    <section className="wrap band col gap-24" style={{ alignItems: 'flex-start' }}><h1 className="h-mid">You don’t have a ticket for this one</h1><p className="lead">If you just paid, it can take a minute to arrive.</p><div className="row"><button className="btn" onClick={reload}>Check again</button><Link href={`/webinars/${id}`} className="btn line">See the webinar</Link></div></section>
  );
  // Links open in a new tab; the tab is opened first so phones don't block it.
  const open = (what: 'join' | 'replay') => {
    const tab = window.open('', '_blank');
    run(async () => {
      try {
        const url = what === 'join' ? (await api.post<{ joinUrl: string }>(`/webinars/${id}/join`)).joinUrl : (await api.get<{ replayUrl: string }>(`/webinars/${id}/replay`)).replayUrl;
        if (tab) { tab.opener = null; tab.location.href = url; } else window.location.assign(url);
      } catch (e) { tab?.close(); throw e; }
    });
  };
  const now = Date.now();
  const joinable = now >= new Date(w.joinOpensAt).getTime() && now < new Date(w.endsAt).getTime() + 3600_000 && w.state !== 'cancelled';
  const over = w.state === 'ended' && !joinable;
  return (
    <>
      <section className="yolk"><div className="wrap" style={{ paddingBlock: 'clamp(32px, 5vw, 72px)' }}>
        <h1 style={{ marginBottom: 12 }}>{w.state === 'cancelled' ? 'This webinar was cancelled' : w.replayReady ? 'Your replay' : over ? 'This class has finished' : 'Your seat is saved'}</h1>
        <p className="lead" style={{ marginBottom: 36 }}>{w.state === 'cancelled' ? 'If you paid, your money is on its way back to you.' : w.replayReady ? 'Watch it as many times as you like.' : over ? (w.recording ? 'We will email you when the replay is ready.' : 'Thank you for coming.') : 'We have emailed your ticket. We will remind you a day before and an hour before.'}</p>
        {/* The ticket comes out of a printer slot. */}
        <div className="slot"><m.div className="pass" initial={still || printed ? false : { y: '-101%' }} onAnimationComplete={() => { try { localStorage.setItem(`printed-${id}`, '1'); } catch { /* private window */ } }} animate={{ y: 0 }} transition={{ duration: 1.1, ease: [0.45, 0, 0.15, 1], delay: 0.3 }}>
          <div><h2>{w.title}</h2><p className="row wide-gap fact"><span>{shortDay(w.startsAt)}</span><span>{span(w.startsAt, w.endsAt)}, Nigeria time</span></p></div>
          <div>
            {w.replayReady ? <><h3>Replay</h3><button className="btn" disabled={busy} onClick={() => open('replay')}>Watch the replay</button></>
              : over || w.state === 'cancelled' ? <p className="fact">Nothing to join now.</p>
              : <><h3>Joining link</h3><p className="muted">{joinable ? 'The class opens in Zoom or Google Meet.' : 'This button opens 30 minutes before we start.'}</p><button className="btn" style={{ minHeight: 58, fontSize: 18 }} disabled={!joinable || busy} onClick={() => open('join')}>Join the webinar</button>{w.recording && <p className="fine muted">This class is recorded. By joining you agree to that.</p>}</>}
            <Problem>{problem}</Problem>
          </div>
        </m.div></div>
        <div className="row mt"><Link href="/account" className="btn line">Go to my account</Link><Link href="/forum" className="btn line">Ask a question on the forum</Link></div>
      </div></section>
      {!!reading?.articles.length && !over && <section className="wrap band"><h2 className="mb">While you wait</h2><div className="grid" style={{ '--min': '280px', '--gap': '28px' } as React.CSSProperties}>{reading.articles.slice(0, 3).map((a) => <ArticleCard key={a.id} a={a} />)}</div></section>}
    </>
  );
};

/** Where the payment company sends people back to. */
export const PaymentResult: React.FC<{ reference: string }> = ({ reference }) => {
  const [p, setP] = useState<Payment | null>(null);
  const [tries, setTries] = useState(0);
  useTitle('Your payment');
  useEffect(() => {
    let gone = false;
    let t = 0;
    const check = async (n: number) => {
      const r = await api.get<{ payment: Payment }>(`/payments/${encodeURIComponent(reference)}`).catch(() => null);
      if (gone) return;
      if (r?.payment.status === 'successful' && r.payment.purpose === 'event_ticket') return go(`/webinars/${r.payment.subjectId}/ticket`, { replace: true });
      if (r) setP(r.payment);
      if (r && !['initiated', 'pending'].includes(r.payment.status)) return;
      setTries(n + 1);
      if (n < 20) t = window.setTimeout(() => check(n + 1), 2000);
    };
    check(0);
    return () => { gone = true; window.clearTimeout(t); };
  }, [reference]);
  const done = p?.status === 'successful';
  const failed = p?.status === 'failed';
  const review = p?.status === 'under_review';
  const waiting = !p || ['initiated', 'pending'].includes(p.status);
  if (!p && tries < 20) return <Loading />;
  const retry = p?.purpose === 'event_ticket' ? `/webinars/${p.subjectId}/pay` : '/books';
  return (
    <section className="yolk" style={{ minHeight: '60vh' }}><div className="wrap band col gap-24" style={{ alignItems: 'flex-start' }}>
      <h1 className="h-mid" role="status">{done ? 'Thank you, it’s yours' : failed ? 'The payment didn’t go through' : review ? 'We are checking this payment' : waiting && tries < 20 ? 'Waiting for your payment' : 'We haven’t received the payment yet'}</h1>
      <p className="lead" style={{ maxWidth: '48ch' }}>
        {done ? 'Your e-book is in your account. You can download it now.' : failed ? 'You were not charged for this. You can try again with another card or a bank transfer.' : review ? 'The amount we received doesn’t match. We will contact you.' : 'If you paid by transfer it can take a few minutes. You don’t need to pay again: your ticket or e-book will show in your account.'}
      </p>
      {p && <p>{p.description}, {naira(p.amountNgn)}<br /><span className="muted">Reference {p.reference}, {date(p.createdAt)}</span></p>}
      {waiting && tries < 20 && <div className="egg-wait"><RockingEgg /></div>}
      <div className="row"><Link href="/account" className="btn">Go to my account</Link>{!done && !review && p && <Link href={retry} className="btn line">Try the payment again</Link>}</div>
    </div></section>
  );
};
