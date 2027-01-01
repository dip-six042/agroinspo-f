import React, { useEffect, useLayoutEffect, useId, useRef, useState } from 'react';
import { api, ApiError, Article, Person, Question, Webinar } from './lib/api';
import { ago, clock, dayNum, monthYear, plural, price, weekday } from './lib/format';
import { ALT, PhotoName, POSITION, src, TOPIC_PHOTO } from './lib/photos';
import { shrinkPhoto } from './lib/photo';
import { working } from './lib/working';
import { opening, RockingEgg } from './loader';
import { go, Link } from './lib/router';
import { AnimatePresence, DROP, m, Rock, useReducedMotion } from './motion';

/* ---------- pictures ---------- */
export const Photo: React.FC<{ n: PhotoName; className?: string; style?: React.CSSProperties; sizes?: string; alt?: string; eager?: boolean }> = ({ n, className, style, sizes = '(max-width: 700px) 100vw, 50vw', alt, eager }) => (
  <img {...src(n)} sizes={sizes} alt={alt ?? ALT[n]} loading={eager ? 'eager' : 'lazy'} className={className} style={{ objectPosition: POSITION[n], ...style }} />
);
/** An uploaded picture, or a stock photo until there is one. */
export const Picture: React.FC<{ url: string; fallback: PhotoName; className?: string; style?: React.CSSProperties; sizes?: string; eager?: boolean }> = ({ url, fallback, eager, sizes, ...rest }) =>
  url ? <img src={url} alt="" loading={eager ? 'eager' : 'lazy'} {...rest} /> : <Photo n={fallback} alt="" eager={eager} sizes={sizes} {...rest} />;

export const Face: React.FC<{ person: Pick<Person, 'name' | 'photoUrl'>; style?: React.CSSProperties }> = ({ person, style }) =>
  person.photoUrl ? <img src={person.photoUrl} alt={person.name} className="egg" style={style} loading="lazy" />
    : <div className="egg blank" aria-hidden="true" style={style}>{person.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</div>;

const EggInTray: React.FC<{ n: PhotoName; delay: number }> = ({ n, delay }) => (
  <AnimatePresence mode="wait">
    <m.div key={n} initial={{ y: -80, rotate: -12, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1, transition: { ...DROP, delay, opacity: { duration: 0.28, delay } } }} exit={{ y: -60, rotate: 8, opacity: 0, transition: { duration: 0.4, ease: [0.5, 0, 0.8, 0.4] } }} style={{ transformOrigin: '50% 85%' }}>
      <Photo n={n} className="egg" sizes="(max-width: 640px) 33vw, 300px" eager />
    </m.div>
  </AnimatePresence>
);

/** Eggs in a tray. With `more`, one egg at a time is lifted out and another photo takes its place. */
export const Tray: React.FC<{ photos: PhotoName[]; more?: PhotoName[]; hideOnPhone?: number }> = ({ photos, more, hideOnPhone = 3 }) => {
  const still = useReducedMotion();
  const [shown, setShown] = useState(photos);
  const [first, setFirst] = useState(true);
  const [paused, setPaused] = useState(false);
  const turn = useRef({ slot: 1, waiting: more ?? [] });
  useEffect(() => {
    if (!more || still || paused) return;
    let gone = false;
    const t = window.setInterval(async () => {
      if (document.hidden) return;
      const { slot, waiting } = turn.current;
      const [next, ...rest] = waiting;
      const img = new Image();
      Object.assign(img, { sizes: '(max-width: 640px) 33vw, 300px', ...src(next) });
      await img.decode().catch(() => {}); // never swap in a photo that is still loading
      if (gone) return;
      setFirst(false);
      setShown((s) => {
        turn.current = { slot: (slot + 2) % (window.innerWidth <= 640 ? hideOnPhone : s.length), waiting: [...rest, s[slot]] };
        return s.map((x, i) => (i === slot ? next : x));
      });
    }, 3200);
    return () => { gone = true; window.clearInterval(t); };
  }, [paused, still]);
  return (
    <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>{/* photos wait while someone points at them */}
      <div className="tray">
        {shown.map((n, i) => (
          <div key={i} className={`cup ${i >= hideOnPhone ? 'desk' : ''}`}>
            <div className="seat"><EggInTray n={n} delay={first ? (opening.now ? 0.4 : 0.1) + i * 0.1 : 0} /></div>
            <svg viewBox="0 0 200 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2L9 2C22 34 52 56 100 56S178 34 191 2L200 2V111H0Z" fill="#1a2fb0" /></svg>
          </div>
        ))}
      </div>
    </div>
  );
};

/** An e-book standing on a shelf. The uploaded cover is wrapped around it. */
export const BookCover: React.FC<{ id: string; title: string; hasCover: boolean; width: number; version?: string; turn?: boolean }> = ({ id, title, hasCover, width, version, turn }) => {
  const spine = ['#122285', '#a31a11', '#161616'][[...title].reduce((n, c) => n + c.charCodeAt(0), 0) % 3];
  return (
    <m.div className="book" role="img" aria-label={`Book cover: ${title}`} style={{ '--w': `${width}px`, '--spine': spine } as React.CSSProperties} whileHover="face">
      <div className="shadow" />
      <m.div className="body" initial={{ rotateY: turn ? 78 : 31 }} animate={{ rotateY: 31 }} variants={{ face: { rotateY: 9 } }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}>
        <div className="spine">{width > 120 && <span>{title}</span>}</div>
        <div className="face">{hasCover ? <img src={`/api/books/${id}/cover${version ? `?v=${encodeURIComponent(version)}` : ''}`} alt="" /> : <b>{title}</b>}</div>
      </m.div>
    </m.div>
  );
};

export const Icon: React.FC<{ d: string; size?: number }> = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true" style={{ flex: 'none' }}><path d={d} /></svg>
);

/* ---------- cards ---------- */
export const TicketCard: React.FC<{ w: Webinar }> = ({ w }) => {
  const full = w.seatsLeft === 0 && !w.myTicket;
  return (
    <m.article className="ticket" initial={{ x: -28 }} whileInView={{ x: 0 }} viewport={{ once: true, amount: 0.3 }} whileHover="tear" transition={{ type: 'spring', stiffness: 110, damping: 20 }}>
      <m.div className="stub" style={{ transformOrigin: '100% 100%' }} variants={{ tear: { rotate: -2.5, x: -5 } }} transition={{ type: 'spring', stiffness: 180, damping: 18 }}><b>{dayNum(w.startsAt)}</b>{monthYear(w.startsAt)}<i /><i /></m.div>
      <div className="what">
        <h3><Link href={`/webinars/${w.id}`}>{w.title}</Link></h3>
        <p className="muted">{w.description}</p>
        <p className="fine" style={{ fontWeight: 500 }}>{[weekday(w.startsAt), clock(w.startsAt), `${w.durationMin} minutes`, w.facilitator?.name].filter(Boolean).join(', ')}</p>
      </div>
      <div className="buy">
        <span className="price">{price(w.priceNgn)}</span>
        {w.myTicket ? <Link className="btn sm" href={`/webinars/${w.id}/ticket`}>My ticket</Link>
          : full ? <span className="strong">Full</span> : <Link className="btn sm" href={`/webinars/${w.id}`}>Get a seat</Link>}
      </div>
    </m.article>
  );
};
export const ArticleCard: React.FC<{ a: Article }> = ({ a }) => (
  <article className="col" style={{ gap: 12 }}>
    <Picture url={a.imageUrl} fallback={TOPIC_PHOTO[a.topic] || 'hens'} style={{ width: '100%', aspectRatio: '4 / 3' }} />
    <h3><Link href={`/learn/${a.slug}`}>{a.title}</Link></h3>
    <p className="muted">{a.summary}</p>
    <p className="fine">{a.minutes} min read</p>
  </article>
);
export const QuestionRow: React.FC<{ q: Question }> = ({ q }) => (
  <article className="question">
    <Rock className="egg-num"><b>{q.commentCount}</b>{q.commentCount === 1 ? 'reply' : 'replies'}</Rock>
    <div><h3><Link href={`/forum/${q.id}`}>{q.title}</Link></h3><p>{q.author.name} in {q.section}, {ago(q.createdAt)}</p></div>
  </article>
);

/* ---------- forms ---------- */
type Box = { label: string; hint?: React.ReactNode; value: string; onChange: (v: string) => void };
export const Field: React.FC<Box & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>> = ({ label, hint, value, onChange, ...rest }) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-h` : undefined} {...rest} />
      {hint && <p className="hint" id={`${id}-h`}>{hint}</p>}
    </div>
  );
};
export const Area: React.FC<Box & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> & { boxRef?: React.Ref<HTMLTextAreaElement> }> = ({ label, hint, value, onChange, rows = 6, boxRef, ...rest }) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} ref={boxRef} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-h` : undefined} {...rest} />
      {hint && <p className="hint" id={`${id}-h`}>{hint}</p>}
    </div>
  );
};
export const Select: React.FC<Box & { options: (string | [string, string])[] }> = ({ label, hint, value, onChange, options }) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}</select>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
};
export const Check: React.FC<{ checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }> = ({ checked, onChange, children }) => (
  <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>
);
export const SearchBox: React.FC<{ label: string; value: string; onSearch: (v: string) => Promise<unknown>; onBlue?: boolean }> = ({ label, value, onSearch, onBlue }) => {
  const [v, set] = useState(value);
  useEffect(() => set(value), [value]);
  return (
    <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); void onSearch(v.trim()).finally(working()); }}>
      <input type="search" aria-label={label} placeholder={label} value={v} onChange={(e) => set(e.target.value)} />
      <button className={`btn ${onBlue ? 'on-blue' : ''}`}>Search</button>
    </form>
  );
};

/** Runs a save, keeps the button disabled meanwhile, and holds the message to show. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);
  const run = async (work: () => Promise<unknown>) => {
    if (running.current) return false;
    running.current = true;
    const done = working();
    setBusy(true);
    setError('');
    try {
      await work();
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.code === 'login_required') go(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
      return false;
    } finally {
      running.current = false;
      done();
      setBusy(false);
    }
  };
  return { busy, error, run, setError };
}
export const Problem: React.FC<{ children?: React.ReactNode }> = ({ children }) => (children ? <p className="note bad" role="alert">{children}</p> : null);

/** A file button. Pictures are made smaller before they are sent. */
export const FileButton: React.FC<{ accept: string; onFile: (f: File) => void; children: React.ReactNode; disabled?: boolean; shrink?: boolean; className?: string }> = ({ accept, onFile, children, disabled, shrink, className = 'btn line sm' }) => {
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={button} type="button" className={className} disabled={disabled} onClick={() => input.current?.click()}>{children}</button>
      <input ref={input} type="file" accept={accept} hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        if (!shrink) return onFile(f);
        const done = working(button.current); // a big photo takes a slow phone a few seconds
        const small = await shrinkPhoto(f).catch(() => f);
        done();
        onFile(small);
      }} />
    </>
  );
};
export const PHOTO_FILES = 'image/jpeg,image/png,image/webp';
export const PictureField: React.FC<{ label: string; url: string; onChange: (id: string | null, url: string) => void; egg?: boolean; to?: string }> = ({ label, url, onChange, egg, to = '/admin/images' }) => {
  const { busy, error, run } = useAction();
  return (
    <div className="field">
      <span className="strong" style={{ fontSize: 16 }}>{label}</span>
      <div className="row" style={{ gap: 18 }}>
        {url && <img src={url} alt="" className={egg ? 'egg' : ''} style={egg ? { width: 105 } : { width: 220, height: 130 }} />}
        <FileButton accept={PHOTO_FILES} shrink disabled={busy} onFile={(f) => run(async () => { const r = await api.upload<{ imageId: string; imageUrl: string }>(to, f); onChange(r.imageId, r.imageUrl); })}>
          {busy ? 'Adding…' : url ? 'Change picture' : 'Add a picture'}
        </FileButton>
        {url && <button type="button" className="btn clear sm" onClick={() => onChange(null, '')}>Remove</button>}
      </div>
      <Problem>{error}</Problem>
    </div>
  );
};

/* ---------- pop-up ---------- */
export const Dialog: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  const id = useId();
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="col gap-24"><h2 id={id} className="h-small">{title}</h2>{children}</div>
    </dialog>
  );
};
/** "Are you sure?" with an optional reason box. */
export const Confirm: React.FC<{ title: string; text?: React.ReactNode; yes: string; reason?: string; danger?: boolean; onYes: (reason: string) => Promise<unknown>; onClose: () => void }> = ({ title, text, yes, reason, danger, onYes, onClose }) => {
  const [why, setWhy] = useState('');
  const { busy, error, run } = useAction();
  return (
    <Dialog title={title} onClose={onClose}>
      {text && <p>{text}</p>}
      {reason && <Area label={reason} rows={3} value={why} onChange={setWhy} />}
      <Problem>{error}</Problem>
      <div className="row">
        <button className={`btn ${danger ? 'danger' : ''}`} disabled={busy || (!!reason && why.trim().length < 5)} onClick={async () => { if (await run(() => onYes(why.trim()))) onClose(); }}>{busy ? 'Please wait…' : yes}</button>
        <button className="btn line" onClick={onClose}>Go back</button>
      </div>
    </Dialog>
  );
};

/* ---------- waiting, errors, nothing here ---------- */
/** Waits a moment before it says anything, and lets the content fade in when it comes. */
export const Loading: React.FC = () => {
  const [stage, set] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = [window.setTimeout(() => set(1), 250), window.setTimeout(() => set(2), 5000)];
    return () => t.forEach(clearTimeout);
  }, []);
  useLayoutEffect(() => {
    const parent = box.current!.parentElement!;
    const before = new Set(parent.children);
    return () => queueMicrotask(() => {
      for (const el of parent.children) if (!before.has(el)) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    });
  }, []);
  return (
    <div ref={box} role="status" className="loading">
      {stage > 0 && <><RockingEgg /><p>{stage > 1 ? 'Still loading. This can take up to a minute the first time.' : 'Loading…'}</p></>}
    </div>
  );
};
/** The same egg, smaller, for one part of a page that comes later than the rest. */
export const Wait: React.FC<{ error?: ApiError; retry?: () => Promise<unknown>; text?: string }> = ({ error, retry, text = 'Loading…' }) => {
  const [late, setLate] = useState(false);
  const { busy, run } = useAction();
  useEffect(() => { const t = window.setTimeout(() => setLate(true), 250); return () => clearTimeout(t); }, []);
  if (error) return <div className="row" role="alert"><p>This part didn’t load.</p>{retry && <button type="button" className="btn line sm" disabled={busy} onClick={() => run(retry)}>Try again</button>}</div>;
  return <div className="wait" role="status">{late && <><RockingEgg width={30} /><p>{text}</p></>}</div>;
};
export const Failed: React.FC<{ error: ApiError; retry?: () => void }> = ({ error, retry }) => (
  <section className="wrap band col gap-24" style={{ alignItems: 'flex-start', minHeight: '55vh' }}>
    <h1 className="h-mid">{error.status === 404 ? 'We can’t find that page' : 'That didn’t load'}</h1>
    <p className="lead">{error.status === 404 ? 'It may have been moved or taken down.' : error.message}</p>
    {error.status === 404 || !retry ? <Link className="btn" href="/">Go to the home page</Link> : <button className="btn" onClick={retry}>Try again</button>}
  </section>
);
export const Copy: React.FC = () => {
  const [done, set] = useState(false);
  return <button className="btn line sm" onClick={() => navigator.clipboard.writeText(window.location.origin + window.location.pathname).then(() => set(true), () => {})} aria-live="polite">{done ? 'Link copied' : 'Copy link'}</button>;
};
export const seats = (w: Webinar) => (w.seatsLeft === null ? '' : w.seatsLeft === 0 ? 'All seats are taken.' : `${plural(w.seatsLeft, 'seat')} left.`);
