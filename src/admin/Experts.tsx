import React, { useState } from 'react';
import { api, Idea, MyExpert, useData } from '../lib/api';
import { ago } from '../lib/format';
import { Link } from '../lib/router';
import { Area, Dialog, Face, Problem, useAction, Wait } from '../ui';

type Waiting = NonNullable<MyExpert['application']> & { userId: string; name: string; email: string; phone: string; already: boolean };
export interface ExpertInbox { applications: Waiting[]; ideas: (Idea & { name: string; personId: string })[] }

const Decide: React.FC<{ title: string; yes: string; approve: boolean; onSend: (note: string) => Promise<unknown>; onClose: () => void }> = ({ title, yes, approve, onSend, onClose }) => {
  const [note, setNote] = useState('');
  const { busy, error, run } = useAction();
  return (
    <Dialog title={title} onClose={onClose}>
      <form className="col gap-24" onSubmit={async (e) => { e.preventDefault(); if (await run(() => onSend(note))) onClose(); }}>
        <Area label={approve ? 'Message to them (optional)' : 'Tell them why'} rows={4} value={note} onChange={setNote} required={!approve} minLength={approve ? undefined : 5} hint="They get this by email and in their account." />
        <Problem>{error}</Problem>
        <div className="row"><button className={`btn ${approve ? '' : 'danger'}`} disabled={busy}>{busy ? 'Sending…' : yes}</button><button type="button" className="btn line" onClick={onClose}>Go back</button></div>
      </form>
    </Dialog>
  );
};

/** Experts and class ideas waiting for an answer. Shown above the list of people. */
export const ExpertsWaiting: React.FC<{ onChange: () => void }> = ({ onChange }) => {
  const { data, error, reload } = useData<ExpertInbox>('/admin/experts');
  const [pop, setPop] = useState<React.ReactNode>(null);
  if (!data) return <Wait error={error} retry={reload} />;
  const close = () => setPop(null);
  const answer = (path: string, body: object) => async (note: string) => { await api.post(path, { ...body, note }); await reload(); onChange(); };
  return (
    <>
      {data.applications.length > 0 && <section className="col" style={{ gap: 20 }}><h2>Experts waiting for your answer</h2>
        {data.applications.map((a) => (
          <article key={a.userId} className="pale box" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 36px' }}>
            <div style={{ flex: 'none', width: 110 }}><Face person={a} style={{ fontSize: 32 }} /></div>
            <div className="col" style={{ flex: '1 1 320px', gap: 12, overflowWrap: 'anywhere' }}>
              <h3 style={{ fontSize: 28 }}>{a.name}</h3>
              <p className="fact">{a.specialty}, {a.location}</p>
              {a.already && <p className="strong">Already on the site. These are changes to their profile.</p>}
              <p style={{ whiteSpace: 'pre-line' }}>{a.bio}</p>
              <p style={{ whiteSpace: 'pre-line' }}><strong>How to check:</strong> {a.proof}</p>
              <p><a href={`tel:${a.phone.replace(/[^\d+]/g, '')}`}>{a.phone}</a>, <a href={`mailto:${a.email}`}>{a.email}</a>, sent {ago(a.sentAt)}</p>
              <div className="row">
                <button className="btn" onClick={() => setPop(<Decide title={`Approve ${a.name}?`} yes="Approve" approve onSend={answer(`/admin/experts/${a.userId}/decide`, { approve: true, sentAt: a.sentAt })} onClose={close} />)}>Approve</button>
                <button className="btn line" onClick={() => setPop(<Decide title={`Say no to ${a.name}?`} yes="Send" approve={false} onSend={answer(`/admin/experts/${a.userId}/decide`, { approve: false, sentAt: a.sentAt })} onClose={close} />)}>Not yet</button>
              </div>
            </div>
          </article>
        ))}</section>}
      {data.ideas.length > 0 && <section className="col" style={{ gap: 14 }}><h2>Class ideas</h2><div>
        {data.ideas.map((i) => (
          <article key={i.id} className="item"><div><h3>{i.title}</h3><p className="muted" style={{ marginTop: 4 }}>{i.name}, {ago(i.createdAt)}</p><p style={{ marginTop: 10, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{i.details}</p></div>
            <div className="row">
              <button className="btn sm" onClick={() => setPop(<Decide title="Say yes to this class?" yes="Say yes" approve onSend={answer(`/admin/ideas/${i.id}/decide`, { accept: true })} onClose={close} />)}>Say yes</button>
              <button className="btn line sm" onClick={() => setPop(<Decide title="Say no to this class?" yes="Send" approve={false} onSend={answer(`/admin/ideas/${i.id}/decide`, { accept: false })} onClose={close} />)}>Say no</button>
            </div></article>
        ))}</div><p className="fine">After you say yes, agree the date and fee with them, then <Link href="/admin/webinars/new">add the webinar</Link>.</p></section>}
      {pop}
    </>
  );
};
