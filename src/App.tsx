/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AiTutorWorkspace } from './components/AiTutorWorkspace';
import { CommunityWorkspace } from './components/CommunityWorkspace';
import { DigitalLibrary } from './components/DigitalLibrary';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GoogleFormsWorkspace } from './components/GoogleFormsWorkspace';
import { ActiveView, Header } from './components/Header';
import { HeroAndShowcase } from './components/HeroAndShowcase';
import { LanguageAcademy } from './components/LanguageAcademy';
import { RegistrationForm } from './components/RegistrationForm';
import { JoinAcademySubmission } from './components/JoinAcademyModal';
import { SupportChatWidget } from './components/SupportChatWidget';
import { UserDashboard } from './components/UserDashboard';
import { VideoCentre } from './components/VideoCentre';
import { VoiceVideoCallCenter } from './components/VoiceVideoCallCenter';
import { ZanzibarAttractions } from './components/ZanzibarAttractions';
import { VIDEO_LESSONS } from './data/academyAndVideos';
import { LIBRARY_BOOKS } from './data/digitalLibrary';
import { ZANZIBAR_ATTRACTIONS } from './data/zanzibarAttractions';
import {
  StudentPrivateDoc,
  StudentProfileDoc,
  ensureAndGetStudentProfile,
  isOwnerAdminUser,
  subscribeAuthUser,
  testConnection,
  updateMyStudentProfile,
} from './services/firebaseDb';
import {
  LearningProgressState,
  LocalLearnerProfile,
  computeDashboardSummary,
  createDefaultProgressState,
  loadLocalLearnerProfile,
  loadProgressState,
  saveLocalLearnerProfile,
  saveProgressState,
  toggleIdInList,
} from './utils/learningProgress';
import { parseVerificationFromSearch } from './utils/studentIdentity';

function getInitialView(): ActiveView {
  try {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'forms' || v === 'dashboard' || v === 'ai' || v === 'community' || v === 'calls' || v === 'admin') {
      return v;
    }
  } catch {
    // ignore URL search parsing errors
  }
  return 'portal';
}

function getInitialLinkedUri(): string | null {
  try {
    const raw = window.localStorage.getItem('asaa_linked_google_form_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { responderUri?: string | null };
    return parsed?.responderUri ?? null;
  } catch {
    return null;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => getInitialView());
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [linkedResponderUri, setLinkedResponderUri] = useState<string | null>(() =>
    getInitialLinkedUri()
  );

  // Firebase Auth & Profile state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfileDoc | null>(null);
  const [privateInfo, setPrivateInfo] = useState<StudentPrivateDoc | null>(null);
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [supportChatOpen, setSupportChatOpen] = useState(false);
  const [pendingCallTarget, setPendingCallTarget] = useState<{
    peer: StudentProfileDoc;
    mode: 'voice' | 'video';
  } | null>(null);

  // Persistent Learning Progress & Guest/Local Learner Profile
  const [progressState, setProgressState] = useState<LearningProgressState>(() =>
    loadProgressState()
  );
  const [localProfile, setLocalProfile] = useState<LocalLearnerProfile>(() =>
    loadLocalLearnerProfile()
  );

  const catalogTotals = useMemo(
    () => ({
      totalVideos: VIDEO_LESSONS.length,
      swahiliVideoIds: VIDEO_LESSONS.filter(
        (v) => v.language === 'Swahili' || v.language === 'Bilingual'
      ).map((v) => v.id),
      englishVideoIds: VIDEO_LESSONS.filter(
        (v) => v.language === 'English' || v.language === 'Bilingual'
      ).map((v) => v.id),
      totalBooks: LIBRARY_BOOKS.length,
      swahiliBookIds: LIBRARY_BOOKS.filter(
        (b) => b.language === 'Swahili' || b.language === 'Bilingual'
      ).map((b) => b.id),
      englishBookIds: LIBRARY_BOOKS.filter(
        (b) => b.language === 'English' || b.language === 'Bilingual'
      ).map((b) => b.id),
      totalAttractions: ZANZIBAR_ATTRACTIONS.length,
    }),
    []
  );

  const dashboardSummary = useMemo(
    () => computeDashboardSummary(progressState, catalogTotals),
    [progressState, catalogTotals]
  );

  useEffect(() => {
    saveProgressState(progressState);
  }, [progressState]);

  useEffect(() => {
    testConnection();
    const unsubscribe = subscribeAuthUser(({ authReady: ready, user: nextUser }) => {
      setAuthReady(ready);
      setUser(nextUser);
    });
    return () => unsubscribe();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setPrivateInfo(null);
      return;
    }
    try {
      const data = await ensureAndGetStudentProfile(user);
      setProfile(data.profile);
      setPrivateInfo(data.privateInfo);
      if (data.profile.quizScore > 0) {
        setProgressState((prev) => ({
          ...prev,
          bestQuizPercentage: Math.max(prev.bestQuizPercentage, data.profile.quizScore),
          certificateEarned: prev.certificateEarned || data.profile.certificateEarned,
        }));
      }
    } catch {
      // structured error already logged in handleFirestoreError
    }
  }, [user]);

  useEffect(() => {
    if (authReady) {
      refreshProfile();
    }
  }, [authReady, refreshProfile]);

  const syncProgressToCloud = useCallback(
    async (nextState: LearningProgressState) => {
      if (!user) return;
      const summary = computeDashboardSummary(nextState, catalogTotals);
      try {
        await updateMyStudentProfile(user.uid, {
          swahiliProgress: summary.swahiliPercentage,
          englishProgress: summary.englishPercentage,
          completedLessonsCount: summary.totalCompletedItems,
          quizScore: summary.quizPercentage,
          certificateEarned: summary.certificateEarned,
        });
      } catch {
        // non-blocking progress sync
      }
    },
    [user, catalogTotals]
  );

  const handleToggleVideoWatched = (videoId: string) => {
    setProgressState((prev) => {
      const next: LearningProgressState = {
        ...prev,
        watchedVideoIds: toggleIdInList(prev.watchedVideoIds, videoId),
        updatedAtIso: new Date().toISOString(),
      };
      void syncProgressToCloud(next);
      return next;
    });
  };

  const handleToggleBookRead = (bookId: string) => {
    setProgressState((prev) => {
      const next: LearningProgressState = {
        ...prev,
        readBookIds: toggleIdInList(prev.readBookIds, bookId),
        updatedAtIso: new Date().toISOString(),
      };
      void syncProgressToCloud(next);
      return next;
    });
  };

  const handleToggleTrackCompleted = (trackId: string) => {
    setProgressState((prev) => {
      const next: LearningProgressState = {
        ...prev,
        completedTrackIds: toggleIdInList(prev.completedTrackIds, trackId),
        updatedAtIso: new Date().toISOString(),
      };
      void syncProgressToCloud(next);
      return next;
    });
  };

  const handleMarkAttractionStudied = (attractionId: string) => {
    setProgressState((prev) => {
      if (prev.studiedAttractionIds.includes(attractionId)) return prev;
      const next: LearningProgressState = {
        ...prev,
        studiedAttractionIds: [...prev.studiedAttractionIds, attractionId],
        updatedAtIso: new Date().toISOString(),
      };
      void syncProgressToCloud(next);
      return next;
    });
  };

  const handleSaveLocalProfile = (next: LocalLearnerProfile) => {
    setLocalProfile(next);
    saveLocalLearnerProfile(next);
  };

  const handleCompleteJoin = async (payload: JoinAcademySubmission) => {
    const nextLocal: LocalLearnerProfile = {
      ...localProfile,
      displayName: payload.displayName,
      country: payload.countryName,
      photoDataUrl: payload.photoDataUrl,
      learningTrack: payload.learningTrack,
      level: payload.level,
      phoneCountryIso: payload.countryIso,
      phoneCountryCode: payload.phoneCountryCode,
      phoneNumber: payload.phoneNumber,
      joiningCode: payload.joiningCode,
      joinedAtIso: payload.joinedAtIso,
    };
    handleSaveLocalProfile(nextLocal);

    if (user) {
      await updateMyStudentProfile(
        user.uid,
        {
          displayName: payload.displayName,
          country: payload.countryName,
          photoDataUrl: payload.photoDataUrl,
          learningTrack: payload.learningTrack,
          level: payload.level,
          joiningCode: payload.joiningCode,
          swahiliProgress: dashboardSummary.swahiliPercentage,
          englishProgress: dashboardSummary.englishPercentage,
          completedLessonsCount: dashboardSummary.totalCompletedItems,
          quizScore: dashboardSummary.quizPercentage,
          certificateEarned: dashboardSummary.certificateEarned,
        },
        undefined,
        {
          phoneCountryCode: payload.phoneCountryCode,
          phoneNumber: payload.phoneNumber,
        }
      );
      await refreshProfile();
    }
  };

  const handleResetProgress = () => {
    const fresh = createDefaultProgressState();
    setProgressState(fresh);
    void syncProgressToCloud(fresh);
  };

  const scrollToElement = (sectionId: string) => {
    setActiveView('portal');
    requestAnimationFrame(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const switchView = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPackage = (packageChoiceValue: string) => {
    setSelectedPackage(packageChoiceValue);
    scrollToElement('registration');
  };

  const handleQuizCompleted = async (percentage: number, passed: boolean) => {
    const next: LearningProgressState = {
      ...progressState,
      bestQuizPercentage: Math.max(progressState.bestQuizPercentage, percentage),
      certificateEarned: progressState.certificateEarned || passed,
      updatedAtIso: new Date().toISOString(),
    };
    setProgressState(next);
    if (user) {
      await syncProgressToCloud(next);
      await refreshProfile();
    }
  };

  const isAdmin = isOwnerAdminUser(user);
  const [verifiedCard, setVerifiedCard] = useState(() =>
    typeof window !== 'undefined' ? parseVerificationFromSearch(window.location.search) : null
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4FAFB] text-[#0F242B]">
        {activeView !== 'admin' && (
          <Header
            activeView={activeView}
            isAdmin={isAdmin}
            overallProgressPct={dashboardSummary.overallPercentage}
            onNavigateSection={scrollToElement}
            onSwitchView={switchView}
            onStartRegistration={() => scrollToElement('registration')}
          />
        )}

        {activeView !== 'admin' && verifiedCard && (
          <div
            role="status"
            className="bg-[#0A4A63] text-white border-b-2 border-[#5EEAD4] px-4 py-3"
          >
            <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <p>
                <strong className="text-[#5EEAD4]">Verified Learner ID ({verifiedCard.joiningCode}):</strong>{' '}
                {verifiedCard.name} · {verifiedCard.country} · {verifiedCard.track} ({verifiedCard.level}) ·{' '}
                {verifiedCard.progress}% · Status: <strong>{verifiedCard.status}</strong> ({verifiedCard.year})
              </p>
              <button
                type="button"
                onClick={() => setVerifiedCard(null)}
                className="text-xs font-semibold text-[#CCFBF1] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          {activeView === 'portal' && (
            <>
              <HeroAndShowcase
                selectedPackage={selectedPackage}
                onSelectPackage={handleSelectPackage}
                onStartRegistration={() => scrollToElement('registration')}
                onExploreAttractions={() => scrollToElement('zanzibar-attractions')}
              />

              <ZanzibarAttractions
                studiedAttractionIds={progressState.studiedAttractionIds}
                onMarkAttractionStudied={handleMarkAttractionStudied}
                onBookZanzibarClass={() => {
                  setSelectedPackage('5-Hour Package');
                  scrollToElement('registration');
                }}
              />

              <LanguageAcademy
                onStartRegistration={() => scrollToElement('registration')}
                onOpenCommunity={() => switchView('community')}
                onOpenCalls={() => switchView('calls')}
                onOpenDashboard={() => switchView('dashboard')}
                completedTrackIds={progressState.completedTrackIds}
                onToggleTrackCompleted={handleToggleTrackCompleted}
                onQuizCompleted={handleQuizCompleted}
              />

              <DigitalLibrary
                refreshVersion={catalogVersion}
                readBookIds={progressState.readBookIds}
                onToggleBookRead={handleToggleBookRead}
              />

              <VideoCentre
                refreshVersion={catalogVersion}
                watchedVideoIds={progressState.watchedVideoIds}
                onToggleVideoWatched={handleToggleVideoWatched}
              />

              <RegistrationForm
                preselectedPackage={selectedPackage}
                linkedFormResponderUri={linkedResponderUri}
                onPackageSynced={setSelectedPackage}
                onOpenDashboard={() => switchView('dashboard')}
              />
            </>
          )}

          {activeView === 'dashboard' && (
            <UserDashboard
              authReady={authReady}
              user={user}
              profile={profile}
              privateInfo={privateInfo}
              localProfile={localProfile}
              onSaveLocalProfile={handleSaveLocalProfile}
              onProfileSynced={refreshProfile}
              progressState={progressState}
              summary={dashboardSummary}
              onToggleVideoWatched={handleToggleVideoWatched}
              onNavigateSection={scrollToElement}
              onOpenCommunity={() => switchView('community')}
              onOpenCalls={() => switchView('calls')}
              onResetProgress={handleResetProgress}
              onCompleteJoin={handleCompleteJoin}
            />
          )}

          {activeView === 'ai' && (
            <AiTutorWorkspace
              onOpenAskAsaa={() => setSupportChatOpen(true)}
              onOpenRegistration={() => scrollToElement('registration')}
            />
          )}

          {activeView === 'community' && (
            <CommunityWorkspace
              authReady={authReady}
              user={user}
              profile={profile}
              privateInfo={privateInfo}
              onProfileUpdated={refreshProfile}
              onStartCallWithPeer={(peer, mode) => {
                setPendingCallTarget({ peer, mode });
                switchView('calls');
              }}
            />
          )}

          {activeView === 'calls' && (
            <VoiceVideoCallCenter
              authReady={authReady}
              user={user}
              profile={profile}
              pendingTarget={pendingCallTarget}
              onClearPendingTarget={() => setPendingCallTarget(null)}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              user={user}
              onContentChanged={() => setCatalogVersion((v) => v + 1)}
              onBackToPortal={() => switchView('portal')}
              onOpenCommunity={() => switchView('community')}
              onOpenCalls={() => switchView('calls')}
            />
          )}

          {activeView === 'forms' && (
            <GoogleFormsWorkspace
              onLinkedFormChange={setLinkedResponderUri}
              onBackToRegistration={() => scrollToElement('registration')}
            />
          )}
        </main>

        {activeView !== 'admin' && (
          <footer className="border-t border-[#D4E8EC] bg-white py-8">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="font-display text-base font-semibold text-[#0F242B]">
                  LEARN SWAHILI WITH ASAA
                </p>
                <p className="mt-0.5 text-xs text-[#4D6973]">
                  Zanzibar &amp; Global Classes · Learn Swahili &amp; English. Speak Confidently.
                  Connect with the World.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#3A545D]">
                <button
                  type="button"
                  onClick={() => switchView('dashboard')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Dashboard &amp; Profile
                </button>
                <button
                  type="button"
                  onClick={() => scrollToElement('zanzibar-attractions')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Zanzibar Attractions
                </button>
                <button
                  type="button"
                  onClick={() => scrollToElement('digital-library')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Digital Library
                </button>
                <button
                  type="button"
                  onClick={() => scrollToElement('video-centre')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Video Centre
                </button>
                <button
                  type="button"
                  onClick={() => switchView('community')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Chat &amp; Profile
                </button>
                <button
                  type="button"
                  onClick={() => switchView('calls')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Voice &amp; Video
                </button>
                <button
                  type="button"
                  onClick={() => switchView('forms')}
                  className="hover:text-[#0369A1] cursor-pointer"
                >
                  Google Forms
                </button>
                <button
                  type="button"
                  onClick={() => switchView('ai')}
                  className="font-semibold text-[#0D9488] hover:underline cursor-pointer"
                >
                  AI Tutor
                </button>
                <button
                  type="button"
                  onClick={() => setSupportChatOpen(true)}
                  className="font-semibold text-[#0369A1] hover:underline cursor-pointer"
                >
                  Ask Asaa (Chat)
                </button>
              </div>
            </div>
          </footer>
        )}

        {activeView !== 'admin' && (
          <SupportChatWidget
            user={user}
            profile={profile}
            guestName={localProfile.displayName}
            open={supportChatOpen}
            onToggleOpen={setSupportChatOpen}
            onOpenFullChat={() => switchView('community')}
            onOpenCalls={() => switchView('calls')}
            onOpenAiTutor={() => switchView('ai')}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
