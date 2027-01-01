import React, { useState } from 'react';
import { api, MyExpert, useData } from '../lib/api';
import { useAuth } from '../lib/auth';
import { naira, plural, shortDay } from '../lib/format';
import { Link, useTitle } from '../lib/router';
import { Area, Face, Failed, Field, Loading, PictureField, Problem, useAction } from '../ui';
import { ConfirmEmail } from './Forum';

/** What an expert tells us. Nothing here is public until the admin approves it. */
const ProfileForm: React.FC<{ x: MyExpert; onSent: (x: MyExpert) => void; onCancel?: () => void }> = ({ x, onSent, onCancel }) => {
  const { user, setUser } = useAuth();
  const old = x.application ?? x.profile;
  const [d, set] = useState({ specialty: old?.specialty ?? '', bio: old?.bio ?? '', location: old?.location ?? '', proof: x.application?.proof ?? '', phone: user!.phone, photoId: old?.photoId ?? null, photoUrl: old?.photoUrl ?? '' });
  const { busy, error, run } = useAction();
  const put = <K extends keyof typeof d>(k: K) => (v: (typeof d)[K]) => set((o) => ({ ...o, [k]: v }));
  const send = () => run(async () => {
    const { photoUrl, ...body } = d;
    const next = await api.put<MyExpert>('/me/expert', body);
    setUser({ ...user!, phone: d.phone, role: ['farmer', 'enthusiast'].includes(user!.role) ? 'specialist' : user!.role });
    onSent(next);
  });
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <Field label="What you can teach" value={d.specialty} onChange={put('specialty')} required minLength={3} maxLength={120} hint="Example: Layers and egg production" />
      <Area label="About you" rows={6} value={d.bio} onChange={put('bio')} required minLength={40} maxLength={1500} hint="Your farm or your work, how many birds you keep and your years of experience. This goes on the site." />
      <Field label="State" value={d.location} onChange={put('location')} required minLength={2} maxLength={80} hint="Example: Oyo State" />
      {user!.emailVerified && <PictureField label="Your photo" egg to="/me/expert/photo" url={d.photoUrl} onChange={(id, url) => { put('photoId')(id); put('photoUrl')(url); }} />}
      <fieldset className="pale box col gap-24" style={{ border: 0, margin: 0 }}>
        <h2 className="h-sub">Only our team sees this</h2>
        <Area label="How can we check?" rows={4} value={d.proof} onChange={put('proof')} required minLength={10} maxLength={1500} hint="A certificate or licence number, where your farm is, or someone we can call who knows your work." />
        <Field label="Phone number" type="tel" autoComplete="tel" value={d.phone} onChange={put('phone')} required minLength={7} />
      </fieldset>
      <Problem>{error}</Problem>
      <div className="row"><button className="btn" disabled={busy || !user!.emailVerified}>{busy ? 'Sending…' : 'Send for approval'}</button>{onCancel && <button type="button" className="btn line" onClick={onCancel}>Go back</button>}</div>
    </form>
  );
};

const IdeaForm: React.FC<{ onSent: (x: MyExpert) => void }> = ({ onSent }) => {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); if (await run(async () => onSent(await api.post<MyExpert>('/me/expert/ideas', { title, details })))) { setTitle(''); setDetails(''); setSent(true); } }}>
      <Field label="Class title" value={title} onChange={(v) => { setTitle(v); setSent(false); }} required minLength={5} maxLength={140} hint="Example: Vaccines for your first 100 birds" />
      <Area label="What people will learn" rows={5} value={details} onChange={setDetails} required minLength={20} maxLength={3000} hint="One point on each line." />
      <Problem>{error}</Problem>
      {sent && <p className="note good" role="status">Thank you. We have your idea and will answer you here.</p>}
      <div><button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send my idea'}</button></div>
    </form>
  );
};

const IDEA: Record<string, [string, boolean]> = { new: ['Waiting for an answer', false], accepted: ['We said yes', true], declined: ['Not for now', false] };
const CLASS: Record<string, string> = { upcoming: 'Coming up', live: 'On now', ended: 'Finished', cancelled: 'Cancelled' };

const Status: React.FC<{ x: MyExpert }> = ({ x }) => {
  const a = x.application;
  if (!a || a.status === 'approved') return null;
  return a.status === 'waiting'
    ? <div className="note" role="status"><strong>{x.profile ? 'Your changes are waiting.' : 'We have your details.'}</strong> {x.profile ? 'The site shows your old profile until we approve the new one.' : 'We will check them and may call you. You will get an email with our answer.'}</div>
    : <div className="note bad" role="status">We can’t approve {x.profile ? 'your changes' : 'your profile'} yet. {a.note} You can change it and send it again.</div>;
};

export const ExpertPage: React.FC = () => {
  const { data: x, error, reload, setData } = useData<MyExpert>('/me/expert');
  const [edit, setEdit] = useState(false);
  useTitle('Teaching');
  if (!x) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const sent = (next: MyExpert) => { setData(next); setEdit(false); window.scrollTo(0, 0); };
  const crumb = <p><Link href="/account" className="strong">My account</Link></p>;

  if (!x.profile) {
    const waiting = x.application?.status === 'waiting';
    return (
      <>
        <section className="yolk"><div className="wrap col gap-24" style={{ paddingBlock: 'clamp(28px, 4vw, 56px)' }}>
          {crumb}<h1>{waiting ? 'We are checking your details' : 'Teach with us'}</h1>
          {!waiting && <p className="lead" style={{ maxWidth: '52ch' }}>Tell us what you know and how we can check it. Once we approve you, your profile goes on the site and you can suggest classes.</p>}
          <ConfirmEmail why="You need to do this before you can send us your details." /><Status x={x} />
        </div></section>
        <section className="wrap band">{waiting && !edit ? <button className="btn line" onClick={() => setEdit(true)}>Change what I sent</button> : <ProfileForm x={x} onSent={sent} onCancel={waiting ? () => setEdit(false) : undefined} />}</section>
      </>
    );
  }
  const p = x.profile;
  return (
    <>
      <section className="blue"><div className="wrap" style={{ paddingBlock: 'clamp(28px, 4vw, 56px)', display: 'flex', flexWrap: 'wrap', gap: '28px 56px', alignItems: 'center' }}>
        <div style={{ flex: 'none', width: 170 }}><Face person={p} style={{ fontSize: 48 }} /></div>
        <div className="col" style={{ flex: '1 1 320px', gap: 16, alignItems: 'flex-start' }}>
          <h1>{p.name}</h1><p style={{ fontSize: 22, fontWeight: 600 }}>{p.specialty}</p>
          <div className="row">{p.visible && <Link href={`/people/${p.id}`} className="btn on-blue">See my page</Link>}<button className="btn line" onClick={() => setEdit(!edit)}>{edit ? 'Close' : 'Change my profile'}</button></div>
        </div>
      </div></section>
      <section className="wrap col gap-36" style={{ paddingBlock: 'clamp(30px, 4vw, 60px) 80px' }}>
        {crumb}<ConfirmEmail why="You need to do this before you can suggest a class." /><Status x={x} />
        {edit && <div className="col gap-24"><h2>Change my profile</h2><p className="lead">We check changes before they go on the site.</p><ProfileForm x={x} onSent={sent} onCancel={() => setEdit(false)} /></div>}
        <div className="col" style={{ gap: 20 }}>
          <h2>Classes you teach</h2>
          {x.classes.length ? <div>{x.classes.map((c) => (
            <article key={c.id} className="item">
              <div><h3><Link href={`/webinars/${c.id}`}>{c.title}</Link></h3>
                <p className="row wide-gap fact" style={{ marginTop: 8 }}><span>{shortDay(c.startsAt)}</span><span>{CLASS[c.state]}</span><span>{c.capacity ? `${c.seatsTaken} of ${c.capacity} seats taken` : `${plural(c.seatsTaken, 'seat')} taken`}</span></p>
                {c.feeNgn > 0 && c.state !== 'cancelled' && <p style={{ marginTop: 6 }}>Your fee: <strong>{naira(c.feeNgn)}</strong>, {c.feePaid ? 'paid' : 'not paid yet'}</p>}</div>
              {c.joinUrl && <a href={c.joinUrl} target="_blank" rel="noreferrer" className="btn line sm">Open the class link</a>}
            </article>
          ))}</div> : <p className="lead">Your classes show here once we put them on the site.</p>}
        </div>
        <div className="grid" style={{ '--min': '380px', '--gap': '56px' } as React.CSSProperties}>
          <div className="col gap-24"><h2>Suggest a class</h2><IdeaForm onSent={setData} /></div>
          {x.ideas.length > 0 && <div className="col" style={{ gap: 20 }}><h2>Your ideas</h2><div>{x.ideas.map((i) => <article key={i.id} className="item"><div><h3>{i.title}</h3>{i.note && <p style={{ marginTop: 5 }}>{i.note}</p>}</div><span className={`tag ${IDEA[i.status][1] ? '' : 'warn'}`}>{IDEA[i.status][0]}</span></article>)}</div></div>}
        </div>
      </section>
    </>
  );
};
