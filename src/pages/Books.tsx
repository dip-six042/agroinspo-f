import React from 'react';
import { api, Book, useData } from '../lib/api';
import { useAuth } from '../lib/auth';
import { naira } from '../lib/format';
import { go, Link, useTitle } from '../lib/router';
import { StandUp } from '../motion';
import { BookCover, Failed, Loading, Problem, useAction } from '../ui';

const facts = (b: Book) => [b.pages && `${b.pages} pages`, 'PDF download'].filter(Boolean).join(', ');

export const Books: React.FC = () => {
  const { data, error, reload } = useData<{ books: Book[] }>('/books');
  useTitle('E-books', 'PDF guides to poultry farming you can keep on your phone and open without data.');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      <section className="wrap band-top">
        <div className="split" style={{ marginBottom: 36 }}><h1>E-books</h1><p className="lead" style={{ maxWidth: '30ch' }}>PDF guides you can open without data once you have downloaded them.</p></div>
        {data.books.length ? (
          <div className="shelf">
            {data.books.map((b, i) => (
              <article key={b.id}>
                <Link href={`/books/${b.id}`} className="board" tabIndex={-1} aria-hidden="true"><StandUp delay={i * 0.14}><BookCover {...b} width={206} /></StandUp></Link>
                <div className="under"><h3><Link href={`/books/${b.id}`}>{b.title}</Link></h3><span className="price" style={{ fontSize: 25 }}>{b.owned ? 'Yours' : naira(b.priceNgn)}</span></div>
                <p className="fine muted" style={{ margin: '6px 4px 0' }}>{facts(b)}</p>
              </article>
            ))}
          </div>
        ) : <p className="note" style={{ fontSize: 19 }}>The first e-books will be here soon.</p>}
      </section>
      <section className="pale"><div className="wrap band split"><div className="col" style={{ gap: 14 }}><h2>Lost your copy?</h2><p style={{ fontSize: 19, maxWidth: '46ch' }}>Log in and download it again. It stays in your account, even if you change phone.</p></div><Link href="/account" className="btn line">Go to my account</Link></div></section>
    </>
  );
};

export const BookPage: React.FC<{ id: string }> = ({ id }) => {
  const { user } = useAuth();
  const { data, error, reload } = useData<{ book: Book }>(`/books/${id}`);
  const { busy, error: problem, run } = useAction();
  const b = data?.book;
  useTitle(b?.title, b?.description.slice(0, 160));
  if (!b) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const buy = () => {
    if (!user) return go(`/login?next=${encodeURIComponent(`/books/${id}`)}`);
    run(async () => { window.location.assign((await api.post<{ checkoutUrl: string }>(`/books/${id}/buy`)).checkoutUrl); return new Promise(() => {}); });
  };
  return (
    <>
      <div className="halves">
        <div className="yolk" style={{ padding: 'clamp(36px, 5vw, 76px) 24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}><BookCover {...b} turn width={Math.min(290, window.innerWidth - 110)} /></div>
        <div className="col" style={{ padding: 'clamp(32px, 5vw, 76px) clamp(16px, 4.5vw, 72px)', justifyContent: 'center', gap: 22 }}>
          <p><Link href="/books" className="strong">E-books</Link></p>
          <h1 className="h-mid">{b.title}</h1>
          <p className="lead" style={{ whiteSpace: 'pre-line' }}>{b.description}</p>
          <p className="fact">{facts(b)}, works on any phone</p>
          {!b.owned && <p className="xl-head" style={{ fontSize: 60, lineHeight: 1 }}>{naira(b.priceNgn)}</p>}
          <Problem>{problem}</Problem>
          <div className="row">
            {b.owned ? <a className="btn" href={`/api/books/${id}/download`} download>Download it</a> : <button className="btn" style={{ minHeight: 60 }} disabled={busy} onClick={buy}>{busy ? 'Please wait…' : 'Buy and download'}</button>}
            {b.hasSample && !b.owned && <a className="btn line" style={{ minHeight: 60 }} href={`/api/books/${id}/sample`} download>Read a sample</a>}
          </div>
          {!b.owned && <p className="fine muted">Pay by card or bank transfer on a secure Kora page. By paying you accept our <Link href="/policies">terms and refund rules</Link>.</p>}
        </div>
      </div>
      {b.chapters.length > 0 && <section className="wrap band"><h2 style={{ marginBottom: 26 }}>Chapters</h2><ol className="chapters">{b.chapters.map((c) => <li key={c}>{c}</li>)}</ol></section>}
    </>
  );
};
