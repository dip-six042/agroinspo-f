import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Briefcase, CalendarDays, Pause, Play, Store, Video, type LucideIcon } from 'lucide-react';
import { api, Job, JOB_TYPE_LABELS } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { FARM_LIFE, GREENHOUSE, SLIDES } from '../data/photos';
import { Button } from './ui';
import { Reveal } from './motion';
import { payText } from './views/jobs/payText';

const WRAP = 'max-w-[1240px] mx-auto px-5 sm:px-7';
const H2 = 'font-display text-[30px] md:text-[42px] leading-[1.12] tracking-[-0.03em] text-balance';
const COUNT = SLIDES.length;

const IconButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { dark?: boolean }> = ({ dark, className = '', ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`w-12 h-12 shrink-0 rounded-xl inline-flex items-center justify-center transition-colors ${
      dark ? 'border-[1.5px] border-stone-400 text-white hover:bg-white/10' : 'bg-mist text-ink hover:bg-stone-200'
    } ${className}`}
  />
);

/* ---------- picture slideshow in a leaf ---------- */
const Hero: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const calm = Boolean(useReducedMotion());
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(!calm);
  // Pictures load only when they are about to be shown, to save data on phones.
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0, 1]));
  const touchX = useRef(0);
  const next = (i + 1) % COUNT;

  useEffect(() => {
    setSeen((s) => (s.has(i) && s.has(next) ? s : new Set([...s, i, next])));
  }, [i, next]);
  useEffect(() => {
    if (calm) setPlaying(false);
  }, [calm]);
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setI(next), 5000);
    return () => window.clearTimeout(t);
  }, [playing, i, next]);

  const go = (n: number) => {
    setI((n + COUNT) % COUNT);
    setPlaying(false);
  };

  return (
    <section aria-label="Welcome" className="bg-ink text-white overflow-hidden">
      <div className="max-w-[1480px] mx-auto px-4 pt-4 pb-9 lg:pl-12 lg:pr-7 lg:py-9 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-x-14 items-center">
        <div
          className="relative h-[min(380px,48dvh)] min-h-[260px] sm:h-[440px] lg:h-[min(600px,calc(100dvh-9rem))] lg:min-h-[440px] lg:order-2"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1));
          }}
        >
          <div className="absolute inset-0 overflow-hidden bg-slate-950 rounded-[150px_24px_150px_24px] lg:rounded-[300px_32px_300px_32px]">
            {SLIDES.map((s, k) =>
              seen.has(k) ? (
                <img
                  key={s.src}
                  src={s.src}
                  srcSet={`${s.small} 860w, ${s.src} 1600w`}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  alt={k === i ? s.alt : ''}
                  aria-hidden={k !== i}
                  fetchPriority={k === 0 ? 'high' : 'auto'}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{
                    objectPosition: s.position,
                    opacity: k === i ? 1 : 0,
                    transform: `scale(${k === i && !calm ? 1.08 : 1})`,
                    transition: calm ? 'none' : 'opacity .9s ease, transform 7s linear'
                  }}
                />
              ) : null
            )}
          </div>
          <button
            type="button"
            onClick={() => go(next)}
            aria-label="Show the next picture"
            className="absolute -left-2 -bottom-2 lg:-left-3.5 lg:-bottom-3.5 w-[124px] h-24 lg:w-[230px] lg:h-44 border-8 border-ink bg-ink overflow-hidden rounded-[20px_52px_20px_52px] lg:rounded-[32px_96px_32px_96px]"
          >
            {SLIDES.map((s, k) =>
              seen.has(k) ? (
                <img key={s.small} src={s.small} alt="" className="absolute inset-0 w-full h-full object-cover"
                  style={{ objectPosition: s.position, opacity: k === next ? 1 : 0, transition: calm ? 'none' : 'opacity .9s ease' }} />
              ) : null
            )}
          </button>
        </div>

        <div className="mt-5 lg:mt-0 px-1 lg:px-0 flex flex-col gap-4 lg:gap-7">
          {/* Every slide's words share one grid cell, so the page never jumps when they change. */}
          <div className="order-2 lg:order-1 grid items-start lg:items-end">
            {SLIDES.map((s, k) => (
              <div key={s.title} aria-hidden={k !== i} className={`[grid-area:1/1] ${k === i ? '' : 'invisible'}`}>
                {React.createElement(k === 0 ? 'h1' : 'h2', { className: 'font-display text-[36px] sm:text-[46px] lg:text-[clamp(44px,5vw,66px)] leading-[1.04] tracking-[-0.035em] text-balance' }, s.title)}
                <p className="mt-3.5 text-[17px] lg:text-[18px] leading-[1.45] text-white/85">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="order-3 lg:order-2 flex flex-col sm:flex-row gap-3">
            <Button variant="lime" className="!h-[52px] !px-6 !text-[16px]" onClick={() => onNavigate(user ? 'community' : 'auth:signup')}>
              {user ? 'Go to my home' : 'Join free'} <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
            <button type="button" onClick={() => onNavigate(user ? 'specialists' : 'community')} className="h-[52px] px-6 rounded-xl border-[1.5px] border-stone-400 text-[16px] font-semibold hover:bg-white/10 transition-colors">
              {user ? 'Find an expert' : 'Look around first'}
            </button>
          </div>
          <div className="order-1 lg:order-3 flex flex-wrap items-center gap-2">
            <IconButton dark aria-label="Previous picture" onClick={() => go(i - 1)}><ArrowLeft className="w-5 h-5" /></IconButton>
            <IconButton dark aria-label="Next picture" onClick={() => go(next)}><ArrowRight className="w-5 h-5" /></IconButton>
            <IconButton dark aria-label={playing ? 'Pause pictures' : 'Play pictures'} onClick={() => setPlaying(!playing)}>
              {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </IconButton>
            <div className="flex items-center">
              {SLIDES.map((s, k) => (
                <button key={s.title} type="button" onClick={() => go(k)} aria-label={`Picture ${k + 1} of ${COUNT}`} aria-current={k === i} className="h-11 px-1 flex items-center">
                  <span className={`block h-2.5 rounded-[8px_2px_8px_2px] transition-all ${k === i ? 'w-8 bg-lime' : 'w-3.5 bg-stone-400/70'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------- photo strip ---------- */
const FarmLife = () => {
  const strip = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const slide = (d: number) => strip.current?.scrollBy({ left: d * strip.current.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
  return (
    <section aria-label="Life on the farm" className={`${WRAP} pt-12 md:pt-[72px] !pr-0 sm:!pr-7`}>
      <div className="flex items-end justify-between gap-4 pr-5 sm:pr-0">
        <h2 className={H2}>Life on the farm</h2>
        <div className="flex gap-2">
          <IconButton aria-label="Earlier photos" onClick={() => slide(-1)}><ArrowLeft className="w-5 h-5" /></IconButton>
          <IconButton aria-label="More photos" onClick={() => slide(1)}><ArrowRight className="w-5 h-5" /></IconButton>
        </div>
      </div>
      <div ref={strip} tabIndex={0} role="group" aria-label="Farm photos" className="mt-5 flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-3">
        {FARM_LIFE.map((p) => (
          <figure key={p.src} className={`shrink-0 snap-start max-w-[86%] ${p.wide ? 'w-[375px] md:w-[540px]' : 'w-[290px] md:w-[410px]'}`}>
            <img src={p.src} alt={p.alt} loading="lazy" style={{ objectPosition: p.position }} className="block w-full h-[250px] md:h-[360px] object-cover rounded-3xl bg-mist" />
            <figcaption className="pt-2.5 text-[16px] font-medium">{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

const NEEDS: { icon: LucideIcon; title: string; text: string; view: string }[] = [
  { icon: Video, title: 'Ask an expert', text: 'Book a video or audio call. See the price first.', view: 'specialists' },
  { icon: Briefcase, title: 'Find farm work', text: 'Free to apply, always.', view: 'jobs' },
  { icon: CalendarDays, title: 'Join live talks', text: 'Learn from working farmers and vets.', view: 'events' },
  { icon: Store, title: 'Meet suppliers', text: 'Seed, feed, tools and services.', view: 'suppliers' }
];
const FEES = [
  ['Consultations', 'The expert sets the price. We keep 10%.'],
  ['Jobs', 'Free to apply. Employers pay one listing fee.'],
  ['Books', 'The author sets the price. We keep 10%.']
];

export const LandingPage: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { formatMoney } = useCurrency();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  useEffect(() => {
    api.get<{ jobs: Job[] }>('/jobs?limit=4').then((r) => setJobs(r.jobs)).catch(() => setJobs([]));
  }, []);

  return (
    <>
      <Hero onNavigate={onNavigate} />

      <section className={`${WRAP} pt-10 md:pt-[72px]`}>
        <h2 className={H2}>What do you need today?</h2>
        <div className="mt-5 md:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {NEEDS.map(({ icon: Icon, title, text, view }, k) => (
            <button key={view} type="button" onClick={() => onNavigate(view)}
              className={`min-h-[168px] p-4 sm:p-5 rounded-3xl text-left flex flex-col justify-between gap-5 transition-colors ${k === 0 ? 'bg-ink text-white hover:bg-ink-soft' : 'bg-mist hover:bg-stone-200'}`}>
              <Icon className={`w-[30px] h-[30px] ${k === 0 ? 'text-lime' : ''}`} strokeWidth={1.7} aria-hidden="true" />
              <span>
                <span className="block text-[18px] sm:text-[19px] font-semibold leading-tight">{title}</span>
                <span className={`block mt-1 text-[15px] leading-[1.4] ${k === 0 ? 'text-white/80' : 'text-slate-500'}`}>{text}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <FarmLife />

      <section className={`${WRAP} pt-9 md:pt-16`}>
        <Reveal className="rounded-3xl overflow-hidden bg-mist grid md:grid-cols-2">
          <img src={GREENHOUSE.src} srcSet={`${GREENHOUSE.small} 860w, ${GREENHOUSE.src} 1600w`} sizes="(min-width: 768px) 50vw, 100vw" alt={GREENHOUSE.alt} loading="lazy"
            style={{ objectPosition: GREENHOUSE.position }} className="w-full h-[230px] md:h-[380px] object-cover" />
          <div className="px-6 py-7 md:px-8 flex flex-col justify-center items-start gap-4">
            <h2 className="font-display text-[30px] leading-[1.12] tracking-[-0.03em] text-balance">Talk to someone who knows your crop</h2>
            <p className="text-[17px] leading-normal text-slate-500">Every expert shows what we checked, their price and their free times. If they cancel, you get a full refund.</p>
            <Button variant="outline" className="!h-[52px] !px-6 !text-[16px] bg-white" onClick={() => onNavigate('specialists')}>Find an expert</Button>
          </div>
        </Reveal>
      </section>

      <section className={`${WRAP} py-11 md:pt-[76px] md:pb-[72px] grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-x-16 gap-y-6`}>
        <div>
          <h2 className={H2}>Work on farms</h2>
          <p className="mt-4 text-[17px] leading-normal text-slate-500">Search by place and type of work. You never pay to apply.</p>
          <Button variant="outline" className="max-lg:hidden mt-5 !h-[52px] !px-6 !text-[16px]" onClick={() => onNavigate('jobs')}>See all jobs</Button>
        </div>
        <div className="min-w-0">
          {jobs?.length ? (
            <ul className="border-b border-stone-200">
              {jobs.map((j) => (
                <li key={j.id}>
                  <button type="button" onClick={() => onNavigate(`jobs:view:${j.id}`)} className="w-full py-4 border-t border-stone-200 flex items-center gap-4 text-left hover:bg-stone-50">
                    <span className="flex-1 min-w-0">
                      <span className="block text-[17px] font-semibold">{j.title}</span>
                      <span className="block mt-0.5 text-[14px] text-slate-500">{j.location} · {JOB_TYPE_LABELS[j.employmentType] ?? j.employmentType}</span>
                    </span>
                    <span className="max-w-[45%] text-right text-[15px] font-semibold">{payText(j, formatMoney)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl bg-mist p-6">
              <p className="text-[18px] font-semibold">{jobs ? 'No jobs are listed yet' : 'Loading jobs…'}</p>
              {jobs && <p className="mt-1.5 text-[16px] text-slate-500">New farm jobs show here as soon as they are approved. Hiring? Post the first one.</p>}
            </div>
          )}
          <Button variant="outline" className="lg:hidden mt-5 w-full !h-[52px] !text-[16px]" onClick={() => onNavigate('jobs')}>See all jobs</Button>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className={`${WRAP} py-10 md:pt-16 md:pb-[68px]`}>
          <h2 className={H2}>You see the price before you pay</h2>
          <div className="mt-6 md:mt-8 grid md:grid-cols-3 gap-x-9 gap-y-5">
            {FEES.map(([title, text]) => (
              <div key={title} className="border-t-[1.5px] border-stone-400/50 pt-3.5">
                <h3 className="text-[18px] font-semibold text-lime">{title}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.45] text-white/85">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
