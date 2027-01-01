import React, { useEffect, useState } from 'react';
import { api, Person, useData, Webinar } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Prose } from '../lib/prose';
import { Link, useTitle } from '../lib/router';
import { Hatch, Rock } from '../motion';
import { Contacts } from '../Shell';
import { Area, Face, Failed, Field, Loading, Photo, Problem, TicketCard, useAction, Wait } from '../ui';

const ContactForm: React.FC = () => {
  const { user } = useAuth();
  // Filled in for members, who may only be recognised after the page has opened.
  const [typedName, setName] = useState<string | null>(null);
  const [typedContact, setContact] = useState<string | null>(null);
  const name = typedName ?? user?.name ?? '';
  const contact = typedContact ?? user?.email ?? '';
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useAction();
  if (sent) return <p className="note good" role="status" style={{ flex: '1.3 1 380px', alignSelf: 'flex-start' }}>Thank you. We have your message and will reply to {contact}.</p>;
  return (
    <form className="col" style={{ flex: '1.3 1 380px', gap: 20 }} onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.post('/contact', { name, contact, message, website }))) setSent(true); }}>
      <Field label="Your name" autoComplete="name" value={name} onChange={setName} required />
      <Field label="Email or phone number" value={contact} onChange={setContact} required minLength={6} />
      <Area label="How can we help?" rows={4} value={message} onChange={setMessage} required minLength={10} />
      <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
      <Problem>{error}</Problem>
      <div><button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button></div>
    </form>
  );
};

export const About: React.FC = () => {
  const { user } = useAuth();
  const { data, error, reload } = useData<{ people: Person[] }>('/people');
  useTitle('About us', 'Agro Inspo is an agro institute and consulting firm teaching young people poultry farming.');
  useEffect(() => { if (window.location.hash === '#contact') document.getElementById('contact')?.scrollIntoView(); }, [data]);
  const teach = data?.people.filter((p) => p.kind === 'facilitator') ?? [];
  const team = data?.people.filter((p) => p.kind === 'team') ?? [];
  return (
    <>
      <section className="yolk"><div className="wrap band-top">
        <h1 style={{ fontSize: 'clamp(50px, 8.4vw, 118px)' }}>We teach young people to farm and earn from it</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '36px 72px', alignItems: 'center', marginTop: 'clamp(28px, 4vw, 56px)' }}>
          <Hatch style={{ flex: '3 1 440px', minWidth: 0 }}><Photo n="uganda" eager style={{ width: '100%', height: 'clamp(280px, 42vw, 560px)', objectPosition: '50% 30%' }} /></Hatch>
          <p style={{ flex: '2 1 320px', minWidth: 0, fontSize: 'clamp(21px, 2.1vw, 27px)', lineHeight: 1.4 }}>Agro Inspo is an agro institute and consulting firm. Our classes are taught by people who farm. We are starting with poultry.</p>
        </div>
      </div></section>
      {!data && <section className="wrap band"><h2 style={{ marginBottom: 20 }}>Our experts</h2><Wait error={error} retry={reload} /></section>}
      {teach.length > 0 && (
        <section className="wrap band"><h2 style={{ marginBottom: 36 }}>Our experts</h2>
          <div className="grid" style={{ '--min': '230px', '--gap': '32px' } as React.CSSProperties}>{teach.map((p, i) => (
            <article key={p.id} className="col" style={{ gap: 14, textAlign: 'center', alignItems: 'center' }}><Rock delay={i * 0.12} style={{ width: 'min(270px, 48vw)' }}><Face person={p} /></Rock><div><h3><Link href={`/people/${p.id}`}>{p.name}</Link></h3><p className="muted" style={{ marginTop: 4 }}>{p.specialty}</p></div></article>
          ))}</div>
        </section>
      )}
      <section className="blue"><div className="wrap split" style={{ alignItems: 'center', gap: '22px 40px', paddingBlock: 'clamp(36px, 4vw, 56px)' }}>
        <div className="col" style={{ flex: '1 1 420px', gap: 12 }}><h2>Do you know poultry well?</h2><p style={{ fontSize: 19 }}>Teach a class with us. We check every expert before they teach.</p></div>
        <Link href={user ? '/account/expert' : '/signup?as=expert'} className="btn on-blue stack-btn">Teach with us</Link>
      </div></section>
      {team.length > 0 && (
        <section className="pale"><div className="wrap band"><h2 style={{ marginBottom: 30 }}>Our team</h2>
          <div className="grid" style={{ '--min': '280px', '--gap': '28px' } as React.CSSProperties}>{team.map((p) => (
            <div key={p.id} className="row" style={{ gap: 20, flexWrap: 'nowrap' }}><div style={{ flex: 'none', width: 100 }}><Face person={p} style={{ fontSize: 30 }} /></div><div><h3>{p.name}</h3><p className="muted" style={{ marginTop: 4 }}>{p.specialty}</p></div></div>
          ))}</div>
        </div></section>
      )}
      <section className="wrap band" id="contact" style={{ display: 'flex', flexWrap: 'wrap', gap: '40px 72px' }}>
        <div className="col" style={{ flex: '1 1 320px', gap: 18 }}><h2>Contact us</h2><p style={{ fontSize: 19 }}>Ask about a webinar, a payment or teaching with us.</p><Contacts /></div>
        <ContactForm />
      </section>
    </>
  );
};

export const PersonPage: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, reload } = useData<{ person: Person; webinars: Webinar[] }>(`/people/${id}`);
  useTitle(data?.person.name, data?.person.bio.slice(0, 160));
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const p = data.person;
  return (
    <>
      <section className="blue"><div className="wrap" style={{ paddingBlock: 'clamp(32px, 5vw, 72px)', display: 'flex', flexWrap: 'wrap', gap: '36px 72px', alignItems: 'center' }}>
        <div style={{ flex: '1 1 260px', maxWidth: 340 }}><Face person={p} style={{ fontSize: 90 }} /></div>
        <div className="col" style={{ flex: '2 1 400px', gap: 18 }}>
          <h1>{p.name}</h1><p style={{ fontSize: 24, fontWeight: 600 }}>{p.specialty}</p>
          {p.bio && <p style={{ fontSize: 19, whiteSpace: 'pre-line' }}>{p.bio}</p>}
          <p className="row wide-gap fact">{p.location && <span>{p.location}</span>}{p.checked && <span>Checked by Agro Inspo</span>}</p>
        </div>
      </div></section>
      {data.webinars.length > 0 && <section className="wrap band"><h2 style={{ marginBottom: 28 }}>Next webinars</h2><div className="col" style={{ gap: 20 }}>{data.webinars.map((w) => <TicketCard key={w.id} w={w} />)}</div></section>}
    </>
  );
};

/** Starting text until the owner saves their own in the admin (Site details). */
export const DRAFT_POLICIES = `## Refunds for webinars
If we cancel a webinar, you get all your money back. If a class is recorded and you could not attend, you still get the replay. To ask for a refund for any other reason, open "Payments and receipts" in your account.

## Refunds for e-books
If a file does not open or is not what was described, tell us within 7 days and we will fix it or refund you.

## Using the forum
Be respectful. Do not post adverts, private details or unsafe advice. We can remove posts and suspend accounts.

## What we teach
Our lessons are general guidance. For sick birds, speak to a vet. We cannot promise profits.

## Your information
We keep your name, contact details and purchases so we can run your account. Your name shows next to what you post on the forum. Payments are handled by Kora, and we do not see or keep your card details. We never sell your information. If you apply to teach, we also keep what you send us to check your experience, and only our team sees that. To have your account deleted, send us a message.`;

export const Policies: React.FC = () => {
  const { site } = useAuth();
  useTitle('Terms, refunds and privacy');
  return (
    <section className="wrap col gap-24" style={{ maxWidth: 900, paddingBlock: 'clamp(30px, 4vw, 60px) 80px' }}>
      <h1>Terms, refunds and privacy</h1>
      {site ? <Prose text={site.policies || DRAFT_POLICIES} /> : <Loading />}
      <div className="mt"><Link href="/about#contact" className="btn line">Ask us a question</Link></div>
    </section>
  );
};
