import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award, CircleUserRound, House, Menu, X, BarChart3, BookOpen, Briefcase, CalendarDays, ClipboardCheck, FileSearch, Flag, Handshake, UserSearch, Inbox,
  LayoutGrid, LifeBuoy, LogOut, Mail, Megaphone, Radio, ScrollText, Settings, ShieldCheck, Sprout, Store,
  Users, Video, Wallet, type LucideIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Me } from '../lib/api';
import { Avatar } from './ui';
import { useCurrency } from '../context/CurrencyContext';
import { BrandMark } from './Navbar';

type Item = { icon: LucideIcon; label: string; view: string; badge?: number };
type Group = { title: string; items: Item[] };

const ROLE_LABEL: Record<string, string> = {
  farmer: 'Farmer', enthusiast: 'Enthusiast', specialist: 'Specialist', business: 'Business', admin: 'Admin'
};

/** What each kind of member needs, grouped. Shared by the desktop sidebar and the mobile menu. */
export function sidebarGroups(user: Me): Group[] {
  const role = user.role;
  const inTeam = role === 'business' || Boolean(user.team?.memberOf);
  const groups: Group[] = [
    {
      title: '',
      items: [
        { icon: House, label: 'Home', view: 'community' },
        { icon: LayoutGrid, label: role === 'admin' ? 'Admin console' : 'My dashboard', view: 'portal' },
        { icon: Mail, label: 'Messages', view: 'messages' }
      ]
    }
  ];

  if (role === 'admin') {
    groups.push(
      {
        title: 'Moderation',
        items: [
          { icon: Users, label: 'Members', view: 'portal:users' },
          { icon: Flag, label: 'Reports & appeals', view: 'portal:reports' },
          { icon: LifeBuoy, label: 'Support & disputes', view: 'portal:support' },
          { icon: Briefcase, label: 'Job listings', view: 'portal:jobs' }
        ]
      },
      {
        title: 'Checks',
        items: [
          { icon: ShieldCheck, label: 'Specialist checks', view: 'portal:specialists' },
          { icon: ClipboardCheck, label: 'Business checks', view: 'portal:businesses' },
          { icon: Award, label: 'Creator screening', view: 'portal:creators' },
          { icon: BookOpen, label: 'Books', view: 'portal:books' },
          { icon: Megaphone, label: 'Adverts & sponsorship', view: 'portal:ads' }
        ]
      },
      {
        title: 'Money',
        items: [
          { icon: Wallet, label: 'Finance & payouts', view: 'portal:finance' },
          { icon: BarChart3, label: 'Payments', view: 'portal:payments' },
          { icon: Sprout, label: 'Investment portal', view: 'portal:opportunities' },
          { icon: ScrollText, label: 'Audit log', view: 'portal:audit' }
        ]
      }
    );
  } else {
    const work: Item[] = [];
    if (role === 'specialist') {
      work.push(
        { icon: Video, label: 'Consultations', view: 'consultations' },
        { icon: Wallet, label: 'Earnings & payouts', view: 'earnings' },
        { icon: Radio, label: 'Webinars I host', view: 'events:hosting' },
        { icon: BookOpen, label: 'My books', view: 'books:mine' },
        { icon: Megaphone, label: 'Adverts & sponsorship', view: 'business:ads' }
      );
    } else if (inTeam) {
      work.push(
        { icon: Store, label: 'Business dashboard', view: 'business' },
        { icon: Inbox, label: 'Leads', view: 'business:leads' },
        { icon: Megaphone, label: 'Adverts', view: 'business:ads' },
        { icon: Briefcase, label: 'My job listings', view: 'jobs:mine' },
        { icon: Radio, label: 'Webinars I host', view: 'events:hosting' },
        { icon: Wallet, label: 'Earnings & payouts', view: 'earnings' }
      );
    } else if (role === 'farmer') {
      work.push(
        { icon: Video, label: 'My consultations', view: 'consultations' },
        { icon: Briefcase, label: 'My job listings', view: 'jobs:mine' },
        { icon: CalendarDays, label: 'My events', view: 'events:mine' },
        { icon: Wallet, label: 'Earnings & payouts', view: 'earnings' }
      );
    } else {
      work.push(
        { icon: Video, label: 'My consultations', view: 'consultations' },
        { icon: FileSearch, label: 'My applications', view: 'jobs:applications' },
        { icon: CalendarDays, label: 'My events', view: 'events:mine' }
      );
    }
    if (role !== 'business' && user.team?.invites) work.push({ icon: Handshake, label: 'Business invitations', view: 'business', badge: user.team.invites });
    work.push({ icon: BookOpen, label: 'My library', view: 'books:library' });
    if (role !== 'business') work.push({ icon: Award, label: 'Creator screening', view: 'creator' });
    groups.push({ title: role === 'business' ? 'My business' : 'My work', items: work });

    groups.push({
      title: 'Explore',
      items: [
        { icon: UserSearch, label: 'Find an expert', view: 'specialists' },
        { icon: CalendarDays, label: 'Events', view: 'events' },
        { icon: Briefcase, label: 'Jobs', view: 'jobs' },
        { icon: Store, label: 'Suppliers', view: 'suppliers' },
        { icon: BookOpen, label: 'Bookstore', view: 'books' },
        { icon: Sprout, label: 'Investment portal', view: 'opportunities' }
      ]
    });
  }

  groups.push({
    title: 'Account',
    items: [
      { icon: LifeBuoy, label: 'Help & support', view: 'support' },
      { icon: Settings, label: 'Settings', view: 'settings' }
    ]
  });
  return groups;
}

/** The link is current when it matches the view exactly, or is the closest parent of it (events:mine → events). */
function activeView(groups: Group[], current: string) {
  const views = groups.flatMap((g) => g.items.map((i) => i.view));
  if (views.includes(current)) return current;
  const parts = current.split(':');
  for (let n = parts.length - 1; n > 0; n--) {
    const v = parts.slice(0, n).join(':');
    if (views.includes(v)) return v;
  }
  return '';
}

export const SidebarNav: React.FC<{ currentView: string; onNavigate: (v: string) => void }> = ({ currentView, onNavigate }) => {
  const { user } = useAuth();
  if (!user) return null;
  const groups = sidebarGroups(user);
  const active = activeView(groups, currentView);
  return (
    <nav aria-label="Account" className="flex flex-col gap-5">
      {groups.map((g) => (
        <div key={g.title || 'main'}>
          {g.title && <p className="px-3.5 mb-1.5 text-[13px] text-white/60">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.map(({ icon: Icon, label, view, badge }) => {
              const on = active === view;
              return (
                <li key={view + label}>
                  <button
                    onClick={() => onNavigate(view)}
                    aria-current={on ? 'page' : undefined}
                    className={`w-full min-h-11 px-3.5 flex items-center gap-3.5 rounded-xl text-[15px] text-left transition-colors ${on ? 'bg-lime text-ink font-semibold' : 'text-white/90 font-medium hover:bg-white/10'}`}
                  >
                    <Icon className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                    <span className="flex-1 min-w-0">{label}</span>
                    {badge ? <span className="min-w-6 h-6 px-1.5 rounded-full text-[12.5px] font-semibold inline-flex items-center justify-center bg-lime text-ink">{badge > 99 ? '99+' : badge}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

const Brand: React.FC<{ onClick: () => void; rail?: boolean }> = ({ onClick, rail }) => (
  <button onClick={onClick} aria-label="Agro Inspo front page" className="min-h-11 flex items-center gap-2.5 text-white">
    <BrandMark className="w-[30px] h-[30px] text-lime" />
    {!rail && <span className="font-display text-[19px] tracking-[-0.02em]">Agro Inspo</span>}
  </button>
);

const RAIL: Item[] = [
  { icon: House, label: 'Home', view: 'community' }, { icon: Mail, label: 'Messages', view: 'messages' }, { icon: Video, label: 'Experts', view: 'specialists' },
  { icon: Briefcase, label: 'Jobs', view: 'jobs' }, { icon: CalendarDays, label: 'Events', view: 'events' }, { icon: Store, label: 'Suppliers', view: 'suppliers' },
  { icon: BookOpen, label: 'Bookstore', view: 'books' }
];
const isOn = (current: string, view: string) => current.split(':')[0] === view;

interface MenuProps { currentView: string; onNavigate: (v: string) => void; onMenu: () => void }

/** Green menu on the left: every link on a laptop, the main ones (plus More) on a tablet. */
export const Sidebar: React.FC<MenuProps> = ({ currentView, onNavigate, onMenu }) => {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <aside className="hidden lg:flex w-[248px] shrink-0 bg-ink flex-col">
        <div className="px-5 pt-[14px] pb-3"><Brand onClick={() => onNavigate('landing')} /></div>
        <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-6 [scrollbar-color:#526058_transparent]"><SidebarNav currentView={currentView} onNavigate={onNavigate} /></div>
      </aside>
      <aside className="hidden md:flex lg:hidden w-[104px] shrink-0 bg-ink flex-col items-center overflow-y-auto px-2.5 pt-[14px] pb-4">
        <Brand rail onClick={() => onNavigate('landing')} />
        <nav aria-label="Main" className="mt-3 flex flex-col gap-1">
          {[...RAIL, { icon: Menu, label: 'More', view: '' }].map(({ icon: Icon, label, view }) => {
            const on = Boolean(view) && isOn(currentView, view);
            return (
              <button key={label} onClick={() => (view ? onNavigate(view) : onMenu())} aria-current={on ? 'page' : undefined}
                className={`w-[84px] min-h-[60px] rounded-xl flex flex-col items-center justify-center gap-1 text-[13px] ${on ? 'bg-lime text-ink font-semibold' : 'text-white/90 font-medium hover:bg-white/10'}`}>
                <Icon className="w-[22px] h-[22px]" strokeWidth={1.8} aria-hidden="true" />{label}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

/** Tabs along the bottom of a phone. "Me" opens the full menu. */
export const BottomTabs: React.FC<MenuProps> = ({ currentView, onNavigate, onMenu }) => {
  const tabs: Item[] = [RAIL[0], RAIL[2], RAIL[3], RAIL[4], { icon: CircleUserRound, label: 'Me', view: '' }];
  const main = tabs.some((t) => t.view && isOn(currentView, t.view));
  return (
    <nav aria-label="Main" className="md:hidden shrink-0 border-t border-stone-200 bg-white px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex">
      {tabs.map(({ icon: Icon, label, view }) => {
        const on = view ? isOn(currentView, view) : !main;
        return (
          <button key={label} onClick={() => (view ? onNavigate(view) : onMenu())} aria-current={on && view ? 'page' : undefined} aria-haspopup={view ? undefined : 'dialog'}
            className={`flex-1 min-w-0 min-h-14 flex flex-col items-center justify-center gap-1 text-[13px] ${on ? 'font-semibold text-ink' : 'font-medium text-slate-500'}`}>
            <span className={`w-[52px] h-[30px] rounded-[11px] inline-flex items-center justify-center ${on ? 'bg-lime' : ''}`}><Icon className="w-[21px] h-[21px]" strokeWidth={1.8} aria-hidden="true" /></span>
            {label}
          </button>
        );
      })}
    </nav>
  );
};

export const CurrencySwitch: React.FC = () => {
  const { currency, setCurrency } = useCurrency();
  return (
    <div role="group" aria-label="Show prices in" className="inline-flex p-1 rounded-xl border border-current/25 text-[14px] font-medium">
      {(['NGN', 'USD'] as const).map((c) => (
        <button key={c} onClick={() => setCurrency(c)} aria-pressed={currency === c} className={`min-h-9 px-3.5 rounded-[10px] ${currency === c ? 'bg-lime text-ink' : ''}`}>{c === 'NGN' ? '₦ Naira' : '$ Dollar'}</button>
      ))}
    </div>
  );
};

/** The full account menu: every page this member can open, plus currency and log out. */
export const MemberMenu: React.FC<{ open: boolean; onClose: () => void; currentView: string; onNavigate: (v: string) => void }> = ({ open, onClose, currentView, onNavigate }) => {
  const auth = useAuth();
  const user = auth.user;
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, [open]);
  const go = (v: string) => {
    onClose();
    onNavigate(v);
  };
  return (
    <AnimatePresence>
      {open && user && (
        <motion.div className="fixed inset-0 z-50 bg-black/45 flex justify-end" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <motion.div role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}
            initial={{ x: 40 }} animate={{ x: 0 }} exit={{ x: 40 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[360px] h-full overflow-y-auto bg-ink text-white px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-3 pb-4">
              <button onClick={() => go('settings')} className="flex-1 min-w-0 flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/10">
                <Avatar name={user.name} src={user.avatarUrl} size={44} className="!bg-lime" />
                <span className="min-w-0">
                  <span className="block text-[16px] font-semibold truncate">{user.name}</span>
                  <span className="block text-[13.5px] text-white/70 truncate">{ROLE_LABEL[user.role] ?? user.role}{user.country ? ` · ${user.country}` : ''}</span>
                </span>
              </button>
              <button ref={closeRef} onClick={onClose} aria-label="Close menu" className="w-12 h-12 shrink-0 rounded-xl inline-flex items-center justify-center hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <SidebarNav currentView={currentView} onNavigate={go} />
            <div className="mt-5 pt-5 border-t border-white/15 flex flex-col items-start gap-3">
              <CurrencySwitch />
              <button onClick={async () => { onClose(); await auth.logout().catch(() => {}); onNavigate('landing'); }} className="w-full min-h-11 px-3.5 flex items-center gap-3.5 rounded-xl text-[15px] font-medium hover:bg-white/10">
                <LogOut className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" /> Log out
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
