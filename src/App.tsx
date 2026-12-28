/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CurrencyProvider } from './context/CurrencyContext';
import { RoleProvider, useRole } from './context/RoleContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Footer } from './components/Footer';
import { Sidebar } from './components/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthView, AuthMode } from './components/views/AuthView';
import { OnboardingView } from './components/views/OnboardingView';
import { CommunityView } from './components/views/CommunityView';
import { SettingsView } from './components/views/SettingsView';
import { DashboardView } from './components/views/DashboardView';
import { PaymentResultView } from './components/views/PaymentResultView';
import { VideoConsultationRoom } from './components/VideoConsultationRoom';
import { AdminPortal } from './components/portals/AdminPortal';
import { SpecialistsView } from './components/views/SpecialistsView';
import { JobsView } from './components/views/JobsView';
import { EventsView } from './components/views/EventsView';
import { OpportunitiesView } from './components/views/OpportunitiesView';
import { BookstoreView } from './components/views/BookstoreView';
import { ConsultationsView } from './components/views/consultations/ConsultationsView';
import { EarningsView } from './components/views/EarningsView';
import { CreatorView } from './components/views/CreatorView';
import { MessagesView } from './components/views/MessagesView';
import { SupportView } from './components/views/SupportView';
import { SuppliersView } from './components/views/SuppliersView';
import { BusinessView } from './components/views/business/BusinessView';
import { BookingModal } from './components/modals/BookingModal';
import { JobApplyModal } from './components/modals/JobApplyModal';
import { CreatorQuizModal } from './components/modals/CreatorQuizModal';
import { ProgressReportModal } from './components/modals/ProgressReportModal';
import { PostJobModal } from './components/modals/PostJobModal';
import { SubmitOpportunityModal } from './components/modals/SubmitOpportunityModal';
import { CreateAdModal } from './components/modals/CreateAdModal';
import { Specialist, JobListing, ProgressReport } from './types';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { LogoLoader } from './components/LogoLoader';

const MainContent: React.FC = () => {
  const { activeMeeting } = useRole();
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
    if (view && ['business', 'business:invites', 'support', 'earnings', 'consultations'].includes(view)) {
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
    if (!loading && user && !user.onboarded && base !== 'auth' && base !== 'onboarding') setCurrentView('onboarding');
  }, [user?.id, user?.onboarded, loading, base]);

  // Modal States
  const [selectedSpecialistForBooking, setSelectedSpecialistForBooking] = useState<Specialist | null>(null);
  const [selectedJobForApply, setSelectedJobForApply] = useState<JobListing | null>(null);
  const [isCreatorQuizOpen, setIsCreatorQuizOpen] = useState(false);
  const [activeProgressReport, setActiveProgressReport] = useState<ProgressReport | null>(null);
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [isSubmitOppOpen, setIsSubmitOppOpen] = useState(false);
  const [isCreateAdOpen, setIsCreateAdOpen] = useState(false);

  const withSidebar = Boolean(user) && !['landing', 'auth', 'onboarding'].includes(base);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0 });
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
    <div className="relative h-dvh overflow-hidden bg-canvas text-ink flex flex-col font-sans">
      {/* Top Navbar adhering strictly to Top Bar Contract */}
      <Navbar currentView={currentView} onNavigate={handleNavigate} />

      {/* Signed-in pages get the account sidebar; the landing, sign-in and onboarding pages stay full width. */}
      <div className="flex-1 min-h-0 flex">
      {withSidebar && <Sidebar currentView={currentView} onNavigate={handleNavigate} />}
      <div className="flex-1 min-w-0 min-h-0 overflow-y-auto">
      <main className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            // Log in and Create account share one form, so switching between them keeps the typed email.
            key={base === 'auth' ? 'auth' : `${base}-${arg ?? ''}-${user?.role ?? 'visitor'}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {base === 'auth' && (
              <AuthView
                mode={(arg as AuthMode) || 'login'}
                token={authToken}
                initialRole={arg2 as any}
                onNavigate={handleNavigate}
                onAuthenticated={(first) => handleNavigate(first ? 'onboarding' : 'community')}
              />
            )}

            {base === 'onboarding' && <OnboardingView onDone={() => handleNavigate('community')} />}

            {base === 'community' && <CommunityView onNavigate={handleNavigate} />}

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
                  <h1 className="font-display text-[36px] font-normal tracking-[-0.03em]">Log in to use your account</h1>
                  <p className="mt-3 text-[14px] text-slate-500">Sample dashboards are turned off. Create an account or sign in to test the live tools.</p>
                  <div className="mt-6 flex justify-center gap-3">
                    <button onClick={() => handleNavigate('auth:login')} className="h-11 px-5 rounded-full border border-stone-300 text-[13px] font-medium">Log in</button>
                    <button onClick={() => handleNavigate('auth:signup')} className="h-11 px-5 rounded-full bg-lime text-[13px] font-medium">Join</button>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      {base !== 'auth' && base !== 'messages' && <Footer onNavigate={handleNavigate} />}
      </div>
      </div>

      {/* Active Encrypted In-Browser Video Consultation Room */}
      {activeMeeting && <VideoConsultationRoom />}

      {/* Booking Modal */}
      {selectedSpecialistForBooking && (
        <BookingModal
          specialist={selectedSpecialistForBooking}
          onClose={() => setSelectedSpecialistForBooking(null)}
          onSuccess={() => setCurrentView('portal')}
        />
      )}

      {/* Job Application Modal */}
      {selectedJobForApply && (
        <JobApplyModal
          job={selectedJobForApply}
          onClose={() => setSelectedJobForApply(null)}
        />
      )}

      {/* Creator Screening Quiz Modal */}
      {isCreatorQuizOpen && (
        <CreatorQuizModal onClose={() => setIsCreatorQuizOpen(false)} />
      )}

      {/* Milestone Progress Report Modal */}
      {activeProgressReport && (
        <ProgressReportModal
          report={activeProgressReport}
          onClose={() => setActiveProgressReport(null)}
        />
      )}

      {/* Post Job Modal */}
      {isPostJobOpen && (
        <PostJobModal onClose={() => setIsPostJobOpen(false)} />
      )}

      {/* Submit Farm Opportunity Proposal Modal */}
      {isSubmitOppOpen && (
        <SubmitOpportunityModal onClose={() => setIsSubmitOppOpen(false)} />
      )}

      {/* Create Sponsored Ad Modal */}
      {isCreateAdOpen && (
        <CreateAdModal onClose={() => setIsCreateAdOpen(false)} />
      )}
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
        <RoleProvider>
          <MainContent />
        </RoleProvider>
      </AuthProvider>
    </CurrencyProvider>
    </MotionConfig>
  );
}
