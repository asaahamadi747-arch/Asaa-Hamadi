import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Edit3,
  Globe,
  IdCard,
  ImagePlus,
  LogIn,
  Phone,
  Play,
  RotateCcw,
  User as UserIcon,
  UserPlus,
  Video,
  ArrowRight,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { VIDEO_LESSONS } from '../data/academyAndVideos';
import {
  LearningTrack,
  StudentLevel,
  StudentPrivateDoc,
  StudentProfileDoc,
  signInStudentWithGoogle,
  updateMyStudentProfile,
} from '../services/firebaseDb';
import {
  DashboardProgressSummary,
  LearningProgressState,
  LocalLearnerProfile,
} from '../utils/learningProgress';
import { compressImageFileToDataUrl } from '../utils/mediaHelpers';
import { maskPhoneNumberForDisplay } from '../utils/studentIdentity';
import { GraduationIdCard } from './GraduationIdCard';
import { JoinAcademyModal, JoinAcademySubmission } from './JoinAcademyModal';

interface UserDashboardProps {
  authReady: boolean;
  user: User | null;
  profile: StudentProfileDoc | null;
  privateInfo: StudentPrivateDoc | null;
  localProfile: LocalLearnerProfile;
  onSaveLocalProfile: (next: LocalLearnerProfile) => void;
  onProfileSynced: () => Promise<void>;
  progressState: LearningProgressState;
  summary: DashboardProgressSummary;
  onToggleVideoWatched: (videoId: string) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenCommunity: () => void;
  onOpenCalls: () => void;
  onResetProgress: () => void;
  onCompleteJoin: (payload: JoinAcademySubmission) => Promise<void>;
}

export function UserDashboard({
  authReady,
  user,
  profile,
  privateInfo,
  localProfile,
  onSaveLocalProfile,
  onProfileSynced,
  progressState,
  summary,
  onToggleVideoWatched,
  onNavigateSection,
  onOpenCommunity,
  onOpenCalls,
  onResetProgress,
  onCompleteJoin,
}: UserDashboardProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [country, setCountry] = useState('');
  const [bio, setBio] = useState('');
  const [learningTrack, setLearningTrack] = useState<LearningTrack>('Both');
  const [level, setLevel] = useState<StudentLevel>('Beginner');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [privateGoalNote, setPrivateGoalNote] = useState('');
  const [discoverable, setDiscoverable] = useState(true);

  const activeName = user && profile ? profile.displayName : localProfile.displayName;
  const activeCountry = user && profile ? profile.country : localProfile.country;
  const activeBio = user && profile ? profile.bio || '' : localProfile.bio;
  const activeTrack = user && profile ? profile.learningTrack : localProfile.learningTrack;
  const activeLevel = user && profile ? profile.level : localProfile.level;
  const activePhoto = user && profile ? profile.photoDataUrl || '' : localProfile.photoDataUrl;
  const activeRole = user && profile ? profile.role : 'student';
  const activeJoiningCode =
    (user && profile?.joiningCode) || localProfile.joiningCode || '';
  const activePhone =
    (user && privateInfo?.phoneNumber) || localProfile.phoneNumber || '';
  const hasCompletedEnrollment = Boolean(activeJoiningCode && activePhoto && activePhone);

  useEffect(() => {
    setDisplayName(activeName);
    setCountry(activeCountry);
    setBio(activeBio);
    setLearningTrack(activeTrack);
    setLevel(activeLevel);
    setPhotoDataUrl(activePhoto);
    setPrivateGoalNote(
      user && privateInfo ? privateInfo.privateGoalNote || '' : localProfile.privateGoalNote
    );
    setDiscoverable(
      user && profile ? profile.discoverable ?? true : localProfile.discoverable
    );
  }, [
    user,
    profile,
    privateInfo,
    localProfile,
    activeName,
    activeCountry,
    activeBio,
    activeTrack,
    activeLevel,
    activePhoto,
  ]);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 360, 140_000);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleQuickAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 360, 140_000);
      setPhotoDataUrl(compressed);
      onSaveLocalProfile({
        ...localProfile,
        photoDataUrl: compressed,
      });
      if (user) {
        await updateMyStudentProfile(user.uid, { photoDataUrl: compressed });
        await onProfileSynced();
      }
      setSavedNotice('Profile photo updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload profile photo.');
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      const cleanedName = displayName.trim().slice(0, 80) || 'Learner';
      const cleanedCountry = country.trim().slice(0, 80) || 'International';
      const cleanedBio = bio.trim().slice(0, 400);

      onSaveLocalProfile({
        ...localProfile,
        displayName: cleanedName,
        country: cleanedCountry,
        bio: cleanedBio,
        photoDataUrl,
        learningTrack,
        level,
        privateGoalNote,
        discoverable,
      });

      if (user) {
        await updateMyStudentProfile(
          user.uid,
          {
            displayName: cleanedName,
            country: cleanedCountry,
            bio: cleanedBio,
            photoDataUrl,
            learningTrack,
            level,
            discoverable,
            swahiliProgress: summary.swahiliPercentage,
            englishProgress: summary.englishPercentage,
            completedLessonsCount: summary.totalCompletedItems,
            quizScore: summary.quizPercentage,
            certificateEarned: summary.certificateEarned,
          },
          privateGoalNote
        );
        await onProfileSynced();
      }

      setEditingProfile(false);
      setSavedNotice('Your profile and learning preferences have been updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleGoogleSync = async () => {
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await signInStudentWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In cancelled.');
    } finally {
      setAuthBusy(false);
    }
  };

  // SVG Ring Geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (summary.overallPercentage / 100) * circumference;

  const quickVideos = VIDEO_LESSONS.slice(0, 3);

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Page Title & Action Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
            Personal Learner Dashboard · Progress &amp; Profile
          </p>
          <h1 className="mt-1.5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-tight text-[#0F242B]">
            Welcome back, {activeName}
          </h1>
          <p className="mt-1 text-sm text-[#3A545D]">
            Track your percentage progress across Swahili &amp; English programs, books, videos, and
            your personal profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setJoinModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg whitespace-nowrap cursor-pointer"
          >
            {hasCompletedEnrollment ? (
              <IdCard className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{hasCompletedEnrollment ? 'Update Photo & ID' : 'Upload Photo & Join'}</span>
          </button>
          {authReady && !user && (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSync}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authBusy ? 'Connecting...' : 'Sign In to Cloud Sync'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigateSection(summary.nextStepTarget)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg whitespace-nowrap cursor-pointer"
          >
            <span>{summary.nextStepLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-sm text-[#991B1B]">
          {errorMsg}
        </div>
      )}
      {savedNotice && (
        <div className="p-3.5 rounded-xl border border-[#5EEAD4] bg-[#F0FDFA] text-sm text-[#0F766E] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Top Row: User Profile Card + Overall Percentage Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* USER PROFILE PANEL */}
        <article className="lg:col-span-5 bg-white border border-[#D4E8EC] rounded-2xl p-6 flex flex-col justify-between gap-5">
          {!editingProfile ? (
            <>
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <label
                      title="Upload profile picture"
                      className="relative group cursor-pointer shrink-0"
                    >
                      {activePhoto ? (
                        <img
                          src={activePhoto}
                          alt={activeName}
                          className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border border-[#B8DCE6]"
                        />
                      ) : (
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#ECFEFF] border border-[#B8DCE6] flex items-center justify-center text-[#0369A1] font-display text-xl sm:text-2xl font-semibold">
                          {(activeName || 'L').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#0369A1] text-white border-2 border-white flex items-center justify-center">
                        <ImagePlus className="w-2.5 h-2.5" aria-hidden="true" />
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQuickAvatarUpload}
                        className="sr-only"
                      />
                    </label>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                        {activeRole === 'teacher' ? 'Teacher Profile' : 'Student Profile'}
                      </p>
                      <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0F242B] leading-tight break-words">
                        {activeName}
                      </h2>
                      <p className="text-xs text-[#4D6973] flex items-center gap-1 mt-0.5 truncate">
                        <Globe className="w-3.5 h-3.5 text-[#0369A1] shrink-0" aria-hidden="true" />
                        <span>{activeCountry}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] bg-[#F4FAFB] border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                </div>

                <p className="mt-4 text-sm text-[#3A545D] leading-relaxed">{activeBio}</p>

                <dl className="mt-5 pt-4 border-t border-[#E6F2F4] grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#4D6973]">Active Program</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F242B]">
                      {activeTrack === 'Both' ? 'Swahili & English' : activeTrack}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4D6973]">Current Level</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F242B]">{activeLevel}</dd>
                  </div>
                  <div>
                    <dt className="text-[#4D6973]">Joining Code</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-[#0369A1]">
                      {activeJoiningCode || 'Not issued yet'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4D6973]">Verified Phone</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-[#0F242B] inline-flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#0D9488]" aria-hidden="true" />
                      <span>{activePhone ? maskPhoneNumberForDisplay(activePhone) : 'Not added'}</span>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 border-t border-[#E6F2F4] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenCommunity}
                  className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                >
                  Open Chat &amp; Peers
                </button>
                <button
                  type="button"
                  onClick={onOpenCalls}
                  className="flex-1 px-3 py-2 text-xs font-semibold text-[#0369A1] bg-[#F4FAFB] border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
                >
                  Voice &amp; Video Calls
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E6F2F4] pb-3">
                <h2 className="font-display text-lg font-semibold text-[#0F242B] flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-[#0369A1]" aria-hidden="true" />
                  <span>Edit Your Profile</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="text-xs font-medium text-[#4D6973] hover:text-[#0F242B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="flex items-center gap-3">
                {photoDataUrl ? (
                  <img
                    src={photoDataUrl}
                    alt={displayName}
                    className="w-12 h-12 rounded-full object-cover border border-[#B8DCE6]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#ECFEFF] border border-[#B8DCE6] flex items-center justify-center text-[#0369A1] font-semibold">
                    {(displayName || 'L').charAt(0).toUpperCase()}
                  </div>
                )}
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Change Photo</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dash-name" className="block text-[11px] font-semibold text-[#3A545D]">
                    Full Name
                  </label>
                  <input
                    id="dash-name"
                    type="text"
                    required
                    maxLength={80}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1 w-full px-3 py-1.5 text-sm border border-[#B8DCE6] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dash-country" className="block text-[11px] font-semibold text-[#3A545D]">
                    Country
                  </label>
                  <input
                    id="dash-country"
                    type="text"
                    required
                    maxLength={80}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1 w-full px-3 py-1.5 text-sm border border-[#B8DCE6] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dash-track" className="block text-[11px] font-semibold text-[#3A545D]">
                    Program
                  </label>
                  <select
                    id="dash-track"
                    value={learningTrack}
                    onChange={(e) => setLearningTrack(e.target.value as LearningTrack)}
                    className="mt-1 w-full px-2.5 py-1.5 text-sm border border-[#B8DCE6] rounded-lg bg-white"
                  >
                    <option value="Swahili">Swahili</option>
                    <option value="English">English</option>
                    <option value="Both">Swahili &amp; English</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="dash-level" className="block text-[11px] font-semibold text-[#3A545D]">
                    Level
                  </label>
                  <select
                    id="dash-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as StudentLevel)}
                    className="mt-1 w-full px-2.5 py-1.5 text-sm border border-[#B8DCE6] rounded-lg bg-white"
                  >
                    <option value="Complete Beginner">Complete Beginner</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="dash-bio" className="block text-[11px] font-semibold text-[#3A545D]">
                  About You
                </label>
                <textarea
                  id="dash-bio"
                  rows={2}
                  maxLength={400}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full px-3 py-1.5 text-sm border border-[#B8DCE6] rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          )}
        </article>

        {/* OVERALL PROGRESS PERCENTAGE RING & KPI STRIP */}
        <article className="lg:col-span-7 bg-[#0A4A63] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg
                width="144"
                height="144"
                viewBox="0 0 144 144"
                aria-label={`Overall learning progress ${summary.overallPercentage} percent`}
              >
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="12"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke="#5EEAD4"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 72 72)"
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-3xl font-semibold tabular-nums">
                  {summary.overallPercentage}%
                </span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-[#CCFBF1]">
                  Overall
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
                Learning Materials Progress
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                {summary.totalCompletedItems} of {summary.totalAvailableItems} materials completed
              </h2>
              <p className="mt-2 text-sm text-[#D7EFF3] leading-relaxed">
                Every video lesson watched, Digital Library book read, bilingual track practiced,
                Zanzibar phrase listened to, and placement quiz score updates your percentages
                automatically.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15">
            <div className="p-3 rounded-xl bg-white/10">
              <p className="text-[11px] text-[#CCFBF1]">Swahili</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
                {summary.swahiliPercentage}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <p className="text-[11px] text-[#CCFBF1]">English</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
                {summary.englishPercentage}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <p className="text-[11px] text-[#CCFBF1]">Videos</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
                {summary.videoPercentage}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <p className="text-[11px] text-[#CCFBF1]">Library</p>
              <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums">
                {summary.libraryPercentage}%
              </p>
            </div>
          </div>
        </article>
      </div>

      {/* Joining Code & Graduation ID Card with QR Code */}
      <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Digital Student Credentials
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#0F242B]">
              Joining Code &amp; Graduation ID Card (QR Code)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setJoinModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer self-start sm:self-auto"
          >
            <IdCard className="w-4 h-4" aria-hidden="true" />
            <span>{hasCompletedEnrollment ? 'Edit Photo / Phone / ID' : 'Complete Enrollment'}</span>
          </button>
        </div>

        {activeJoiningCode ? (
          <GraduationIdCard
            displayName={activeName}
            country={activeCountry}
            photoDataUrl={activePhoto}
            joiningCode={activeJoiningCode}
            learningTrack={activeTrack}
            level={activeLevel}
            overallPercentage={summary.overallPercentage}
            certificateEarned={summary.certificateEarned}
          />
        ) : (
          <div className="rounded-xl bg-[#F4FAFB] border border-dashed border-[#0891B2] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <h3 className="font-display text-lg font-semibold text-[#0F242B]">
                Unlock your personal Joining Code &amp; scannable Graduation ID Card
              </h3>
              <p className="text-sm text-[#3A545D]">
                To join officially, upload your profile picture and enter your phone number with
                your country dial code (e.g. +255, +44, +1). We immediately generate your unique
                Joining Code and downloadable QR Graduation ID Card.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setJoinModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg shrink-0 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
              <span>Upload Photo &amp; Join</span>
            </button>
          </div>
        )}
      </div>

      {/* Program & Learning Materials Percentage Breakdown */}
      <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F242B]">
              Program &amp; Materials Completion Breakdown
            </h2>
            <p className="text-sm text-[#4D6973]">
              Clear percentage progress for each learning area in your program.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4D6973] bg-[#F4FAFB] border border-[#D4E8EC] hover:text-[#0F242B] rounded-lg cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Progress</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {summary.programs.map((program) => (
            <div
              key={program.id}
              className="p-4 sm:p-5 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#0F242B]">
                    {program.title}
                  </h3>
                  <p className="text-xs text-[#4D6973]">{program.subtitle}</p>
                </div>
                <span className="font-mono text-lg font-semibold text-[#0369A1] tabular-nums shrink-0">
                  {program.percentage}%
                </span>
              </div>

              <div className="h-3 rounded-full bg-white border border-[#D4E8EC] overflow-hidden">
                <div
                  className="h-full transition-all duration-500 rounded-full"
                  style={{ width: `${program.percentage}%`, backgroundColor: program.accentHex }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#4D6973] tabular-nums">
                  {program.completed} / {program.total} completed
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateSection(program.targetSection)}
                  className="font-semibold text-[#0369A1] hover:underline cursor-pointer"
                >
                  Open Module →
                </button>
              </div>
            </div>
          ))}
        </div>

        {summary.certificateEarned && (
          <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#0D9488] flex items-center gap-3 text-sm text-[#0F766E]">
            <Award className="w-6 h-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Certificate of Bilingual Foundation Unlocked</p>
              <p className="text-xs">
                Awarded to {activeName} · Best Placement Quiz Score: {summary.quizPercentage}%
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Continue Watching Videos Strip */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-[#0369A1]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#0F242B]">
              Watch &amp; Complete Lesson Videos
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('video-centre')}
            className="text-xs font-semibold text-[#0369A1] hover:underline cursor-pointer"
          >
            All Videos →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {quickVideos.map((vid) => {
            const watched = progressState.watchedVideoIds.includes(vid.id);
            return (
              <article
                key={vid.id}
                className="bg-white border border-[#D4E8EC] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/9] bg-[#071D26] relative overflow-hidden">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={vid.thumbnailSrc}
                    src={vid.videoSrc || '/assets/videos/stone-town-greetings.mp4'}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0D9488]">
                      {vid.language} · {vid.duration}
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-[#0F242B] leading-snug">
                      {vid.title}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6F2F4]">
                    <button
                      type="button"
                      onClick={() => onToggleVideoWatched(vid.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                        watched
                          ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                          : 'bg-[#F4FAFB] border-[#B8DCE6] text-[#0369A1] hover:bg-[#ECFEFF]'
                      }`}
                    >
                      {watched ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{watched ? 'Watched' : 'Mark Watched'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateSection('digital-library')}
                      className="text-xs font-medium text-[#4D6973] hover:text-[#0369A1] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Library</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <button
            type="button"
            onClick={() => onNavigateSection('digital-library')}
            className="p-4 rounded-xl bg-white border border-[#D4E8EC] hover:border-[#0891B2] text-left cursor-pointer"
          >
            <BookOpen className="w-5 h-5 text-[#0D9488] mb-1.5" aria-hidden="true" />
            <p className="font-semibold text-sm text-[#0F242B]">Digital Library</p>
            <p className="text-xs text-[#4D6973]">{summary.libraryPercentage}% completed</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('zanzibar-attractions')}
            className="p-4 rounded-xl bg-white border border-[#D4E8EC] hover:border-[#0891B2] text-left cursor-pointer"
          >
            <Compass className="w-5 h-5 text-[#0369A1] mb-1.5" aria-hidden="true" />
            <p className="font-semibold text-sm text-[#0F242B]">Zanzibar Attractions</p>
            <p className="text-xs text-[#4D6973]">{summary.attractionsPercentage}% phrases practiced</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('language-academy')}
            className="p-4 rounded-xl bg-white border border-[#D4E8EC] hover:border-[#0891B2] text-left cursor-pointer"
          >
            <Award className="w-5 h-5 text-[#0369A1] mb-1.5" aria-hidden="true" />
            <p className="font-semibold text-sm text-[#0F242B]">Bilingual Quiz</p>
            <p className="text-xs text-[#4D6973]">Best score: {summary.quizPercentage}%</p>
          </button>
        </div>
      </div>

      <JoinAcademyModal
        open={joinModalOpen}
        initialName={activeName}
        initialCountryIso={localProfile.phoneCountryIso}
        initialPhone={activePhone}
        initialPhoto={activePhoto}
        initialTrack={activeTrack}
        initialLevel={activeLevel}
        existingJoiningCode={activeJoiningCode}
        overallPercentage={summary.overallPercentage}
        certificateEarned={summary.certificateEarned}
        seedUid={user?.uid}
        onClose={() => setJoinModalOpen(false)}
        onCompleteJoin={async (payload) => {
          await onCompleteJoin(payload);
          setSavedNotice(
            `Welcome ${payload.displayName}! Your Joining Code ${payload.joiningCode} and Graduation ID Card with QR Code are ready.`
          );
        }}
      />
    </section>
  );
}
