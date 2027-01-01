import React from 'react';
import { Article, Person, Question, useData, Webinar } from '../lib/api';
import { clock, longDay, naira, plural, price, shortDay } from '../lib/format';
import { TOPIC_PHOTO } from '../lib/photos';
import { Link, useTitle } from '../lib/router';
import { Hatch, m, MLink, Rock } from '../motion';
import { Face, Photo, Picture, QuestionRow, Tray, Wait } from '../ui';

interface HomeData { webinars: Webinar[]; webinarCount: number; articles: Article[]; articleCount: number; books: { count: number; fromNgn: number | null }; questions: Question[]; people: Person[] }

export const Home: React.FC = () => {
  const { data, error, reload } = useData<HomeData>('/home');
  useTitle('Learn poultry farming', 'Live online classes with working poultry farmers, free guides, e-books and a forum for young people starting out in farming.');
  const next = data?.webinars[0];
  const [first, ...rest] = data?.articles ?? [];
  const links: [string, string, string][] = [
    ['Webinars', next ? `${plural(data!.webinarCount, 'class', 'classes')} coming up. The ${data!.webinarCount > 1 ? 'first' : 'next one'} is on ${longDay(next.startsAt)}.` : 'Live classes you join on your phone or laptop.', '/webinars'],
    ['Articles', data?.articleCount ? `${data.articleCount} to read, all free.` : 'Free guides for people starting out.', '/learn'],
    ['E-books', data?.books.count ? `${plural(data.books.count, 'PDF guide')}, from ${naira(data.books.fromNgn!)}.` : 'PDF guides to keep on your phone.', '/books'],
    ['Forum', 'Stuck on something? Another farmer has probably had it too.', '/forum']
  ];
  return (
    <>
      <section className="yolk">
        <div className="wrap" style={{ paddingBlock: 'clamp(30px, 4vw, 60px) clamp(30px, 3.5vw, 52px)' }}>
          <h1 className="h-hero">Empowering the next generation to build profitable agro businesses</h1>
          <div className="split" style={{ alignItems: 'center', gap: '22px 40px', marginTop: 'clamp(22px, 2.6vw, 36px)' }}>
            <p style={{ fontSize: 'clamp(19px, 1.8vw, 24px)', fontWeight: 500, lineHeight: 1.35, maxWidth: '38ch' }}>Live classes with working poultry farmers, and free guides to read before you start.</p>
            <Link href="/webinars" className="btn big stack-btn">Join a webinar</Link>
          </div>
        </div>
        <Tray photos={['trays', 'chick', 'uganda', 'eggs', 'layers']} more={['kampala', 'hens', 'nigeria', 'broilers', 'man', 'ghana']} />
      </section>
      <section className="blue" aria-label="Next webinar">
        <div className="wrap split" style={{ alignItems: 'center', gap: '22px 40px', paddingBlock: '26px clamp(36px, 4vw, 56px)', minHeight: 200 }}>
          {next ? (
            <>
              <h2 style={{ flex: '1 1 420px' }}>Next webinar: {next.title}</h2>
              <p className="row wide-gap fact"><span>{shortDay(next.startsAt)}</span><span>{clock(next.startsAt)}</span><span>{price(next.priceNgn)}</span></p>
              <Link href={next.myTicket ? `/webinars/${next.id}/ticket` : `/webinars/${next.id}`} className="btn on-blue stack-btn">{next.myTicket ? 'Open my ticket' : 'Save my seat'}</Link>
            </>
          ) : data ? (
            <>
              <h2 style={{ flex: '1 1 420px' }}>New webinar dates are coming soon</h2>
              <Link href={data.articleCount ? '/learn' : '/forum'} className="btn on-blue stack-btn">{data.articleCount ? 'Read the free articles' : 'Visit the forum'}</Link>
            </>
          ) : <Wait error={error} retry={reload} />}
        </div>
      </section>
      <nav className="wrap" aria-label="What is here" style={{ paddingBlock: 'clamp(48px, 6vw, 88px)' }}>
        {links.map(([t, d, h]) => (
          <MLink key={h} href={h} className="big-link" whileHover="roll" whileFocus="roll" whileTap="roll">
            <b><m.i aria-hidden="true" variants={{ roll: { x: 0, rotate: 0 } }} style={{ x: '-150%', rotate: -300 }} transition={{ type: 'spring', stiffness: 130, damping: 16 }} />
              <m.span variants={{ roll: { x: '0.72em' } }} transition={{ type: 'spring', stiffness: 170, damping: 18 }}>{t}</m.span></b>
            <span>{d}</span>
          </MLink>
        ))}
      </nav>
      {first && (
        <section className="pale"><div className="wrap band">
          <div className="split mb"><h2>Read before you buy a bird</h2><Link href="/learn" className="arrow-link">See all articles</Link></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 44px' }}>
            <article className="col" style={{ flex: '3 1 440px' }}>
              <Picture url={first.imageUrl} fallback={TOPIC_PHOTO[first.topic] || 'trays'} className="ph" />
              <h3 className="xl-head" style={{ fontSize: 'clamp(32px, 3.6vw, 48px)' }}><Link href={`/learn/${first.slug}`}>{first.title}</Link></h3>
              <p style={{ fontSize: 19 }}>{first.summary}</p>
            </article>
            {rest.length > 0 && (
              <div className="col" style={{ flex: '2 1 320px', justifyContent: 'space-between', gap: 22 }}>
                {rest.map((a) => (
                  <article key={a.id} className="side-story">
                    <div className="col" style={{ gap: 8 }}><h3><Link href={`/learn/${a.slug}`}>{a.title}</Link></h3><p>{a.summary}</p></div>
                    <Picture url={a.imageUrl} fallback={TOPIC_PHOTO[a.topic] || 'hens'} className="egg" sizes="100px" />
                  </article>
                ))}
              </div>
            )}
          </div>
        </div></section>
      )}
      {!!data?.people.length && (
        <section className="wrap" style={{ paddingTop: 'clamp(48px, 6.5vw, 96px)' }}>
          <div className="split mb"><h2>Who teaches the classes</h2><Link href="/about" className="arrow-link">More about them</Link></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px 56px' }}>
            {data.people.map((p) => (
              <div key={p.id} className="row" style={{ gap: 20, flexWrap: 'nowrap' }}>
                <Rock style={{ flex: 'none', width: 112 }}><Face person={p} style={{ fontSize: 34 }} /></Rock>
                <div><h3><Link href={`/people/${p.id}`} style={{ textDecoration: 'underline' }}>{p.name}</Link></h3><p className="fact" style={{ marginTop: 5, fontWeight: 400 }}>{p.specialty}</p></div>
              </div>
            ))}
          </div>
        </section>
      )}
      {!!data?.questions.length && (
        <section className="wrap" style={{ paddingTop: 'clamp(48px, 6.5vw, 96px)' }}>
          <div className="split" style={{ marginBottom: 22 }}><h2>Latest on the forum</h2><Link href="/forum" className="arrow-link">Open the forum</Link></div>
          <div className="rule">{data.questions.map((q) => <QuestionRow key={q.id} q={q} />)}</div>
        </section>
      )}
      <section className="yolk halves" style={{ marginTop: data?.people.length || data?.questions.length ? 'clamp(48px, 6vw, 88px)' : 0 }}>
        <div className="col" style={{ padding: 'clamp(40px, 6vw, 88px) clamp(16px, 3.5vw, 44px)', justifyContent: 'center', alignItems: 'flex-start', gap: 28 }}>
          <p style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', fontWeight: 700, fontStretch: '80%', lineHeight: 1.12, textWrap: 'balance' }}>Agro Inspo is an agro institute and consulting firm. We help young people learn farming and agribusiness from practitioners.</p>
          <Link href="/about" className="btn">Who we are</Link>
        </div>
        <Hatch><Photo n="man" style={{ height: 'clamp(280px, 42vw, 560px)', width: '100%', objectPosition: '45% 50%' }} /></Hatch>
      </section>
    </>
  );
};
