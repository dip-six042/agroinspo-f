import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, Menu, Plus, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LiveNotification, timeAgo } from '../lib/api';
import { Avatar, Button } from './ui';

export const BrandMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path d="M7 22.5C7 14 12.5 8 22 7.5c.4 8.6-5.4 15-15 15Z" fill="currentColor" />
    <path d="M12.5 26.5C13.2 21 17 16.6 25 15.6c-.1 6.4-4.7 10.9-12.5 10.9Z" fill="currentColor" opacity=".6" />
  </svg>
);

const Logo: React.FC<{ onClick: () => void; className?: string }> = ({ onClick, className = '' }) => (
  <button onClick={onClick} aria-label="Agro Inspo front page" className={`min-h-11 flex items-center gap-2.5 shrink-0 ${className}`}>
    <BrandMark className="w-[30px] h-[30px] text-emerald-600" />
    <span className="font-display text-[19px] sm:text-[21px] tracking-[-0.02em]">Agro Inspo</span>
  </button>
);

const LINKS = [
  ['community', 'Community'], ['specialists', 'Experts'], ['jobs', 'Jobs'], ['events', 'Events'], ['suppliers', 'Suppliers'], ['books', 'Bookstore'], ['opportunities', 'Opportunities']
];

/** Top bar for visitors, and for members looking at the front page. */
export const VisitorBar: React.FC<{ currentView: string; onNavigate: (v: string) => void }> = ({ currentView, onNavigate }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const base = currentView.split(':')[0];
  useEffect(() => setOpen(false), [currentView]);
  const joinLabel = user ? 'My home' : 'Join free';
  const join = () => onNavigate(user ? 'community' : 'auth:signup');

  return (
    <header className="relative z-40 shrink-0 bg-white">
      <div className="h-[4.5rem] max-w-[1240px] mx-auto pl-5 pr-2.5 sm:px-7 flex items-center justify-between gap-5">
        <Logo onClick={() => onNavigate('landing')} />
        <nav aria-label="Main" className="hidden xl:flex gap-6">
          {LINKS.map(([view, label]) => (
            <button key={view} onClick={() => onNavigate(view)} aria-current={base === view ? 'page' : undefined}
              className={`min-h-11 text-[16px] font-medium underline-offset-8 decoration-2 decoration-lime hover:underline ${base === view ? 'underline' : ''}`}>{label}</button>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-4">
          {!user && <button onClick={() => onNavigate('auth:login')} className="min-h-11 px-2.5 text-[16px] font-semibold">Log in</button>}
          <Button variant="lime" className="max-sm:hidden !text-[16px]" onClick={join}>{joinLabel}</Button>
          <button onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="xl:hidden w-12 h-12 rounded-xl inline-flex items-center justify-center hover:bg-mist">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="xl:hidden absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto bg-white px-5 sm:px-7 pt-1 pb-6 shadow-[0_18px_30px_rgb(18_53_36/0.18)]">
          <nav aria-label="Menu">
            {LINKS.map(([view, label]) => (
              <button key={view} onClick={() => onNavigate(view)} aria-current={base === view ? 'page' : undefined} className="w-full min-h-[52px] flex items-center justify-between border-t border-stone-200 first:border-0 text-left text-[19px] font-medium">
                {label}{base === view && <span className="w-2.5 h-2.5 rounded-[6px_1px_6px_1px] bg-emerald-600" />}
              </button>
            ))}
          </nav>
          <Button variant="lime" className="mt-3.5 w-full !h-[52px] !text-[16px]" onClick={join}>{joinLabel} <ArrowRight className="w-5 h-5" aria-hidden="true" /></Button>
        </div>
      )}
    </header>
  );
};

/** Where tapping a notification takes the member. */
function notificationView(link: string): string | null {
  const [kind, ref] = link.split(/:(.*)/s);
  const routes: Record<string, string> = {
    post: 'community', settings: link, job: `jobs:view:${ref}`, jobs: link, event: `events:${ref}`, payment: `payment:${ref}`, booking: `consultations:${ref}`,
    consultations: link, earnings: 'earnings', books: link, creator: 'creator', messages: link, support: link, business: link, suppliers: link,
    user: `specialists:${ref}`, admin: ref ? `portal:${ref}` : 'portal'
  };
  return routes[kind] ?? null;
}

const Notifications: React.FC<{ onNavigate: (v: string) => void }> = ({ onNavigate }) => {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  const pick = (n: LiveNotification) => {
    auth.markRead(n.id);
    setOpen(false);
    const view = notificationView(n.link);
    if (view) onNavigate(view);
  };
  return (
    <div className="relative" ref={box}>
      <button onClick={() => setOpen(!open)} aria-label={`Notifications, ${auth.unread} unread`} aria-expanded={open} className="relative w-12 h-12 rounded-xl bg-mist inline-flex items-center justify-center hover:bg-stone-200">
        <Bell className="w-[22px] h-[22px]" strokeWidth={1.8} />
        {auth.unread > 0 && <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-lime border-2 border-white text-[12px] font-semibold inline-flex items-center justify-center">{auth.unread > 99 ? '99+' : auth.unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-[360px] max-w-[calc(100vw-2.5rem)] bg-white rounded-2xl border border-stone-200 shadow-xl p-2 z-50">
          <div className="flex items-center justify-between gap-3 px-3 min-h-11">
            <span className="text-[17px] font-semibold">Notifications</span>
            {auth.unread > 0 && <button onClick={auth.markAllRead} className="min-h-11 text-[14px] font-medium underline underline-offset-4">Mark all read</button>}
          </div>
          {auth.notifications.length === 0 && <p className="px-3 pb-3 text-[15px] text-slate-500">You’re all caught up. Replies, bookings and account news show here.</p>}
          <div className="max-h-[min(24rem,60dvh)] overflow-y-auto">
            {auth.notifications.map((n) => (
              <button key={n.id} onClick={() => pick(n)} className="w-full text-left px-3 py-3 rounded-xl hover:bg-mist flex gap-3">
                <span className={`mt-[7px] w-2.5 h-2.5 rounded-[6px_1px_6px_1px] shrink-0 ${n.read ? 'bg-stone-200' : 'bg-emerald-600'}`} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-[15px] ${n.read ? '' : 'font-semibold'}`}>{n.title}</span>
                  <span className="block mt-0.5 text-[14px] leading-snug text-slate-500 break-words">{n.body}</span>
                  <span className="block mt-0.5 text-[13px] text-slate-400">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/** Top bar on every signed-in page: search, notifications, new post and the account menu. */
export const MemberBar: React.FC<{ currentView: string; onNavigate: (v: string) => void; onMenu: () => void }> = ({ currentView, onNavigate, onMenu }) => {
  const { user } = useAuth();
  const [base, arg] = currentView.split(':');
  const [q, setQ] = useState('');
  useEffect(() => setQ(base === 'search' && arg ? decodeURIComponent(arg) : ''), [currentView]);
  if (!user) return null;
  return (
    <header className="relative z-30 shrink-0 h-[4.5rem] px-5 sm:px-7 flex items-center justify-between gap-3 bg-white">
      <Logo onClick={() => onNavigate('community')} className="md:hidden" />
      <form role="search" className="hidden md:block flex-1 max-w-[640px]" onSubmit={(e) => (e.preventDefault(), q.trim() && onNavigate(`search:${encodeURIComponent(q.trim())}`))}>
        <label className="h-12 px-4 rounded-xl bg-mist flex items-center gap-2.5 text-slate-500 focus-within:outline-3 focus-within:outline-[#7fa51a]">
          <Search className="w-5 h-5 shrink-0" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" placeholder="Search experts, jobs, topics" className="flex-1 min-w-0 bg-transparent text-[16px] text-ink placeholder:text-slate-500 outline-none" />
        </label>
      </form>
      <div className="flex items-center gap-2 shrink-0">
        <button onClick={() => onNavigate('search')} aria-label="Search" className="md:hidden w-12 h-12 rounded-xl bg-mist inline-flex items-center justify-center"><Search className="w-[22px] h-[22px]" strokeWidth={1.8} /></button>
        <Notifications onNavigate={onNavigate} />
        <Button variant="lime" className="max-md:hidden" onClick={() => onNavigate('community:new')}>New post <Plus className="w-5 h-5" aria-hidden="true" /></Button>
        <button onClick={onMenu} aria-label="Account menu" aria-haspopup="dialog" className="hidden md:inline-flex rounded-full"><Avatar name={user.name} src={user.avatarUrl} size={48} className="!bg-lime" /></button>
      </div>
    </header>
  );
};
