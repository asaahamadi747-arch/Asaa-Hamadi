/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CommunityWorkspace } from './components/CommunityWorkspace';
import { DigitalLibrary } from './components/DigitalLibrary';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GoogleFormsWorkspace } from './components/GoogleFormsWorkspace';
import { ActiveView, Header } from './components/Header';
import { HeroAndShowcase } from './components/HeroAndShowcase';
import { LanguageAcademy } from './components/LanguageAcademy';
import { RegistrationForm } from './components/RegistrationForm';
import { VideoCentre } from './components/VideoCentre';
import { VoiceVideoCallCenter } from './components/VoiceVideoCallCenter';
import { ZanzibarAttractions } from './components/ZanzibarAttractions';
import {
  StudentPrivateDoc,
  StudentProfileDoc,
  ensureAndGetStudentProfile,
  isOwnerAdminUser,
  subscribeAuthUser,
  testConnection,
  updateMyStudentProfile,
} from './services/firebaseDb';

function getInitialView(): ActiveView {
  try {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'forms' || v === 'community' || v === 'calls' || v === 'admin') {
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
  const [pendingCallTarget, setPendingCallTarget] = useState<{
    peer: StudentProfileDoc;
    mode: 'voice' | 'video';
  } | null>(null);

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
    } catch {
      // structured error already logged in handleFirestoreError
    }
  }, [user]);

  useEffect(() => {
    if (authReady) {
      refreshProfile();
    }
  }, [authReady, refreshProfile]);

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
    if (!user || !profile) return;
    try {
      await updateMyStudentProfile(user.uid, {
        quizScore: Math.max(profile.quizScore, percentage),
        certificateEarned: profile.certificateEarned || passed,
        swahiliProgress: Math.min(100, Math.max(profile.swahiliProgress, percentage)),
      });
      await refreshProfile();
    } catch {
      // non-blocking progress sync
    }
  };

  const isAdmin = isOwnerAdminUser(user);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4FAFB] text-[#0F242B]">
        <Header
          activeView={activeView}
          isAdmin={isAdmin}
          onNavigateSection={scrollToElement}
          onSwitchView={switchView}
          onStartRegistration={() => scrollToElement('registration')}
        />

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
                onBookZanzibarClass={() => {
                  setSelectedPackage('5-Hour Package');
                  scrollToElement('registration');
                }}
              />

              <LanguageAcademy
                onStartRegistration={() => scrollToElement('registration')}
                onOpenCommunity={() => switchView('community')}
                onOpenCalls={() => switchView('calls')}
                onQuizCompleted={handleQuizCompleted}
              />

              <DigitalLibrary refreshVersion={catalogVersion} />

              <VideoCentre refreshVersion={catalogVersion} />

              <RegistrationForm
                preselectedPackage={selectedPackage}
                linkedFormResponderUri={linkedResponderUri}
                onPackageSynced={setSelectedPackage}
              />
            </>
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
            />
          )}

          {activeView === 'forms' && (
            <GoogleFormsWorkspace
              onLinkedFormChange={setLinkedResponderUri}
              onBackToRegistration={() => scrollToElement('registration')}
            />
          )}
        </main>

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
                Community &amp; Chat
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
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
