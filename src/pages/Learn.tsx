import React from 'react';
import { Article, useData, Webinar } from '../lib/api';
import { date, shortDay } from '../lib/format';
import { TOPIC_PHOTO } from '../lib/photos';
import { Prose } from '../lib/prose';
import { Link, usePath, useTitle } from '../lib/router';
import { ArticleCard, Copy, Failed, Loading, Picture } from '../ui';

export const Learn: React.FC = () => {
  const topic = new URLSearchParams(usePath().split('?')[1]).get('topic') || '';
  const { data, error, reload } = useData<{ topics: string[]; articles: Article[] }>('/articles');
  useTitle('Free poultry articles', 'Free guides to raising chicks, feed, health, housing, money and selling eggs and birds.');
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  const list = data.articles.filter((a) => !topic || a.topic === topic);
  const [first, ...rest] = list;
  const pair = rest.slice(0, 2);
  const others = rest.slice(2);
  return (
    <section className="wrap band-top" style={{ paddingBottom: 80 }}>
      <div className="split" style={{ marginBottom: 28 }}><h1>Free poultry articles</h1><p className="lead" style={{ maxWidth: '30ch' }}>Written by our team and the people who teach our classes.</p></div>
      {data.articles.length > 0 && (
        <nav className="tabs" aria-label="Topics">{['', ...data.topics.filter((t) => t === topic || data.articles.some((a) => a.topic === t))].map((t) => <Link key={t} href={t ? `/learn?topic=${encodeURIComponent(t)}` : '/learn'} aria-current={t === topic ? 'page' : undefined}>{t || 'All'}</Link>)}</nav>
      )}
      {!first ? <p className="note mt" style={{ fontSize: 19 }}>{topic ? 'There are no articles on this topic yet.' : 'The first articles will be here soon.'}</p> : (
        <article className="yolk" style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap' }}>
          <Picture url={first.imageUrl} fallback={TOPIC_PHOTO[first.topic] || 'trays'} eager className="ph" style={{ flex: '3 1 440px', minWidth: 0 }} />
          <div className="col" style={{ flex: '2 1 340px', padding: 'clamp(24px, 3.5vw, 48px)', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24 }}>
            <h2>{first.title}</h2><p style={{ fontSize: 19 }}>{first.summary} {first.minutes} min read.</p><Link className="btn" href={`/learn/${first.slug}`}>Read it</Link>
          </div>
        </article>
      )}
      {pair.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '36px 28px', marginBlock: 'clamp(40px, 5vw, 72px) 48px' }}>{pair.map((a, i) => <div key={a.id} style={{ flex: i ? '2 1 300px' : '3 1 400px', minWidth: 0, maxWidth: pair.length === 1 ? 640 : undefined }}><ArticleCard a={a} /></div>)}</div>}
      {others.map((a) => (
        <article key={a.id} className="line-item">
          <h3 style={{ flex: '3 1 380px', fontSize: 28, minWidth: 0 }}><Link href={`/learn/${a.slug}`}>{a.title}</Link></h3>
          <p style={{ flex: '2 1 300px', minWidth: 0 }}>{a.summary}</p><p className="fine">{a.minutes} min</p>
        </article>
      ))}
    </section>
  );
};

/** Also used for the preview in the admin. */
export const ArticleBody: React.FC<{ a: Article; preview?: boolean }> = ({ a, preview }) => (
  <article>
    <div className="yolk"><div className="wrap" style={{ paddingBlock: 'clamp(28px, 4vw, 60px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '36px 64px' }}>
      <div className="col" style={{ flex: '2 1 420px', gap: 20 }}>
        <p><Link href="/learn" className="strong">Learn</Link> / {a.topic}</p>
        <h1>{a.title}</h1>
        <p className="fact">{[a.byline, date(a.publishedAt || a.updatedAt), `${a.minutes} min read`].join(', ')}</p>
        {!preview && <div><Copy /></div>}
      </div>
      <div style={{ flex: '1 1 260px', maxWidth: 400 }}><Picture url={a.imageUrl} fallback={TOPIC_PHOTO[a.topic] || 'chick'} className="egg" eager /></div>
    </div></div>
    <div className="wrap" style={{ maxWidth: 800, paddingBlock: 'clamp(36px, 4vw, 60px)' }}><Prose text={a.body || ''} /></div>
  </article>
);

export const ArticlePage: React.FC<{ slug: string }> = ({ slug }) => {
  const { data, error, reload } = useData<{ article: Article; next: Webinar | null }>(`/articles/${encodeURIComponent(slug)}`);
  useTitle(data?.article.title, data?.article.summary);
  if (!data) return error ? <Failed error={error} retry={reload} /> : <Loading />;
  return (
    <>
      {data.article.status === 'draft' && <p className="note bad">This is a draft. Only admins can see it.</p>}
      <ArticleBody a={data.article} />
      {data.next && (
        <section className="yolk"><div className="wrap split" style={{ alignItems: 'center', paddingBlock: 'clamp(36px, 4vw, 60px)' }}>
          <div className="col" style={{ gap: 12 }}><h2>Learn from a farmer, live</h2><p style={{ fontSize: 20 }}>{data.next.title}, {shortDay(data.next.startsAt)}.</p></div><Link href={`/webinars/${data.next.id}`} className="btn">See the webinar</Link>
        </div></section>
      )}
    </>
  );
};
