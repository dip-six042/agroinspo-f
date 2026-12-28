/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { CurrencyProvider } from './context/CurrencyContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MemberBar, VisitorBar } from './components/Navbar';
import { BottomTabs, MemberMenu, Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { LogoLoader } from './components/LogoLoader';
import { LandingPage } from './components/LandingPage';
import { AuthView, AuthMode } from './components/views/AuthView';
import { CommunityView } from './components/views/CommunityView';

/** Loads a page only when it is opened. After an update, an open tab may ask for a file that is gone; one refresh fixes that. */
function page<P extends object>(load: () => Promise<React.ComponentType<P>>) {
  return lazy(async () => {
    try {
      const component = await load();
      sessionStorage.removeItem('agro-refreshed');
      return { default: component };
    } catch (err) {
      if (sessionStorage.getItem('agro-refreshed')) throw err;
      sessionStorage.setItem('agro-refreshed', '1');
      window.location.reload();
      return new Promise<never>(() => {});
    }
  });
}
const OnboardingView = page(() => import('./components/views/OnboardingView').then((m) => m.OnboardingView));
const SettingsView = page(() => import('./components/views/SettingsView').then((m) => m.SettingsView));
const DashboardView = page(() => import('./components/views/DashboardView').then((m) => m.DashboardView));
const PaymentResultView = page(() => import('./components/views/PaymentResultView').then((m) => m.PaymentResultView));
const AdminPortal = page(() => import('./components/portals/AdminPortal').then((m) => m.AdminPortal));
const SpecialistsView = page(() => import('./components/views/SpecialistsView').then((m) => m.SpecialistsView));
const JobsView = page(() => import('./components/views/JobsView').then((m) => m.JobsView));
const EventsView = page(() => import('./components/views/EventsView').then((m) => m.EventsView));
const OpportunitiesView = page(() => import('./components/views/OpportunitiesView').then((m) => m.OpportunitiesView));
const BookstoreView = page(() => import('./components/views/BookstoreView').then((m) => m.BookstoreView));
const ConsultationsView = page(() => import('./components/views/consultations/ConsultationsView').then((m) => m.ConsultationsView));
const EarningsView = page(() => import('./components/views/EarningsView').then((m) => m.EarningsView));
const CreatorView = page(() => import('./components/views/CreatorView').then((m) => m.CreatorView));
const MessagesView = page(() => import('./components/views/MessagesView').then((m) => m.MessagesView));
const SupportView = page(() => import('./components/views/SupportView').then((m) => m.SupportView));
const SuppliersView = page(() => import('./components/views/SuppliersView').then((m) => m.SuppliersView));
const BusinessView = page(() => import('./components/views/business/BusinessView').then((m) => m.BusinessView));
const InfoView = page(() => import('./components/views/InfoView').then((m) => m.InfoView));
const SearchView = page(() => import('./components/views/SearchView').then((m) => m.SearchView));

const MainContent: React.FC = () => {
  const { user, loading } = useAuth();

  // Views are strings like 'community', 'auth:signup:farmer' or 'settings:moderation'.
  const [currentView, setCurrentView] = useState<string>('landing');
  const [authToken, setAuthToken] = useState<string | undefined>();
  const [base, arg, arg2] = currentView.split(':');

  // Links from verification and password-reset emails arrive as ?verify=… or ?reset=…
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const verify = q.get('verify');
    const reset = q.get('reset');
    const payment = q.get('payment');
    const view = q.get('view');
    // Links in emails can open a specific page (only known, safe destinations).
    if (view && (['business', 'business:invites', 'support', 'earnings', 'consultations'].includes(view) || /^info:[a-z]+$/.test(view))) {
      setCurrentView(view);
      window.history.replaceState(null, '', window.location.pathname);
    } else if (payment) {
      setCurrentView(`payment:${payment}`);
      window.history.replaceState(null, '', window.location.pathname);
    } else if (verify || reset) {
      setAuthToken(verify || reset || undefined);
      setCurrentView(verify ? 'auth:verify' : 'auth:reset');
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  // Members who haven't finished onboarding are taken there first.
  useEffect(() => {
    if (!loading && user && !user.onboarded && !['auth', 'onboarding', 'info'].includes(base)) setCurrentView('onboarding');
  }, [user?.id, user?.onboarded, loading, base]);

  const [menuOpen, setMenuOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const memberShell = Boolean(user) && !['landing', 'auth', 'onboarding'].includes(base);

  const handleNavigate = (view: string) => {
    setMenuOpen(false);
    setCurrentView(view);
    scroller.current?.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (!loading) document.getElementById('boot')?.remove();
  }, [loading]);

  return (
    <>
    <AnimatePresence>
      {loading && <LogoLoader key="loader" />}
    </AnimatePresence>
    {!loading && (
    <div className={`relative h-dvh overflow-hidden bg-canvas text-ink flex font-sans ${memberShell ? 'has-tabs' : ''}`}>
      {memberShell && <Sidebar currentView={currentView} onNavigate={handleNavigate} onMenu={() => setMenuOpen(true)} />}
      <div className="flex-1 min-w-0 flex flex-col">
      {memberShell ? <MemberBar currentView={currentView} onNavigate={handleNavigate} onMenu={() => setMenuOpen(true)} />
        : base !== 'auth' && <VisitorBar currentView={currentView} onNavigate={handleNavigate} />}
      <div ref={scroller} className="flex-1 min-h-0 overflow-y-auto">
      {React.createElement(base === 'auth' ? 'div' : 'main', { className: 'min-w-0' },
        <AnimatePresence mode="wait">
          <motion.div
            // Log in and Create account share one form, so switching between them keeps the typed email.
            key={base === 'auth' ? 'auth' : `${base}-${arg ?? ''}-${user?.role ?? 'visitor'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Suspense fallback={<p role="status" className="py-24 text-center text-[16px] text-slate-500">Loading…</p>}>
            {base === 'auth' && (
              <AuthView
                mode={(arg as AuthMode) || 'login'}
                token={authToken}
                initialRole={arg2 as any}
                onNavigate={handleNavigate}
                onAuthenticated={(first) => handleNavigate(first ? 'onboarding' : 'community')}
              />
            )}

            {base === 'info' && <InfoView page={arg} onNavigate={handleNavigate} />}

            {base === 'search' && <SearchView query={arg ? decodeURIComponent(arg) : ''} onNavigate={handleNavigate} />}

            {base === 'onboarding' && <OnboardingView onDone={() => handleNavigate('community')} />}

            {base === 'community' && <CommunityView onNavigate={handleNavigate} compose={arg === 'new'} initialQuery={arg === 'find' && arg2 ? decodeURIComponent(arg2) : ''} />}

            {base === 'settings' && <SettingsView initialTab={arg} onNavigate={handleNavigate} />}

            {base === 'payment' && arg && <PaymentResultView reference={arg} onNavigate={handleNavigate} />}

            {currentView === 'landing' && <LandingPage onNavigate={handleNavigate} />}

            {base === 'specialists' && <SpecialistsView id={arg} onNavigate={handleNavigate} />}

            {base === 'consultations' && <ConsultationsView sub={arg} id={arg2} onNavigate={handleNavigate} />}

            {base === 'earnings' && <EarningsView onNavigate={handleNavigate} />}

            {base === 'creator' && <CreatorView onNavigate={handleNavigate} />}

            {base === 'messages' && <MessagesView id={arg} onNavigate={handleNavigate} />}

            {base === 'support' && <SupportView id={arg} onNavigate={handleNavigate} />}

            {base === 'suppliers' && <SuppliersView key={arg ?? ''} id={arg} onNavigate={handleNavigate} />}

            {base === 'business' && <BusinessView sub={arg} businessId={arg2} onNavigate={handleNavigate} />}

            {base === 'jobs' && <JobsView sub={arg} id={arg2} onNavigate={handleNavigate} />}

            {base === 'events' && <EventsView key={`${arg ?? ''}-${arg2 ?? ''}`} sub={arg} id={arg2} onNavigate={handleNavigate} />}

            {currentView === 'opportunities' && <OpportunitiesView />}

            {base === 'books' && <BookstoreView sub={arg} onNavigate={handleNavigate} />}

            {base === 'portal' && (
              user?.role === 'admin' ? <AdminPortal key={arg ?? ''} tab={arg} />
              : user ? <DashboardView onNavigate={handleNavigate} />
              : (
                <div className="max-w-xl mx-auto px-4 py-20 text-center">
                  <h1 className="font-display text-[36px] tracking-[-0.03em]">Log in to use your account</h1>
                  <p className="mt-3 text-[15.5px] text-slate-500">Your bookings, jobs and messages are waiting there.</p>
                  <div className="mt-6 flex justify-center gap-3">
                    <button onClick={() => handleNavigate('auth:login')} className="h-11 px-5 rounded-xl border border-stone-300 text-[14.5px] font-medium">Log in</button>
                    <button onClick={() => handleNavigate('auth:signup')} className="h-11 px-5 rounded-xl bg-lime text-[14.5px] font-medium">Join</button>
                  </div>
                </div>
              )
            )}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      )}
      {!['auth', 'messages', 'onboarding'].includes(base) && <Footer onNavigate={handleNavigate} />}
      </div>
      {memberShell && <BottomTabs currentView={currentView} onNavigate={handleNavigate} onMenu={() => setMenuOpen(true)} />}
      </div>
      <MemberMenu open={menuOpen} onClose={() => setMenuOpen(false)} currentView={currentView} onNavigate={handleNavigate} />
    </div>
    )}
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <CurrencyProvider>
      <AuthProvider>
        <MainContent />
      </AuthProvider>
    </CurrencyProvider>
    </MotionConfig>
  );
}
