import React, { useEffect, useState } from 'react';
import { Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { api, Booking, EventItem, formatEventDate, Job, JOB_TYPE_LABELS } from '../../lib/api';
import { Button, naira } from '../ui';
import { payText } from './jobs/payText';

type Go = { onNavigate: (v: string) => void; className?: string };

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const bookings: { user: string; at: number; get: Promise<Booking[]> } = { user: '', at: 0, get: Promise.resolve([]) };
/** The card is on the page twice (phone and laptop positions), so both share one request. */
function loadBookings(userId: string, specialist: boolean) {
  if (bookings.user !== userId || Date.now() - bookings.at > 5000) {
    const mine = (as: string) => api.get<{ bookings: Booking[] }>(`/me/bookings?as=${as}`).then((r) => r.bookings).catch(() => [] as Booking[]);
    Object.assign(bookings, { user: userId, at: Date.now(), get: Promise.all([mine('client'), specialist ? mine('specialist') : []]).then((l) => l.flat()) });
  }
  return bookings.get;
}

export const NextCall: React.FC<Go> = ({ onNavigate, className = '' }) => {
  const { user } = useAuth();
  const [next, setNext] = useState<Booking | null>(null);
  useEffect(() => {
    if (!user) return;
    let live = true;
    loadBookings(user.id, user.role === 'specialist').then((list) => {
      const soon = list
        .filter((b) => ['confirmed', 'in_progress'].includes(b.status) && new Date(b.endsAt).getTime() > Date.now())
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      if (live) setNext(soon[0] ?? null);
    });
    return () => {
      live = false;
    };
  }, [user?.id]);
  if (!next) return null;
  const other = next.role === 'specialist' ? next.client.name : next.specialist.name;
  return (
    <section className={`rounded-3xl bg-ink text-white p-5 ${className}`}>
      <p className="text-[15px] text-white/80">Your next call</p>
      <h2 className="mt-1.5 font-display text-[23px] leading-tight tracking-[-0.02em]">{next.serviceTitle} with {other}</h2>
      <p className="mt-1.5 text-[16px] text-white/85">{formatEventDate(next.startsAt)} · {next.durationMin} minutes</p>
      <Button variant="lime" className="mt-4 w-full" onClick={() => onNavigate(next.canJoin ? `consultations:call:${next.id}` : `consultations:${next.id}`)}>
        {next.canJoin ? <>Join the call <Video className="w-5 h-5" aria-hidden="true" /></> : 'See the booking'}
      </Button>
    </section>
  );
};

export const NextTalk: React.FC<Go> = ({ onNavigate }) => {
  const [event, setEvent] = useState<EventItem | null>(null);
  useEffect(() => {
    api.get<{ events: EventItem[] }>('/events?when=upcoming').then((r) => setEvent(r.events[0] ?? null)).catch(() => {});
  }, []);
  if (!event) return null;
  return (
    <section className="rounded-3xl bg-mist p-5">
      <h2 className="text-[19px] font-semibold leading-snug">{event.title}</h2>
      <p className="mt-1.5 text-[15px] leading-[1.45] text-slate-500">{event.status === 'live' ? 'Live now' : `Live talk · ${formatEventDate(event.startsAt)}`} · {event.priceNgn ? naira(event.priceNgn) : 'Free'}</p>
      <Button variant="outline" className="mt-3.5 w-full bg-white" onClick={() => onNavigate(`events:${event.id}`)}>
        {event.isHost ? 'Open your talk' : event.myRegistration === 'registered' ? 'You’re going. See details' : 'See the talk'}
      </Button>
    </section>
  );
};

export const JobsNearby: React.FC<Go> = ({ onNavigate }) => {
  const { formatMoney } = useCurrency();
  const [jobs, setJobs] = useState<Job[]>([]);
  useEffect(() => {
    api.get<{ jobs: Job[] }>('/jobs?limit=3').then((r) => setJobs(r.jobs)).catch(() => {});
  }, []);
  if (!jobs.length) return null;
  return (
    <section className="rounded-3xl border border-stone-200 px-5 pt-[18px] pb-2">
      <h2 className="text-[19px] font-semibold mb-3">New jobs</h2>
      {jobs.map((j) => (
        <button key={j.id} onClick={() => onNavigate(`jobs:view:${j.id}`)} className="w-full py-3.5 border-t border-stone-200 flex flex-col gap-1 text-left hover:bg-stone-50">
          <span>
            <span className="block text-[16px] font-semibold">{j.title}</span>
            <span className="block mt-0.5 text-[14px] text-slate-500">{j.location} · {JOB_TYPE_LABELS[j.employmentType] ?? j.employmentType}</span>
          </span>
          <span className="text-[14.5px] font-semibold">{payText(j, formatMoney)}</span>
        </button>
      ))}
      <button onClick={() => onNavigate('jobs')} className="w-full min-h-12 border-t border-stone-200 text-left text-[15px] font-medium underline underline-offset-4">See all jobs</button>
    </section>
  );
};
