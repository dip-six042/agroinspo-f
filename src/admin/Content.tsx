// The things the team publishes: webinars, articles, e-books and people.
import React, { useEffect, useRef, useState } from 'react';
import { api, Article, Person, ShopBook, useData, Webinar } from '../lib/api';
import { date, fromInputs, naira, plural, price, shortDay, toInputs } from '../lib/format';
import { go, Link } from '../lib/router';
import { ArticleBody } from '../pages/Learn';
import { Area, BookCover, Check, Confirm, Dialog, Failed, Field, FileButton, Loading, PHOTO_FILES, PictureField, Problem, Select, useAction } from '../ui';
import { Top } from './Admin';
import { ExpertsWaiting } from './Experts';
import { Table, Tag } from './Table';

const Saved: React.FC<{ on: boolean; children?: React.ReactNode }> = ({ on, children = 'Saved.' }) => (on ? <p className="note good" role="status">{children}</p> : null);
/** Asks before leaving the page with unsaved writing. */
const useUnsaved = (dirty: boolean) => useEffect(() => {
  if (!dirty) return;
  const warn = (e: BeforeUnloadEvent) => e.preventDefault();
  window.addEventListener('beforeunload', warn);
  return () => window.removeEventListener('beforeunload', warn);
}, [dirty]);

/* ---------- webinars ---------- */
const STATE: Record<string, [string, boolean]> = { upcoming: ['Open', true], live: ['On now', true], ended: ['Finished', false], cancelled: ['Cancelled', false] };
export const WebinarList: React.FC = () => {
  const { data, error, reload } = useData<{ webinars: Webinar[] }>('/admin/webinars');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <Top title="Webinars"><Link href="/admin/webinars/new" className="btn">New webinar</Link></Top>
      {data.webinars.length ? <Table min={760} heads={['Title', 'Date', 'Price', 'Seats taken', 'Status', '']} rows={data.webinars.map((w) => {
        const [label, ok] = w.published ? STATE[w.state] : ['Draft', false];
        return { key: w.id, cells: [w.title, shortDay(w.startsAt), price(w.priceNgn), `${w.sold}${w.capacity ? ` of ${w.capacity}` : ''}`, <span className="row" style={{ gap: 6 }}><Tag ok={ok}>{label}</Tag>{w.published && w.state === 'upcoming' && !w.joinUrl && <Tag>No link</Tag>}</span>, <Link href={`/admin/webinars/${w.id}`} className="btn line sm">Edit</Link>] };
      })} /> : <p className="note">You haven’t added a webinar yet.</p>}
    </>
  );
};

export const WebinarForm: React.FC<{ id: string }> = ({ id }) => {
  const fresh = id === 'new';
  const { data, error, reload } = useData<{ webinar: Webinar }>(fresh ? null : `/webinars/${id}`);
  const { data: people } = useData<{ people: Person[] }>('/admin/people');
  if ((!fresh && !data) || !people) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return <WebinarEditor w={data?.webinar} people={people.people.filter((p) => p.kind === 'facilitator')} reload={reload} />;
};
const WebinarEditor: React.FC<{ w?: Webinar; people: Person[]; reload: () => Promise<void> }> = ({ w, people, reload }) => {
  const [d, set] = useState(() => ({
    title: w?.title ?? '', description: w?.description ?? '', outline: w?.outline.join('\n') ?? '', ...(w ? toInputs(w.startsAt) : { day: '', time: '10:00' }), durationMin: String(w?.durationMin ?? 90), priceNgn: String(w?.priceNgn ?? 5000), capacity: w ? String(w.capacity ?? '') : '50',
    joinUrl: w?.joinUrl ?? '', imageId: w?.imageId ?? null, imageUrl: w?.imageUrl ?? '', recording: w?.recording ?? true, facilitatorId: w?.facilitatorId ?? '', facilitatorFeeNgn: String(w?.facilitatorFeeNgn || ''), facilitatorPaid: w?.facilitatorPaid ?? false, otherCostsNgn: String(w?.otherCostsNgn || '')
  }));
  const [saved, setSaved] = useState('');
  const [dirty, setDirty] = useState(false);
  const [pop, setPop] = useState<'cancel' | 'delete' | 'people' | null>(null);
  const { busy, error, run } = useAction();
  useUnsaved(dirty);
  const put = <K extends keyof typeof d>(k: K) => (v: (typeof d)[K]) => { set((x) => ({ ...x, [k]: v })); setSaved(''); setDirty(true); };
  const save = (published: boolean) => run(async () => {
    const { day, time, imageUrl, ...rest } = d;
    // Keep the exact old time unless it was changed.
    const startsAt = w && toInputs(w.startsAt).day === day && toInputs(w.startsAt).time === time ? w.startsAt : fromInputs(day, time);
    const body = { ...rest, startsAt, published };
    const r = w ? await api.patch<{ webinar: Webinar }>(`/admin/webinars/${w.id}`, body) : await api.post<{ webinar: Webinar }>('/admin/webinars', body);
    setDirty(false);
    if (!w) return go(`/admin/webinars/${r.webinar.id}`, { replace: true });
    await reload();
    setSaved(published ? 'Saved. The site shows it now.' : 'Draft saved.');
  });
  const lengths = [...new Set(['60', '90', '120', d.durationMin])].sort((a, b) => Number(a) - Number(b)).map((m) => [m, `${m} minutes`] as [string, string]);
  const over = w && ['ended', 'cancelled'].includes(w.state);
  return (
    <>
      <Top title={w ? 'Edit webinar' : 'New webinar'}>{w && (w.published ? <Tag ok={STATE[w.state][1]}>{STATE[w.state][0]}</Tag> : <Tag>Draft</Tag>)}{w && <button className="btn line sm" onClick={() => setPop('people')}>{plural(w.sold!, 'person', 'people')} booked</button>}</Top>
      {w?.state === 'ended' && <ReplayForm w={w} reload={reload} />}
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(true); }}>
        <Field label="Title" value={d.title} onChange={put('title')} required minLength={5} maxLength={140} />
        <Area label="Short description" rows={3} value={d.description} onChange={put('description')} required minLength={10} hint="One or two sentences." />
        <Area label="What people will learn" rows={6} value={d.outline} onChange={put('outline')} hint="One point on each line." />
        <div className="grid" style={{ '--min': '200px', '--gap': '20px' } as React.CSSProperties}><Field label="Date" type="date" value={d.day} onChange={put('day')} required disabled={over} /><Field label="Start time (Nigeria)" type="time" value={d.time} onChange={put('time')} required disabled={over} /><Select label="Length" value={d.durationMin} onChange={put('durationMin')} options={lengths} /></div>
        <div className="grid" style={{ '--min': '240px', '--gap': '20px' } as React.CSSProperties}><Field label="Price in naira" type="number" min={0} value={d.priceNgn} onChange={put('priceNgn')} hint="Use 0 for a free webinar." /><Field label="Seats" type="number" min={1} value={d.capacity} onChange={put('capacity')} hint="Leave empty for no limit." /></div>
        <div className="grid" style={{ '--min': '300px', '--gap': '20px' } as React.CSSProperties}>
          <Select label="Expert" value={d.facilitatorId ?? ''} onChange={put('facilitatorId')} options={[['', 'Not chosen yet'], ...people.map((p) => [p.id, p.name] as [string, string])]} hint={<Link href="/admin/people/new">Add a new expert</Link>} />
          <Field label="Joining link" type="url" value={d.joinUrl} onChange={put('joinUrl')} placeholder="https://" hint="Paste your Zoom or Google Meet link. Only people with a ticket see it." />
        </div>
        <PictureField label="Picture" url={d.imageUrl} onChange={(imageId, imageUrl) => { put('imageId')(imageId); put('imageUrl')(imageUrl); }} />
        <Check checked={d.recording} onChange={put('recording')}>We will record it and share the replay with ticket holders</Check>
        <fieldset className="pale box col gap-24" style={{ border: 0, margin: 0 }}><h2>Costs</h2><p>Only admins see this. It is used to work out your profit.</p>
          <div className="grid" style={{ '--min': '240px', '--gap': '20px' } as React.CSSProperties}><Field label="Expert fee in naira" type="number" min={0} value={d.facilitatorFeeNgn} onChange={put('facilitatorFeeNgn')} /><Field label="Adverts and other costs in naira" type="number" min={0} value={d.otherCostsNgn} onChange={put('otherCostsNgn')} /></div>
          <Check checked={d.facilitatorPaid} onChange={put('facilitatorPaid')}>We have paid the expert</Check></fieldset>
        <Problem>{error}</Problem><Saved on={!!saved}>{saved}</Saved>
        <div className="row">
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : w?.published ? 'Save changes' : 'Publish webinar'}</button>
          {!w?.published && <button type="button" className="btn line" disabled={busy} onClick={(e) => { if (e.currentTarget.form!.reportValidity()) save(false); }}>Save as draft</button>}
          {w && <Link href={`/webinars/${w.id}`} className="btn line">{w.published ? 'See it on the site' : 'Preview'}</Link>}
          {w && !w.published && <button type="button" className="btn danger" onClick={() => setPop('delete')}>Delete draft</button>}
          {w?.published && !over && <button type="button" className="btn danger" onClick={() => setPop('cancel')}>Cancel webinar</button>}
        </div>
      </form>
      {w && pop === 'cancel' && <Confirm title="Cancel this webinar?" text={`${plural(w.sold!, 'person', 'people')} will get an email, and everyone who paid gets a full refund. You can’t undo this.`} reason="Why? Everyone with a ticket will see this." yes="Cancel it and refund" danger onClose={() => setPop(null)}
        onYes={async (reason) => { const r = await api.post<{ refundFailures: number }>(`/admin/webinars/${w.id}/cancel`, { reason }); await reload(); if (r.refundFailures) throw new Error(`The webinar is cancelled, but ${plural(r.refundFailures, 'refund')} failed. Open Payments and try those again.`); }} />}
      {w && pop === 'delete' && <Confirm title="Delete this draft?" yes="Delete" danger onClose={() => setPop(null)} onYes={async () => { await api.del(`/admin/webinars/${w.id}`); go('/admin/webinars', { replace: true }); }} />}
      {w && pop === 'people' && <Booked id={w.id} onClose={() => setPop(null)} />}
    </>
  );
};
const Booked: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { data, error } = useData<{ people: { id: string; name: string; email: string; phone: string; joinedAt: string | null; paidNgn: number }[] }>(`/admin/webinars/${id}/people`);
  return (
    <Dialog title="People booked" onClose={onClose}>
      {error ? <Problem>{error.message}</Problem> : !data ? <p>Loading…</p> : !data.people.length ? <p>Nobody has booked yet.</p> : <div>{data.people.map((p) => <article key={p.id} className="item" style={{ paddingBlock: 12 }}><div style={{ overflowWrap: 'anywhere' }}><strong>{p.name}</strong><p className="fine muted">{[p.email, p.phone].filter(Boolean).join(', ')}</p></div><span className="fine">{p.joinedAt ? 'Joined' : price(p.paidNgn)}</span></article>)}</div>}
      <div><button className="btn line" onClick={onClose}>Close</button></div>
    </Dialog>
  );
};
const ReplayForm: React.FC<{ w: Webinar; reload: () => Promise<void> }> = ({ w, reload }) => {
  const [url, setUrl] = useState(w.replayUrl ?? '');
  const [sell, setSell] = useState(w.replayPriceNgn !== null);
  const [cost, setCost] = useState(String(w.replayPriceNgn ?? 3000));
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <form className="form yolk box" onSubmit={async (e) => { e.preventDefault(); if (await run(async () => { await api.post(`/admin/webinars/${w.id}/replay`, { replayUrl: url, priceNgn: sell ? cost : null }); await reload(); })) setSaved(true); }}>
      <h2>Replay</h2><Field label="Replay link" type="url" value={url} onChange={(v) => { setUrl(v); setSaved(false); }} placeholder="https://" hint="An unlisted YouTube link or a Google Drive link works. Ticket holders get an email the first time you save it." />
      <Check checked={sell} onChange={(v) => { setSell(v); setSaved(false); }}>Let other people buy it</Check>{sell && <Field label="Replay price in naira" type="number" min={0} value={cost} onChange={(v) => { setCost(v); setSaved(false); }} />}
      <Problem>{error}</Problem><Saved on={saved} /><div><button className="btn" disabled={busy}>Save the replay</button></div>
    </form>
  );
};

/* ---------- articles ---------- */
export const ArticleList: React.FC = () => {
  const { data, error, reload } = useData<{ articles: Article[] }>('/admin/articles');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <Top title="Articles"><Link href="/admin/articles/new" className="btn">Write an article</Link></Top>
      {data.articles.length ? <Table heads={['Title', 'Topic', 'Changed', 'Status', '']} rows={data.articles.map((a) => ({ key: a.id, cells: [a.title, a.topic, date(a.updatedAt), <Tag ok={a.status === 'published'}>{a.status === 'published' ? 'On the site' : 'Draft'}</Tag>, <Link href={`/admin/articles/${a.id}`} className="btn line sm">Edit</Link>] }))} /> : <p className="note">You haven’t written an article yet.</p>}
    </>
  );
};
export const ArticleForm: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, reload } = useData<{ articles: Article[] }>('/admin/articles');
  const { data: t } = useData<{ topics: string[] }>('/articles');
  if (!data || !t) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const a = data.articles.find((x) => x.id === id);
  if (id !== 'new' && !a) return <p className="note">This article was deleted. <Link href="/admin/articles">All articles</Link></p>;
  return <ArticleEditor a={a} topics={t.topics} reload={reload} />;
};
const ArticleEditor: React.FC<{ a?: Article; topics: string[]; reload: () => Promise<void> }> = ({ a, topics, reload }) => {
  const [d, set] = useState({ title: a?.title ?? '', slug: a?.slug ?? '', topic: a?.topic ?? topics[0], summary: a?.summary ?? '', byline: a?.byline ?? 'Agro Inspo team', body: a?.body ?? '', imageId: a?.imageId ?? null, imageUrl: a?.imageUrl ?? '' });
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState('');
  const [dirty, setDirty] = useState(false);
  const [remove, setRemove] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const { busy, error, run } = useAction();
  const pic = useAction();
  useUnsaved(dirty);
  const put = (k: keyof typeof d) => (v: any) => { set((x) => ({ ...x, [k]: v })); setSaved(''); setDirty(true); };
  const save = (status: 'draft' | 'published') => run(async () => {
    const { imageUrl, ...body } = d;
    const r = a ? await api.patch<{ article: Article }>(`/admin/articles/${a.id}`, { ...body, status }) : await api.post<{ article: Article }>('/admin/articles', { ...body, status });
    setDirty(false);
    await reload();
    if (!a) return go(`/admin/articles/${r.article.id}`, { replace: true });
    set((x) => ({ ...x, slug: r.article.slug }));
    setSaved(status === 'published' ? 'Saved. The site shows it now.' : 'Draft saved. It is not on the site.');
  });
  /** Puts marks around the selected words, or at the start of the line. */
  const mark = (before: string, after = '', sample = '', line = false) => {
    const el = box.current!;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const at = line ? value.lastIndexOf('\n', s - 1) + 1 : s;
    const words = value.slice(s, e) || (line && value.slice(at, s) ? '' : sample);
    const next = line ? value.slice(0, at) + before + value.slice(at, s) + words + value.slice(e) : value.slice(0, s) + before + words + after + value.slice(e);
    put('body')(next);
    requestAnimationFrame(() => { el.focus(); const p = s + before.length; el.setSelectionRange(p, p + words.length); });
  };
  const live = a?.status === 'published';
  return (
    <>
      <Top title={a ? 'Edit article' : 'Write an article'}><Tag ok={live}>{live ? 'On the site' : 'Draft'}</Tag><button className="btn line sm" onClick={() => setPreview(!preview)}>{preview ? 'Back to writing' : 'Preview'}</button></Top>
      {preview ? <div style={{ border: '2px solid var(--ink)' }}><ArticleBody preview a={{ ...(a ?? { id: '', status: 'draft', publishedAt: null, updatedAt: new Date().toISOString() }), ...d, minutes: Math.max(1, Math.round(d.body.split(/\s+/).filter(Boolean).length / 200)) } as Article} /></div> : (
        <form className="form" onSubmit={(e) => { e.preventDefault(); save('published'); }}>
          <Field label="Title" value={d.title} onChange={put('title')} required minLength={5} maxLength={140} />
          <div className="grid" style={{ '--min': '300px', '--gap': '20px' } as React.CSSProperties}><Select label="Topic" value={d.topic} onChange={put('topic')} options={topics} /><Field label="Page address" value={d.slug} onChange={put('slug')} hint={live ? 'If you change this, links people already shared will stop working.' : 'Leave empty and we make one from the title.'} /></div>
          <Area label="Short summary" rows={2} value={d.summary} onChange={put('summary')} maxLength={300} hint="One sentence. It shows under the title in lists." />
          <div className="col" style={{ gap: 12 }}>
            <div role="group" aria-label="Text tools" className="row" style={{ gap: 8 }}>
              <button type="button" className="btn line sm" onClick={() => mark('## ', '', 'Heading', true)}>Heading</button><button type="button" className="btn line sm" onClick={() => mark('**', '**', 'bold words')}>Bold</button><button type="button" className="btn line sm" onClick={() => mark('- ', '', 'List item', true)}>List</button><button type="button" className="btn line sm" onClick={() => mark('[ ] ', '', 'Something to tick', true)}>Tick list</button><button type="button" className="btn line sm" onClick={() => mark('> ', '', 'Your tip', true)}>Tip box</button><button type="button" className="btn line sm" onClick={() => mark('= ', '', '35°C | what the number means', true)}>Big number</button><button type="button" className="btn line sm" onClick={() => mark('[', '](https://)', 'words to press')}>Link</button>
              <FileButton accept={PHOTO_FILES} shrink disabled={pic.busy} onFile={(f) => pic.run(async () => { const r = await api.upload<{ imageUrl: string }>('/admin/images', f); mark(`\n\n![Describe this picture](${r.imageUrl})\n\n`); })}>{pic.busy ? 'Adding…' : 'Picture'}</FileButton>
            </div>
            <Problem>{pic.error}</Problem>
            <Area label="Article" rows={18} value={d.body} onChange={put('body')} boxRef={box} hint="Leave an empty line between paragraphs." />
          </div>
          <PictureField label="Main picture" url={d.imageUrl} onChange={(imageId, imageUrl) => { put('imageId')(imageId); put('imageUrl')(imageUrl); }} />
          <Field label="Written by" value={d.byline} onChange={put('byline')} maxLength={80} />
          <Problem>{error}</Problem><Saved on={!!saved}>{saved}</Saved>
          <div className="row"><button className="btn" disabled={busy}>{busy ? 'Saving…' : live ? 'Save changes' : 'Publish article'}</button><button type="button" className="btn line" disabled={busy} onClick={() => save('draft')}>{live ? 'Take it off the site' : 'Save draft'}</button>{live && <Link href={`/learn/${a.slug}`} className="btn line">See it on the site</Link>}{a && <button type="button" className="btn danger" onClick={() => setRemove(true)}>Delete</button>}</div>
        </form>
      )}
      {a && remove && <Confirm title="Delete this article?" text="You can’t undo this." yes="Delete" danger onClose={() => setRemove(false)} onYes={async () => { await api.del(`/admin/articles/${a.id}`); await reload(); go('/admin/articles', { replace: true }); }} />}
    </>
  );
};

/* ---------- e-books ---------- */
export const BookList: React.FC = () => {
  const { data, error, reload } = useData<{ books: ShopBook[] }>('/admin/shop');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <Top title="E-books"><Link href="/admin/books/new" className="btn">Add an e-book</Link></Top>
      {data.books.length ? <Table min={720} heads={['Title', 'Price', 'Sold', 'Earned', 'Status', '']} rows={data.books.map((b) => ({ key: b.id, cells: [b.title, naira(b.priceNgn), b.sold, naira(b.earnedNgn), <Tag ok={b.status === 'published'}>{b.status === 'published' ? 'On sale' : 'Not on sale'}</Tag>, <Link href={`/admin/books/${b.id}`} className="btn line sm">Edit</Link>] }))} /> : <p className="note">You haven’t added an e-book yet.</p>}
    </>
  );
};
export const BookForm: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, reload } = useData<{ books: ShopBook[] }>('/admin/shop');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const b = data.books.find((x) => x.id === id);
  return id !== 'new' && !b ? <p className="note">We can’t find this e-book.</p> : <BookEditor b={b} reload={reload} />;
};
const BookEditor: React.FC<{ b?: ShopBook; reload: () => Promise<void> }> = ({ b, reload }) => {
  const [d, set] = useState({ title: b?.title ?? '', description: b?.description ?? '', chapters: b?.chapters ?? '', pages: String(b?.pages ?? ''), priceNgn: String(b?.priceNgn ?? '') });
  const [rights, setRights] = useState(false);
  const [saved, setSaved] = useState('');
  const { busy, error, run } = useAction();
  const file = useAction();
  const put = (k: keyof typeof d) => (v: string) => { set({ ...d, [k]: v }); setSaved(''); };
  const save = () => run(async () => {
    const body = { ...d, priceNgn: Number(d.priceNgn), topic: 'poultry' };
    if (b) { await api.patch(`/books/${b.id}`, body); await reload(); setSaved('Saved.'); } else { const r = await api.post<{ book: { id: string } }>('/books', body); await reload(); go(`/admin/books/${r.book.id}`, { replace: true }); }
  });
  const send = (kind: string, f: File) => file.run(async () => { await api.upload(`/books/${b!.id}/files/${kind}`, f); await reload(); });
  const on = b?.status === 'published';
  const part = (kind: string, name: string, has: boolean, accept: string, shrink = false) => (
    <div className="item" style={{ paddingBlock: 14 }}><div><strong>{name}</strong><p className="fine muted">{has ? 'Added' : kind === 'sample' ? 'Optional' : 'Not added yet'}</p></div><FileButton accept={accept} shrink={shrink} disabled={file.busy} onFile={(f) => send(kind, f)}>{file.busy ? 'Please wait…' : has ? 'Change' : 'Choose file'}</FileButton></div>
  );
  return (
    <>
      <Top title={b ? 'Edit e-book' : 'Add an e-book'}>{b && <Tag ok={on}>{on ? 'On sale' : 'Not on sale'}</Tag>}</Top>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Field label="Title" value={d.title} onChange={put('title')} required minLength={3} maxLength={140} />
        <Area label="What it is about" rows={4} value={d.description} onChange={put('description')} required minLength={50} hint="At least 50 letters. Say who it is for." />
        <div className="grid" style={{ '--min': '240px', '--gap': '20px' } as React.CSSProperties}><Field label="Price in naira" type="number" min={500} value={d.priceNgn} onChange={put('priceNgn')} required hint="₦500 or more." /><Field label="Number of pages" type="number" min={1} value={d.pages} onChange={put('pages')} /></div>
        <Area label="Chapters" rows={6} value={d.chapters} onChange={put('chapters')} hint="One on each line." />
        <Problem>{error}</Problem><Saved on={!!saved}>{saved}</Saved><div><button className="btn" disabled={busy}>{b ? 'Save changes' : 'Save and add the files'}</button></div>
      </form>
      {b && (
        <section className="pale box" style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
          <BookCover id={b.id} title={b.title} hasCover={b.hasCover} width={170} version={b.updatedAt} />
          <div className="col gap-24" style={{ flex: '1 1 320px', maxWidth: 640 }}>
            <h2>Files</h2><div>{part('book', 'The e-book (PDF, up to 50 MB)', b.hasFile, 'application/pdf')}{part('cover', 'Front cover picture (tall, like a book)', b.hasCover, PHOTO_FILES, true)}{part('sample', 'Free sample (PDF)', b.hasSample, 'application/pdf')}</div>
            <Problem>{file.error}</Problem>
            {!on && <Check checked={rights} onChange={setRights}>Agro Inspo wrote this e-book or has the right to sell it</Check>}
            <div className="row"><button className={`btn ${on ? 'line' : ''}`} disabled={file.busy || (!on && (!rights || !b.hasFile || !b.hasCover))} onClick={() => file.run(async () => { await api.post(`/admin/shop/${b.id}/publish`, { publish: !on, rightsDeclaration: rights }); await reload(); })}>{on ? 'Stop selling it' : 'Put it on sale'}</button>{on && <Link href={`/books/${b.id}`} className="btn line">See it on the site</Link>}</div>
            {on && <p className="fine">If you stop selling it, people who bought it can still download it.</p>}
          </div>
        </section>
      )}
    </>
  );
};

/* ---------- facilitators and team ---------- */
export const PeopleList: React.FC = () => {
  const { data, error, reload } = useData<{ people: Person[] }>('/admin/people');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <Top title="Experts and team"><Link href="/admin/people/new" className="btn">Add a person</Link></Top>
      <ExpertsWaiting onChange={reload} />
      {data.people.length ? <Table heads={['Name', 'What they do', 'Type', 'On the site', '']} rows={data.people.map((p) => ({ key: p.id, cells: [p.name, p.specialty, p.kind === 'team' ? 'Team' : 'Expert', p.visible ? 'Yes' : 'Hidden', <Link href={`/admin/people/${p.id}`} className="btn line sm">Edit</Link>] }))} /> : <p className="note">Add the people who teach your classes and your team. They show on the home page and the About page.</p>}
    </>
  );
};
export const PersonForm: React.FC<{ id: string }> = ({ id }) => {
  const { data, error, reload } = useData<{ people: Person[] }>('/admin/people');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const p = data.people.find((x) => x.id === id);
  return id !== 'new' && !p ? <p className="note">We can’t find this person.</p> : <PersonEditor p={p} />;
};
const PersonEditor: React.FC<{ p?: Person }> = ({ p }) => {
  const [d, set] = useState({ kind: p?.kind ?? 'facilitator', name: p?.name ?? '', specialty: p?.specialty ?? '', bio: p?.bio ?? '', location: p?.location ?? '', photoId: p?.photoId ?? null, photoUrl: p?.photoUrl ?? '', accountEmail: p?.accountEmail ?? '', checked: p?.checked ?? false, visible: p?.visible ?? true, position: String(p?.position ?? 0) });
  const [remove, setRemove] = useState(false);
  const { busy, error, run } = useAction();
  const put = <K extends keyof typeof d>(k: K) => (v: (typeof d)[K]) => set((x) => ({ ...x, [k]: v }));
  const teaches = d.kind === 'facilitator';
  return (
    <>
      <Top title={p ? p.name : 'Add a person'} />
      <form className="form" onSubmit={(e) => { e.preventDefault(); run(async () => { const { photoUrl, ...body } = d; await (p ? api.patch(`/admin/people/${p.id}`, body) : api.post('/admin/people', body)); go('/admin/people'); }); }}>
        <Select label="Type" value={d.kind} onChange={(v) => put('kind')(v as Person['kind'])} options={[['facilitator', 'Expert, teaches classes'], ['team', 'Team member']]} />
        <Field label="Name" value={d.name} onChange={put('name')} required minLength={2} />
        <Field label={teaches ? 'What they teach' : 'Their role'} value={d.specialty} onChange={put('specialty')} hint={teaches ? 'Example: Layers and egg production' : 'Example: Member support'} />
        {teaches && <><Area label="About them" rows={5} value={d.bio} onChange={put('bio')} hint="Their farm, how many birds they keep and their years of experience." /><Field label="State" value={d.location} onChange={put('location')} hint="Example: Oyo State" /></>}
        <PictureField label="Photo" egg url={d.photoUrl} onChange={(id, url) => { put('photoId')(id); put('photoUrl')(url); }} />
        {teaches && <Field label="Their member account (optional)" type="email" value={d.accountEmail} onChange={put('accountEmail')} hint="The email they log in with. Their forum replies get an Expert label." />}
        <Field label="Order on the page" type="number" min={0} value={d.position} onChange={put('position')} hint="Smaller numbers come first." />
        {teaches && <Check checked={d.checked} onChange={put('checked')}>We have checked their farm and experience. This shows on their profile.</Check>}
        <Check checked={d.visible} onChange={put('visible')}>Show them on the site</Check>
        <Problem>{error}</Problem>
        <div className="row"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><Link href="/admin/people" className="btn line">Go back</Link>{p && <button type="button" className="btn danger" onClick={() => setRemove(true)}>Delete</button>}</div>
      </form>
      {p && remove && <Confirm title={`Delete ${p.name}?`} yes="Delete" danger onClose={() => setRemove(false)} onYes={async () => { await api.del(`/admin/people/${p.id}`); go('/admin/people', { replace: true }); }} />}
    </>
  );
};
