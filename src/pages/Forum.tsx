import React, { useEffect, useState } from 'react';
import { api, Question, Reply, useData } from '../lib/api';
import { useAuth } from '../lib/auth';
import { ago, plural } from '../lib/format';
import { go, Link, usePath, useTitle } from '../lib/router';
import { Area, Confirm, Copy, Dialog, Failed, Field, FileButton, Loading, PHOTO_FILES, Problem, QuestionRow, SearchBox, Select, useAction, Wait } from '../ui';

interface List { sections: string[]; questions: Question[]; nextBefore: string | null }
const hrefFor = (section: string, q: string) => { const p = new URLSearchParams({ ...(section && { section }), ...(q && { q }) }).toString(); return p ? `/forum?${p}` : '/forum'; };

export const Forum: React.FC = () => {
  const params = new URLSearchParams(usePath().split('?')[1]);
  const section = params.get('section') || '';
  const q = params.get('q') || '';
  const path = hrefFor(section, q);
  const { data, error, reload } = useData<List>(path);
  const [more, setMore] = useState<{ path: string; list: Question[]; next: string | null }>({ path, list: [], next: null });
  const { busy, error: problem, run } = useAction();
  useTitle('Forum', 'Ask other poultry farmers about feed, health, housing, broilers, layers and selling.');
  useEffect(() => setMore({ path, list: [], next: null }), [path]);
  const extra = more.path === path ? more : { list: [], next: null };
  const next = extra.list.length ? extra.next : data?.nextBefore;
  const load = () => run(async () => {
    const r = await api.get<List>(`${path}${path.includes('?') ? '&' : '?'}before=${encodeURIComponent(next!)}`);
    setMore({ path, list: [...extra.list, ...r.questions], next: r.nextBefore });
  });
  return (
    <>
      <section className="blue"><div className="wrap" style={{ paddingBlock: 'clamp(30px, 4vw, 60px) clamp(30px, 4vw, 52px)' }}>
        <div className="split" style={{ marginBottom: 26 }}><h1>Ask a farmer</h1><Link href="/forum/ask" className="btn on-blue">Ask a question</Link></div>
        <SearchBox label="Search questions" value={q} onBlue onSearch={(v) => go(hrefFor(section, v))} />
      </div></section>
      {!data ? (error ? <Failed error={error} retry={reload} /> : <Loading />) : (
        <section className="wrap" style={{ paddingBlock: 'clamp(28px, 3.5vw, 48px) 80px' }}>
          <nav className="tabs" aria-label="Sections">{['', ...data.sections].map((s) => <Link key={s} href={hrefFor(s, q)} aria-current={s === section ? 'page' : undefined}>{s || 'All'}</Link>)}</nav>
          {q && <p className="mt fact">Questions with “{q}”. <Link href={hrefFor(section, '')}>Clear search</Link></p>}
          {data.questions.length ? <div className="rule mt">{[...data.questions, ...extra.list].map((x) => <QuestionRow key={x.id} q={x} />)}</div>
            : <div className="note mt col" style={{ alignItems: 'flex-start', padding: 28 }}><p style={{ fontSize: 19 }}>{q ? 'Nobody has asked that yet.' : 'No questions here yet. You can ask the first one.'}</p><Link href="/forum/ask" className="btn sm">Ask a question</Link></div>}
          <Problem>{problem}</Problem>
          {next && <button className="btn line mt" disabled={busy} onClick={load}>{busy ? 'Loading…' : 'Show more questions'}</button>}
        </section>
      )}
    </>
  );
};

const REASONS: [string, string][] = [['spam', 'It’s an advert'], ['misinformation', 'Unsafe or wrong advice'], ['scam', 'It’s a scam'], ['harassment', 'It’s abusive'], ['inappropriate', 'It doesn’t belong here'], ['other', 'Something else']];
const Report: React.FC<{ type: 'post' | 'comment'; id: string; onClose: () => void }> = ({ type, id, onClose }) => {
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <Dialog title={sent ? 'Thank you' : 'Report this post'} onClose={onClose}>
      {sent ? <><p>We will read it and remove it if it breaks our rules.</p><button className="btn" onClick={onClose}>Close</button></> : (
        <form className="col gap-24" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.post('/reports', { targetType: type, targetId: id, reason, details }))) setSent(true); }}>
          <Select label="What is wrong?" value={reason} onChange={setReason} options={REASONS} />
          <Area label="Anything to add? (optional)" rows={3} value={details} onChange={setDetails} />
          <Problem>{error}</Problem>
          <div className="row"><button className="btn" disabled={busy}>Send report</button><button type="button" className="btn line" onClick={onClose}>Go back</button></div>
        </form>
      )}
    </Dialog>
  );
};

/** Shown to members who haven't pressed the link in their email yet. */
export const ConfirmEmail: React.FC<{ why?: string }> = ({ why = 'You need to do this before you can post on the forum.' }) => {
  const { user, resend, devLink } = useAuth();
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState(false);
  if (!user || user.emailVerified) return null;
  return (
    <div className="note col" style={{ alignItems: 'flex-start', gap: 10 }}>
      <p><strong>Confirm your email address.</strong> We sent a link to {user.email}. {why}</p>
      {devLink && <p><a href={devLink}>Test link (only on this computer)</a></p>}
      <Problem>{error}</Problem>
      {sent ? <p className="strong" role="status">Sent. Check your spam folder too.</p> : <button className="btn line sm" disabled={busy} onClick={async () => { if (await run(resend)) setSent(true); }}>Send it again</button>}
    </div>
  );
};

export const Thread: React.FC<{ id: string }> = ({ id }) => {
  const { user } = useAuth();
  const { data, error, reload, setData } = useData<{ question: Question }>(`/forum/${id}`);
  const { data: r, error: noReplies, reload: reloadReplies } = useData<{ comments: Reply[] }>(`/posts/${id}/comments`);
  const [text, setText] = useState('');
  const [pop, setPop] = useState<{ what: 'report' | 'delete'; type: 'post' | 'comment'; id: string } | null>(null);
  const post = useAction();
  const small = useAction();
  const q = data?.question;
  useTitle(q?.title, q?.body.slice(0, 160));
  if (!q) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const login = () => go(`/login?next=${encodeURIComponent(`/forum/${id}`)}`);
  const canDelete = (author: string) => user && (user.id === author || user.role === 'admin');
  const replies = r?.comments ?? [];
  const tools = (type: 'post' | 'comment', target: string, author: string) => (
    <>
      {user?.id !== author && <button className="btn clear sm" onClick={() => (user ? setPop({ what: 'report', type, id: target }) : login())}>Report</button>}
      {canDelete(author) && <button className="btn clear sm" onClick={() => setPop({ what: 'delete', type, id: target })}>Delete</button>}
    </>
  );
  return (
    <>
      <section className="yolk"><div className="wrap col" style={{ maxWidth: 940, paddingBlock: 'clamp(28px, 4vw, 56px)', gap: 20 }}>
        <p><Link href="/forum" className="strong">Forum</Link> / <Link href={hrefFor(q.section, '')}>{q.section}</Link></p>
        <h1 className="h-mid" style={{ overflowWrap: 'anywhere' }}>{q.title}</h1>
        <p className="strong">{q.author.name}, {ago(q.createdAt)}</p>
        {q.body && <p style={{ fontSize: 20, lineHeight: 1.6, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{q.body}</p>}
        {q.imageUrl && <img src={q.imageUrl} alt="Photo added to this question" style={{ maxHeight: 560, width: 'auto', objectFit: 'contain' }} />}
        <div className="row">
          <button className="btn line sm" aria-pressed={q.saved} disabled={small.busy} onClick={() => (user ? small.run(async () => { const s = await api.post<{ saved: boolean }>(`/posts/${id}/save`); setData({ question: { ...q, saved: s.saved } }); }) : login())}>{q.saved ? 'Saved' : 'Save'}</button>
          <Copy />{tools('post', q.id, q.author.id)}
        </div>
      </div></section>
      <section className="wrap" style={{ maxWidth: 940, paddingBlock: '44px 76px' }}>
        <h2 style={{ marginBottom: 22 }}>{!r ? 'Replies' : replies.length ? plural(replies.length, 'reply', 'replies') : 'No replies yet'}</h2>
        {!r && <Wait error={noReplies} retry={reloadReplies} />}
        <Problem>{small.error}</Problem>
        {replies.map((c) => (
          <article key={c.id} className="reply">
            <span className="egg-ini" aria-hidden="true">{c.author.name[0]?.toUpperCase()}</span>
            <div>
              <p className="row" style={{ gap: '6px 10px' }}><strong>{c.author.name}</strong>{c.fromFacilitator && <span className="tag solid">Expert</span>}<span className="muted">{ago(c.createdAt)}</span></p>
              <p className="text">{c.body}</p>
              <div className="row" style={{ gap: 8 }}>
                {user?.id !== c.author.id ? <button className="btn line sm" aria-pressed={c.helpful} disabled={small.busy} onClick={() => (user ? small.run(async () => { await api.post(`/comments/${c.id}/helpful`); await reloadReplies(); }) : login())}>Helpful{c.helpfulCount ? ` (${c.helpfulCount})` : ''}</button>
                  : c.helpfulCount > 0 && <span className="fine">{c.helpfulCount} found this helpful</span>}
                {tools('comment', c.id, c.author.id)}
              </div>
            </div>
          </article>
        ))}
        <div className="rule" style={{ paddingTop: 30 }}>
          {!user ? <div className="row"><p className="lead">Log in to reply.</p><button className="btn sm" onClick={login}>Log in</button></div> : !user.emailVerified ? <ConfirmEmail /> : (
            <form className="col" onSubmit={async (e) => { e.preventDefault(); if (await post.run(async () => { await api.post(`/posts/${id}/comments`, { body: text }); await reloadReplies(); })) setText(''); }}>
              <Area label="Your reply" rows={4} value={text} onChange={setText} maxLength={2000} required hint="Be kind and say what worked for you." />
              <Problem>{post.error}</Problem>
              <div><button className="btn" disabled={post.busy || !text.trim()}>{post.busy ? 'Posting…' : 'Post reply'}</button></div>
            </form>
          )}
        </div>
      </section>
      {pop?.what === 'report' && <Report type={pop.type} id={pop.id} onClose={() => setPop(null)} />}
      {pop?.what === 'delete' && <Confirm title={pop.type === 'post' ? 'Delete this question?' : 'Delete this reply?'} text={pop.type === 'post' ? 'The replies will go too.' : undefined} yes="Delete" danger onClose={() => setPop(null)}
        onYes={async () => { await api.del(pop.type === 'post' ? `/posts/${pop.id}` : `/comments/${pop.id}`); if (pop.type === 'post') go('/forum', { replace: true }); else await reloadReplies(); }} />}
    </>
  );
};

export const Ask: React.FC = () => {
  const { user, site } = useAuth();
  const [title, setTitle] = useState('');
  const [section, setSection] = useState('');
  const [body, setBody] = useState('');
  const [photo, setPhoto] = useState<{ id: string; view: string } | null>(null);
  const { busy, error, run } = useAction();
  const pic = useAction();
  useTitle('Ask a question');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => { const r = await api.post<{ question: Question }>('/forum', { title, section: section || site?.sections[0], body, photoId: photo?.id }); go(`/forum/${r.question.id}`, { replace: true }); });
  };
  return (
    <form className="wrap col gap-24" style={{ maxWidth: 820, paddingBlock: 'clamp(30px, 4vw, 60px) 80px' }} onSubmit={submit}>
      <h1>Ask a question</h1>
      <ConfirmEmail />
      <Field label="Your question" value={title} onChange={setTitle} minLength={10} maxLength={160} required hint="Example: How many birds fit in a 10 by 12 ft room?" />
      <Select label="Section" value={section} onChange={setSection} options={site?.sections ?? []} />
      <Area label="More details" rows={7} value={body} onChange={setBody} maxLength={5000} hint="Tell us the age and number of birds, and what you have tried." />
      <div className="row">
        {photo && <img src={photo.view} alt="Your photo" style={{ width: 140, height: 100 }} />}
        <FileButton accept={PHOTO_FILES} shrink disabled={pic.busy || !user?.emailVerified} onFile={(f) => pic.run(async () => { const r = await api.upload<{ photoId: string }>('/posts/photos', f); setPhoto({ id: r.photoId, view: URL.createObjectURL(f) }); })}>{pic.busy ? 'Adding…' : photo ? 'Change photo' : 'Add a photo'}</FileButton>
        {photo && <button type="button" className="btn clear sm" onClick={() => setPhoto(null)}>Remove</button>}
      </div>
      <Problem>{pic.error || error}</Problem>
      <div className="row"><button className="btn" disabled={busy || !user?.emailVerified}>{busy ? 'Posting…' : 'Post question'}</button><Link href="/forum" className="btn line">Cancel</Link></div>
      <p className="note"><strong>Birds dying quickly?</strong> Call a vet now. The forum may be too slow.</p>
    </form>
  );
};
