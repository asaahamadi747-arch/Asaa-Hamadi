import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  FolderOpen,
  Globe,
  GraduationCap,
  Lock,
  LogIn,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
  UserCheck,
  Video,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { VIDEO_CATEGORIES, VIDEO_LESSONS } from '../data/academyAndVideos';
import { LIBRARY_BOOKS, LIBRARY_GENRES } from '../data/digitalLibrary';
import {
  AnnouncementDoc,
  CallRoomDoc,
  CourseDoc,
  LearningResourceDoc,
  LearningTrack,
  OnlineClassDoc,
  PaymentRecordDoc,
  PhysicalClassDoc,
  RemoteLibraryBookDoc,
  RemoteVideoLessonDoc,
  SiteConfigDoc,
  StudentEnquiryDoc,
  StudentProfileDoc,
  adminCreateAnnouncement,
  adminCreateCourse,
  adminCreateLearningResource,
  adminCreateLibraryBook,
  adminCreateOnlineClass,
  adminCreatePaymentRecord,
  adminCreatePhysicalClass,
  adminCreateVideoLesson,
  adminDeleteDoc,
  adminFetchActiveCalls,
  adminFetchAllEnquiries,
  adminFetchAllStudents,
  adminFetchCourses,
  adminFetchLearningResources,
  adminFetchPayments,
  adminFetchPhysicalClasses,
  adminReplyToEnquiry,
  adminSaveSiteConfig,
  adminToggleStudentCertificate,
  adminUpdatePaymentStatus,
  adminUpdateStudentRole,
  fetchPublishedAnnouncements,
  fetchPublishedBooks,
  fetchPublishedOnlineClasses,
  fetchPublishedVideos,
  fetchSiteConfig,
  isOwnerAdminUser,
  signInStudentWithGoogle,
  signOutAccount,
} from '../services/firebaseDb';
import {
  STARTER_SWAHILI_COURSES,
  filterStudentsList,
  type PaymentStatus,
} from '../utils/adminAnalytics';
import { OFFICIAL_NMB_BANK_ACCOUNT } from '../utils/formSchema';
import { ADMIN_EMAIL } from '../utils/platformValidation';
import { AdminAnalyticsSection } from './admin/AdminAnalyticsSection';
import { AdminOverviewSection } from './admin/AdminOverviewSection';
import { AdminPaymentsSection } from './admin/AdminPaymentsSection';
import { AdminSidebar } from './admin/AdminSidebar';
import {
  ADMIN_NAV_ITEMS,
  getAdminThemeTokens,
  type AdminNavId,
  type AdminThemeMode,
} from './admin/adminTypes';

const THEME_STORAGE_KEY = 'asaa_admin_theme_v1';

function loadInitialTheme(): AdminThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage restriction
  }
  return 'dark';
}

interface AdminDashboardProps {
  user: User | null;
  onContentChanged?: () => void;
  onBackToPortal?: () => void;
  onOpenCommunity?: () => void;
  onOpenCalls?: () => void;
}

const RESOURCE_TYPES: Array<LearningResourceDoc['resourceType']> = [
  'PDF',
  'Audio',
  'Book',
  'Ngonjera',
  'Tamthilia',
  'Mashairi',
  'Worksheet',
];

export function AdminDashboard({
  user,
  onContentChanged,
  onBackToPortal,
  onOpenCommunity,
  onOpenCalls,
}: AdminDashboardProps) {
  const isAuthorizedAdmin = isOwnerAdminUser(user);
  const [themeMode, setThemeMode] = useState<AdminThemeMode>(() => loadInitialTheme());
  const theme = useMemo(() => getAdminThemeTokens(themeMode), [themeMode]);

  const [activeNav, setActiveNav] = useState<AdminNavId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seedingCourses, setSeedingCourses] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Core datasets (real Firestore records only — zero fake rows)
  const [students, setStudents] = useState<StudentProfileDoc[]>([]);
  const [courses, setCourses] = useState<CourseDoc[]>([]);
  const [onlineClasses, setOnlineClasses] = useState<OnlineClassDoc[]>([]);
  const [physicalClasses, setPhysicalClasses] = useState<PhysicalClassDoc[]>([]);
  const [resources, setResources] = useState<LearningResourceDoc[]>([]);
  const [books, setBooks] = useState<RemoteLibraryBookDoc[]>([]);
  const [videos, setVideos] = useState<RemoteVideoLessonDoc[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDoc[]>([]);
  const [enquiries, setEnquiries] = useState<StudentEnquiryDoc[]>([]);
  const [payments, setPayments] = useState<PaymentRecordDoc[]>([]);
  const [callRooms, setCallRooms] = useState<CallRoomDoc[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfigDoc>({
    academyName: 'Learn Swahili With Asaa',
    tagline: 'Learn Swahili & English. Speak Confidently. Discover Zanzibar.',
    bannerText: '',
    supportEmail: ADMIN_EMAIL,
    nmbAccountName: OFFICIAL_NMB_BANK_ACCOUNT.accountName,
    nmbAccountNumber: OFFICIAL_NMB_BANK_ACCOUNT.accountNumber,
    updatedBy: '',
  });

  // Search & filters for students
  const [studentSearch, setStudentSearch] = useState('');
  const [studentTrackFilter, setStudentTrackFilter] = useState('All');
  const [studentLevelFilter, setStudentLevelFilter] = useState('All');
  const [studentRoleFilter, setStudentRoleFilter] = useState('All');

  // Course creation form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseLevel, setCourseLevel] = useState<CourseDoc['level']>('Beginner');
  const [courseCategory, setCourseCategory] = useState('Foundation');
  const [courseWeeks, setCourseWeeks] = useState('8');
  const [courseUsd, setCourseUsd] = useState('70');
  const [courseTzs, setCourseTzs] = useState('175000');
  const [courseInstructor, setCourseInstructor] = useState('Asaa Ali Hamadi');
  const [courseSummary, setCourseSummary] = useState('');

  // Online class form
  const [clsTitle, setClsTitle] = useState('');
  const [clsTeacher, setClsTeacher] = useState('Ustadh Asaa');
  const [clsLang, setClsLang] = useState<LearningTrack>('Swahili');
  const [clsLevel, setClsLevel] = useState('Beginner');
  const [clsSchedule, setClsSchedule] = useState('');
  const [clsPlatform, setClsPlatform] = useState('In-Platform Video Call / Google Meet');

  // Physical class form
  const [physTitle, setPhysTitle] = useState('');
  const [physLocation, setPhysLocation] = useState('Stone Town, Zanzibar');
  const [physTeacher, setPhysTeacher] = useState('Asaa Ali Hamadi');
  const [physSchedule, setPhysSchedule] = useState('');
  const [physCapacity, setPhysCapacity] = useState('12');
  const [physLevel, setPhysLevel] = useState('All Levels');

  // Learning resource form
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState<LearningResourceDoc['resourceType']>('PDF');
  const [resLevel, setResLevel] = useState<LearningResourceDoc['level']>('All Levels');
  const [resUrl, setResUrl] = useState('');
  const [resDesc, setResDesc] = useState('');

  // Book upload form
  const [bookTitle, setBookTitle] = useState('');
  const [bookSubtitle, setBookSubtitle] = useState('');
  const [bookGenre, setBookGenre] = useState<string>(LIBRARY_GENRES[0]);
  const [bookLang, setBookLang] = useState<'Swahili' | 'English' | 'Bilingual'>('Bilingual');
  const [bookLevel, setBookLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'>('All Levels');
  const [bookAuthor, setBookAuthor] = useState('Ustadh Asaa');
  const [bookSummary, setBookSummary] = useState('');
  const [bookBody, setBookBody] = useState('');

  // Video upload form
  const [vidTitle, setVidTitle] = useState('');
  const [vidCategory, setVidCategory] = useState<string>(VIDEO_CATEGORIES[0]);
  const [vidLang, setVidLang] = useState<'Swahili' | 'English' | 'Bilingual'>('Bilingual');
  const [vidLevel, setVidLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [vidDuration, setVidDuration] = useState('12 min');
  const [vidInstructor, setVidInstructor] = useState('Ustadh Asaa');
  const [vidUrl, setVidUrl] = useState('');
  const [vidSummary, setVidSummary] = useState('');
  const [vidExercise, setVidExercise] = useState('');

  // Announcements & Enquiry replies
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const toggleTheme = () => {
    const next: AdminThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage restriction
    }
  };

  const flashNotice = (msg: string) => {
    setErrorMsg(null);
    setNotice(msg);
  };

  const loadAllAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    try {
      const [
        s,
        cList,
        onlineCls,
        physCls,
        resList,
        bList,
        vList,
        aList,
        eList,
        pList,
        callsList,
        cfg,
      ] = await Promise.all([
        adminFetchAllStudents(),
        adminFetchCourses(),
        fetchPublishedOnlineClasses(),
        adminFetchPhysicalClasses(),
        adminFetchLearningResources(),
        fetchPublishedBooks(),
        fetchPublishedVideos(),
        fetchPublishedAnnouncements(),
        adminFetchAllEnquiries(),
        adminFetchPayments(),
        adminFetchActiveCalls(),
        fetchSiteConfig(),
      ]);
      setStudents(s);
      setCourses(cList);
      setOnlineClasses(onlineCls);
      setPhysicalClasses(physCls);
      setResources(resList);
      setBooks(bList);
      setVideos(vList);
      setAnnouncements(aList);
      setEnquiries(eList);
      setPayments(pList);
      setCallRooms(callsList);
      if (cfg) {
        setSiteConfig(cfg);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const filteredStudents = useMemo(
    () =>
      filterStudentsList(students, {
        search: studentSearch,
        track: studentTrackFilter,
        level: studentLevelFilter,
        role: studentRoleFilter,
      }),
    [students, studentSearch, studentTrackFilter, studentLevelFilter, studentRoleFilter]
  );

  const teachers = useMemo(() => students.filter((s) => s.role === 'teacher'), [students]);
  const openEnquiriesCount = useMemo(
    () => enquiries.filter((e) => e.status === 'open').length,
    [enquiries]
  );
  const pendingPaymentsCount = useMemo(
    () => payments.filter((p) => p.status === 'pending').length,
    [payments]
  );

  const handleSelectNav = async (id: AdminNavId) => {
    if (id === 'logout') {
      await signOutAccount();
      onBackToPortal?.();
      return;
    }
    setActiveNav(id);
  };

  const handleAdminSignIn = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    try {
      await signInStudentWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  };

  // Restricted Owner Gate (Dark Navy SaaS Styling)
  if (!isAuthorizedAdmin || !user) {
    return (
      <div className="min-h-screen bg-[#07111F] text-[#E6F1F8] flex flex-col relative overflow-hidden">
        <img
          src="/assets/aistudio/2567041538394bf1bf7e4506db8a8359_ce7ffb03.webp"
          alt="Zanzibar wooden dhows on turquoise waters"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07111F]/95 via-[#0B1B30]/92 to-[#0A2C42]/88" />

        <div className="relative z-10 p-4 sm:p-6 flex items-center justify-between max-w-6xl w-full mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-white">Learn Swahili With Asaa</p>
              <p className="text-[11px] text-[#5EEAD4]">Executive Admin Console</p>
            </div>
          </div>
          {onBackToPortal && (
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#7DD3FC] bg-[#10223B] hover:bg-[#163052] border border-[#1E3B61] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Portal</span>
            </button>
          )}
        </div>

        <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-16">
          <div className="w-full max-w-md bg-[#0E1B2E]/95 border border-[#1E3350] rounded-2xl p-7 sm:p-8 shadow-2xl space-y-5 text-center backdrop-blur-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#0284C7]/20 border border-[#0284C7]/40 flex items-center justify-center mx-auto text-[#38BDF8]">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5EEAD4]">
                Owner Authentication Required
              </p>
              <h1 className="font-display text-2xl font-semibold text-white">
                Admin Dashboard Access
              </h1>
              <p className="text-sm text-[#A9C2D8] leading-relaxed">
                This management suite is strictly protected by role-based access control for the
                verified Academy Owner account:{' '}
                <span className="font-mono text-xs text-[#7DD3FC]">{ADMIN_EMAIL}</span>.
              </p>
            </div>

            {user && !isAuthorizedAdmin && (
              <div className="p-3 rounded-xl bg-[#3B1822] border border-[#7F1D1D] text-xs text-[#FECACA]">
                Signed in as <strong className="font-mono">{user.email}</strong>. Please switch to{' '}
                <strong className="font-mono">{ADMIN_EMAIL}</strong> to unlock all 19 admin modules.
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#3B1822] border border-[#7F1D1D] text-xs text-[#FECACA]">
                {errorMsg}
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={signingIn}
                onClick={handleAdminSignIn}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign In with Google'}</span>
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => void signOutAccount()}
                  className="w-full py-2.5 text-xs font-semibold text-[#A9C2D8] bg-[#12233A] hover:bg-[#19304F] border border-[#223B5C] rounded-xl cursor-pointer"
                >
                  Sign Out Current Account
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Action handlers
  const handleRoleToggle = async (student: StudentProfileDoc) => {
    const nextRole = student.role === 'teacher' ? 'student' : 'teacher';
    try {
      await adminUpdateStudentRole(student.uid, nextRole);
      flashNotice(`Updated ${student.displayName} role to ${nextRole}.`);
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update role.');
    }
  };

  const handleToggleCertificate = async (student: StudentProfileDoc) => {
    try {
      const next = !student.certificateEarned;
      await adminToggleStudentCertificate(student.uid, next);
      flashNotice(
        next
          ? `Certificate granted to ${student.displayName}.`
          : `Certificate revoked for ${student.displayName}.`
      );
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update certificate.');
    }
  };

  const handleSeedStarterCourses = async () => {
    setSeedingCourses(true);
    setErrorMsg(null);
    try {
      const existingTitles = new Set(courses.map((c) => c.title.toLowerCase()));
      for (const starter of STARTER_SWAHILI_COURSES) {
        if (!existingTitles.has(starter.title.toLowerCase())) {
          await adminCreateCourse(user.uid, {
            title: starter.title,
            level: starter.level,
            category: starter.category,
            durationWeeks: starter.durationWeeks,
            priceUsd: starter.priceUsd,
            priceTzs: starter.priceTzs,
            summary: starter.summary,
            instructor: starter.instructor,
          });
        }
      }
      flashNotice('Loaded the 6 starter Swahili courses into Firestore.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load starter courses.');
    } finally {
      setSeedingCourses(false);
    }
  };

  const handleCreateCourse = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateCourse(user.uid, {
        title: courseTitle,
        level: courseLevel,
        category: courseCategory,
        durationWeeks: Number(courseWeeks) || 8,
        priceUsd: Number(courseUsd) || 0,
        priceTzs: Number(courseTzs) || 0,
        summary: courseSummary,
        instructor: courseInstructor,
      });
      setCourseTitle('');
      setCourseSummary('');
      flashNotice('New course created in Firestore.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create course.');
    }
  };

  const handleCreateOnlineClass = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateOnlineClass(user.uid, {
        title: clsTitle,
        teacherName: clsTeacher,
        language: clsLang,
        level: clsLevel,
        scheduleLabel: clsSchedule,
        platform: clsPlatform,
      });
      setClsTitle('');
      setClsSchedule('');
      flashNotice('Online class published.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to schedule online class.');
    }
  };

  const handleCreatePhysicalClass = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreatePhysicalClass(user.uid, {
        title: physTitle,
        location: physLocation,
        teacherName: physTeacher,
        scheduleLabel: physSchedule,
        capacity: Number(physCapacity) || 10,
        level: physLevel,
      });
      setPhysTitle('');
      setPhysSchedule('');
      flashNotice('Zanzibar physical class scheduled.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to schedule physical class.');
    }
  };

  const handleCreateResource = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateLearningResource(user.uid, {
        title: resTitle,
        resourceType: resType,
        level: resLevel,
        url: resUrl,
        description: resDesc,
      });
      setResTitle('');
      setResUrl('');
      setResDesc('');
      flashNotice('Learning material saved.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save material.');
    }
  };

  const handlePublishBook = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateLibraryBook(user.uid, {
        title: bookTitle,
        subtitle: bookSubtitle,
        genre: bookGenre,
        language: bookLang,
        level: bookLevel,
        author: bookAuthor,
        summary: bookSummary,
        bodyText: bookBody,
      });
      setBookTitle('');
      setBookSubtitle('');
      setBookSummary('');
      setBookBody('');
      flashNotice('Book published directly to the Digital Library.');
      await loadAllAdminData();
      onContentChanged?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish book.');
    }
  };

  const handlePublishVideo = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateVideoLesson(user.uid, {
        title: vidTitle,
        category: vidCategory,
        language: vidLang,
        level: vidLevel,
        duration: vidDuration,
        instructor: vidInstructor,
        videoUrl: vidUrl,
        summary: vidSummary,
        speakingExercise: vidExercise,
      });
      setVidTitle('');
      setVidUrl('');
      setVidSummary('');
      setVidExercise('');
      flashNotice('Video lesson published to the Video Centre.');
      await loadAllAdminData();
      onContentChanged?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload video lesson.');
    }
  };

  const handlePostAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminCreateAnnouncement(user.uid, annTitle, annBody);
      setAnnTitle('');
      setAnnBody('');
      flashNotice('Notification announcement published.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to post announcement.');
    }
  };

  const handleReplyEnquiry = async (enquiryId: string) => {
    const reply = replyDrafts[enquiryId]?.trim();
    if (!reply) return;
    try {
      await adminReplyToEnquiry(enquiryId, reply);
      setReplyDrafts((prev) => ({ ...prev, [enquiryId]: '' }));
      flashNotice('Reply sent to student enquiry.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reply.');
    }
  };

  const handleCreatePayment = async (payload: Omit<PaymentRecordDoc, 'id' | 'createdBy'>) => {
    try {
      await adminCreatePaymentRecord(user.uid, payload);
      flashNotice(`Payment recorded for ${payload.studentName}.`);
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to record payment.');
    }
  };

  const handleUpdatePaymentStatus = async (paymentId: string, status: PaymentStatus) => {
    try {
      await adminUpdatePaymentStatus(paymentId, status);
      flashNotice(`Payment marked as ${status}.`);
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update payment status.');
    }
  };

  const handleSaveSiteConfig = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminSaveSiteConfig(user.uid, {
        academyName: siteConfig.academyName,
        tagline: siteConfig.tagline,
        bannerText: siteConfig.bannerText || '',
        supportEmail: siteConfig.supportEmail,
        nmbAccountName: siteConfig.nmbAccountName,
        nmbAccountNumber: siteConfig.nmbAccountNumber,
      });
      flashNotice('Website settings saved to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save website settings.');
    }
  };

  const activeNavMeta = ADMIN_NAV_ITEMS.find((item) => item.id === activeNav) ?? ADMIN_NAV_ITEMS[0];

  return (
    <div className={`min-h-screen flex ${theme.shell} transition-colors duration-200`}>
      <AdminSidebar
        activeNav={activeNav}
        onSelectNav={(id) => void handleSelectNav(id)}
        onBackToPortal={() => onBackToPortal?.()}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        openEnquiriesCount={openEnquiriesCount}
        pendingPaymentsCount={pendingPaymentsCount}
        ownerEmail={user.email || ADMIN_EMAIL}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top SaaS Header Bar */}
        <header
          className={`sticky top-0 z-10 h-16 px-4 sm:px-6 border-b backdrop-blur-md flex items-center justify-between gap-3 ${theme.topbar}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className={`lg:hidden p-2 rounded-lg cursor-pointer ${theme.subCard}`}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className={`font-display text-base sm:text-lg font-semibold truncate ${theme.textPrimary}`}>
                {activeNavMeta.label}
              </h1>
              <p className={`hidden sm:block text-[11px] truncate ${theme.textMuted}`}>
                Learn Swahili With Asaa · Dark-Navy SaaS Control Centre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              disabled={loading}
              aria-label="Refresh admin data"
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('notifications')}
              aria-label="View notifications"
              className={`relative p-2 rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              {openEnquiriesCount + pendingPaymentsCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 rounded-full bg-[#0D9488] text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                  {openEnquiriesCount + pendingPaymentsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
            >
              {theme.isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0369A1]" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
          {notice && (
            <div className="p-3.5 rounded-xl bg-[#0D9488]/15 border border-[#2DD4BF]/50 text-sm text-[#5EEAD4] flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="text-xs font-semibold hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#EF4444]/15 border border-[#F87171]/50 text-sm text-[#FCA5A5] flex items-center justify-between gap-2">
              <span className="break-all">{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-xs font-semibold hover:underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. Dashboard Overview */}
          {activeNav === 'overview' && (
            <AdminOverviewSection
              theme={theme}
              students={students}
              courses={courses}
              booksCount={LIBRARY_BOOKS.length}
              videosCount={VIDEO_LESSONS.length}
              remoteBooks={books}
              remoteVideos={videos}
              enquiries={enquiries}
              payments={payments}
              onNavigate={(id) => void handleSelectNav(id)}
              onSeedStarterCourses={() => void handleSeedStarterCourses()}
              seedingCourses={seedingCourses}
            />
          )}

          {/* 2. Students Management */}
          {activeNav === 'students' && (
            <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`font-display text-xl font-semibold ${theme.textPrimary}`}>
                    Students Management ({filteredStudents.length})
                  </h2>
                  <p className={`text-xs ${theme.textMuted}`}>
                    Search, filter, assign roles, and monitor learner joining codes &amp; progress
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <input
                  type="search"
                  placeholder="Search name, country, code..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className={`px-3 py-2 text-xs rounded-lg ${theme.input}`}
                />
                <select
                  value={studentTrackFilter}
                  onChange={(e) => setStudentTrackFilter(e.target.value)}
                  className={`px-3 py-2 text-xs rounded-lg ${theme.select}`}
                >
                  <option value="All">All Tracks</option>
                  <option value="Swahili">Swahili</option>
                  <option value="English">English</option>
                  <option value="Both">Both</option>
                </select>
                <select
                  value={studentLevelFilter}
                  onChange={(e) => setStudentLevelFilter(e.target.value)}
                  className={`px-3 py-2 text-xs rounded-lg ${theme.select}`}
                >
                  <option value="All">All Levels</option>
                  <option value="Complete Beginner">Complete Beginner</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <select
                  value={studentRoleFilter}
                  onChange={(e) => setStudentRoleFilter(e.target.value)}
                  className={`px-3 py-2 text-xs rounded-lg ${theme.select}`}
                >
                  <option value="All">All Roles</option>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>
              {filteredStudents.length === 0 ? (
                <p className={`text-sm py-10 text-center ${theme.textMuted}`}>
                  No students match your current filter.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                    <thead>
                      <tr className={theme.tableHead}>
                        <th className="py-2.5 pr-3">Learner</th>
                        <th className="py-2.5 pr-3">Country</th>
                        <th className="py-2.5 pr-3">Track &amp; Level</th>
                        <th className="py-2.5 pr-3">Progress</th>
                        <th className="py-2.5 pr-3">Role</th>
                        <th className="py-2.5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${theme.border}`}>
                      {filteredStudents.map((st) => {
                        const avg = Math.round(((st.swahiliProgress || 0) + (st.englishProgress || 0)) / 2);
                        return (
                          <tr key={st.uid} className={theme.tableRowHover}>
                            <td className="py-3 pr-3">
                              <p className={`font-semibold text-sm ${theme.textPrimary}`}>{st.displayName}</p>
                              <p className={`font-mono text-[10px] ${theme.textMuted}`}>
                                {st.joiningCode || 'No joining code yet'}
                              </p>
                            </td>
                            <td className={`py-3 pr-3 ${theme.textSecondary}`}>{st.country}</td>
                            <td className={`py-3 pr-3 ${theme.textSecondary}`}>
                              {st.learningTrack} · {st.level}
                            </td>
                            <td className="py-3 pr-3">
                              <div className="w-28">
                                <div className="flex justify-between text-[10px] font-mono mb-1">
                                  <span>{avg}%</span>
                                  <span>{st.completedLessonsCount} les.</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#1E3350] overflow-hidden">
                                  <div
                                    className="h-full bg-[#2DD4BF] rounded-full"
                                    style={{ width: `${avg}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded-md font-mono uppercase text-[10px] font-semibold ${
                                  st.role === 'teacher'
                                    ? 'bg-[#0284C7]/20 text-[#7DD3FC]'
                                    : 'bg-[#0D9488]/20 text-[#5EEAD4]'
                                }`}
                              >
                                {st.role}
                              </span>
                            </td>
                            <td className="py-3">
                              <button
                                type="button"
                                onClick={() => void handleRoleToggle(st)}
                                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
                              >
                                {st.role === 'teacher' ? 'Set Student' : 'Make Teacher'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. Teachers Management */}
          {activeNav === 'teachers' && (
            <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                <h2 className={`font-display text-xl font-semibold ${theme.textPrimary}`}>
                  Teachers Management ({teachers.length})
                </h2>
              </div>
              <p className={`text-xs ${theme.textMuted}`}>
                Promote trusted instructors from the Students Management tab or adjust existing teacher roles here.
              </p>
              {teachers.length === 0 ? (
                <p className={`text-sm py-8 text-center ${theme.textMuted}`}>
                  No teachers assigned yet. Open Students Management to promote an instructor.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teachers.map((t) => (
                    <div key={t.uid} className={`${theme.subCard} rounded-xl p-4 space-y-2.5`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className={`font-semibold text-sm ${theme.textPrimary}`}>{t.displayName}</p>
                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase rounded bg-[#0284C7]/20 text-[#7DD3FC]">
                          Teacher
                        </span>
                      </div>
                      <p className={`text-xs ${theme.textSecondary}`}>
                        {t.country} · {t.learningTrack} ({t.level})
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleRoleToggle(t)}
                        className="text-xs font-semibold text-[#FDA4AF] hover:underline cursor-pointer"
                      >
                        Switch Role to Student
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. Course Management */}
          {activeNav === 'courses' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handleCreateCourse} className={`xl:col-span-5 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                    <GraduationCap className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                    <span>Create Swahili Course</span>
                  </h2>
                </div>
                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Course Title (e.g. Swahili for Hospitality)"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value as CourseDoc['level'])}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    placeholder="Category"
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="number"
                    min={1}
                    max={104}
                    required
                    placeholder="Weeks"
                    value={courseWeeks}
                    onChange={(e) => setCourseWeeks(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="USD"
                    value={courseUsd}
                    onChange={(e) => setCourseUsd(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="TZS"
                    value={courseTzs}
                    onChange={(e) => setCourseTzs(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Instructor Name"
                  value={courseInstructor}
                  onChange={(e) => setCourseInstructor(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <textarea
                  rows={3}
                  required
                  maxLength={600}
                  placeholder="Course syllabus & outcomes..."
                  value={courseSummary}
                  onChange={(e) => setCourseSummary(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                >
                  Publish Course
                </button>
              </form>

              <div className={`xl:col-span-7 ${theme.card} rounded-2xl p-5 space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                    Swahili Courses Catalog ({courses.length})
                  </h2>
                  <button
                    type="button"
                    disabled={seedingCourses}
                    onClick={() => void handleSeedStarterCourses()}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} text-[#38BDF8]`}
                  >
                    {seedingCourses ? 'Loading...' : 'Load Starter 6 Swahili Courses'}
                  </button>
                </div>
                {courses.length === 0 ? (
                  <p className={`text-sm py-10 text-center ${theme.textMuted}`}>
                    No courses saved yet. Click &ldquo;Load Starter 6 Swahili Courses&rdquo; above or create your own on the left.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {courses.map((c) => (
                      <div key={c.id} className={`${theme.subCard} rounded-xl p-4 space-y-2 flex flex-col justify-between`}>
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-mono uppercase text-[#5EEAD4]">
                              {c.level} · {c.category}
                            </span>
                            <button
                              type="button"
                              aria-label={`Delete course ${c.title}`}
                              onClick={async () => {
                                await adminDeleteDoc('courses', c.id);
                                flashNotice(`Deleted ${c.title}.`);
                                await loadAllAdminData();
                              }}
                              className="p-1 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <h3 className={`text-sm font-semibold mt-1 ${theme.textPrimary}`}>{c.title}</h3>
                          <p className={`text-xs mt-1 line-clamp-2 ${theme.textSecondary}`}>{c.summary}</p>
                        </div>
                        <div className={`pt-2 border-t ${theme.border} flex items-center justify-between text-xs font-mono`}>
                          <span className={theme.textMuted}>{c.durationWeeks} weeks</span>
                          <span className="text-[#38BDF8]">
                            ${c.priceUsd} / TZS {c.priceTzs.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. Online Classes */}
          {activeNav === 'online_classes' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handleCreateOnlineClass} className={`xl:col-span-5 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                  <CalendarClock className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                  <span>Schedule Online Class</span>
                </h2>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Class Title"
                  value={clsTitle}
                  onChange={(e) => setClsTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Teacher"
                    value={clsTeacher}
                    onChange={(e) => setClsTeacher(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <select
                    value={clsLang}
                    onChange={(e) => setClsLang(e.target.value as LearningTrack)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Swahili">Swahili</option>
                    <option value="English">English</option>
                    <option value="Both">Both</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={50}
                    placeholder="Level"
                    value={clsLevel}
                    onChange={(e) => setClsLevel(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <input
                    type="text"
                    required
                    maxLength={120}
                    placeholder="Mon & Wed 17:00 EAT"
                    value={clsSchedule}
                    onChange={(e) => setClsSchedule(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <input
                  type="text"
                  required
                  maxLength={60}
                  placeholder="Platform"
                  value={clsPlatform}
                  onChange={(e) => setClsPlatform(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                >
                  Publish Online Class
                </button>
              </form>

              <div className={`xl:col-span-7 ${theme.card} rounded-2xl p-5 space-y-3`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  Active Online Schedules ({onlineClasses.length})
                </h2>
                {onlineClasses.length === 0 ? (
                  <p className={`text-sm py-8 text-center ${theme.textMuted}`}>No online classes scheduled yet.</p>
                ) : (
                  onlineClasses.map((c) => (
                    <div key={c.id} className={`${theme.subCard} rounded-xl p-4 flex items-center justify-between gap-3`}>
                      <div>
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>{c.title}</p>
                        <p className={`text-xs ${theme.textSecondary}`}>
                          {c.teacherName} · {c.language} ({c.level}) · {c.scheduleLabel}
                        </p>
                        <p className={`text-[11px] mt-0.5 text-[#5EEAD4]`}>{c.platform}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDoc('onlineClasses', c.id);
                          flashNotice('Online class removed.');
                          await loadAllAdminData();
                        }}
                        className="p-2 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 6. Physical Classes (Zanzibar) */}
          {activeNav === 'physical_classes' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handleCreatePhysicalClass} className={`xl:col-span-5 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                  <MapPin className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>Add Zanzibar Physical Class</span>
                </h2>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Session Title (e.g. Stone Town Walking Swahili)"
                  value={physTitle}
                  onChange={(e) => setPhysTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Location in Zanzibar"
                  value={physLocation}
                  onChange={(e) => setPhysLocation(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Instructor"
                    value={physTeacher}
                    onChange={(e) => setPhysTeacher(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <input
                    type="text"
                    required
                    maxLength={50}
                    placeholder="Level"
                    value={physLevel}
                    onChange={(e) => setPhysLevel(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    placeholder="Schedule (e.g. Sat 10:00 EAT)"
                    value={physSchedule}
                    onChange={(e) => setPhysSchedule(e.target.value)}
                    className={`col-span-2 px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <input
                    type="number"
                    min={1}
                    max={500}
                    required
                    placeholder="Seats"
                    value={physCapacity}
                    onChange={(e) => setPhysCapacity(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                >
                  Save Physical Class
                </button>
              </form>

              <div className={`xl:col-span-7 ${theme.card} rounded-2xl p-5 space-y-3`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  In-Person Zanzibar Sessions ({physicalClasses.length})
                </h2>
                {physicalClasses.length === 0 ? (
                  <p className={`text-sm py-8 text-center ${theme.textMuted}`}>
                    No in-person Zanzibar sessions scheduled yet.
                  </p>
                ) : (
                  physicalClasses.map((pc) => (
                    <div key={pc.id} className={`${theme.subCard} rounded-xl p-4 flex items-center justify-between gap-3`}>
                      <div>
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>{pc.title}</p>
                        <p className={`text-xs ${theme.textSecondary}`}>
                          {pc.location} · {pc.teacherName} · {pc.scheduleLabel}
                        </p>
                        <p className="text-[11px] text-[#5EEAD4] mt-0.5">
                          {pc.level} · Capacity: {pc.capacity} learners
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDoc('physicalClasses', pc.id);
                          flashNotice('Physical class deleted.');
                          await loadAllAdminData();
                        }}
                        className="p-2 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 7. Learning Materials */}
          {activeNav === 'materials' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handleCreateResource} className={`xl:col-span-5 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                  <FolderOpen className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                  <span>Add Learning Material</span>
                </h2>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Material Title"
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as LearningResourceDoc['resourceType'])}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    {RESOURCE_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <select
                    value={resLevel}
                    onChange={(e) => setResLevel(e.target.value as LearningResourceDoc['level'])}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
                <input
                  type="url"
                  maxLength={500}
                  placeholder="Optional PDF / Audio URL"
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <textarea
                  rows={3}
                  required
                  maxLength={600}
                  placeholder="Description & usage notes..."
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                >
                  Save Material
                </button>
              </form>

              <div className={`xl:col-span-7 ${theme.card} rounded-2xl p-5 space-y-3`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  Uploaded Materials ({resources.length})
                </h2>
                {resources.length === 0 ? (
                  <p className={`text-sm py-8 text-center ${theme.textMuted}`}>
                    No PDF, audio, Ngonjera, Tamthilia, Mashairi, or worksheet materials uploaded yet.
                  </p>
                ) : (
                  resources.map((res) => (
                    <div key={res.id} className={`${theme.subCard} rounded-xl p-4 flex items-center justify-between gap-3`}>
                      <div>
                        <p className="text-[11px] font-mono text-[#5EEAD4]">
                          {res.resourceType} · {res.level}
                        </p>
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>{res.title}</p>
                        <p className={`text-xs mt-0.5 ${theme.textSecondary}`}>{res.description}</p>
                        {res.url && (
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block mt-1 text-xs text-[#38BDF8] hover:underline"
                          >
                            Open Resource Link
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDoc('learningResources', res.id);
                          flashNotice('Material deleted.');
                          await loadAllAdminData();
                        }}
                        className="p-2 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 8. Books Library */}
          {activeNav === 'books' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handlePublishBook} className={`xl:col-span-6 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                  <BookOpen className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                  <span>Upload Book to Digital Library</span>
                </h2>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Book Title"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  placeholder="Subtitle (e.g. Ngonjera ya Mazungumzo)"
                  value={bookSubtitle}
                  onChange={(e) => setBookSubtitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={bookGenre}
                    onChange={(e) => setBookGenre(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    {LIBRARY_GENRES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <select
                    value={bookLang}
                    onChange={(e) => setBookLang(e.target.value as 'Swahili' | 'English' | 'Bilingual')}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Swahili">Swahili</option>
                    <option value="English">English</option>
                    <option value="Bilingual">Bilingual</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={bookLevel}
                    onChange={(e) =>
                      setBookLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels')
                    }
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Author"
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  maxLength={600}
                  placeholder="Short summary..."
                  value={bookSummary}
                  onChange={(e) => setBookSummary(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <textarea
                  rows={5}
                  required
                  maxLength={12000}
                  placeholder="Full reading text / chapters..."
                  value={bookBody}
                  onChange={(e) => setBookBody(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                >
                  Publish Book
                </button>
              </form>

              <div className={`xl:col-span-6 ${theme.card} rounded-2xl p-5 space-y-3`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  Uploaded Books ({books.length}) · Built-in ({LIBRARY_BOOKS.length})
                </h2>
                {books.length === 0 ? (
                  <p className={`text-sm py-8 text-center ${theme.textMuted}`}>
                    No custom admin books uploaded yet. The portal already serves {LIBRARY_BOOKS.length} built-in works.
                  </p>
                ) : (
                  books.map((b) => (
                    <div key={b.id} className={`${theme.subCard} rounded-xl p-3.5 flex items-center justify-between gap-3`}>
                      <div>
                        <p className="text-[11px] font-mono text-[#5EEAD4]">
                          {b.genre} · {b.level} · {b.language}
                        </p>
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>{b.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDoc('libraryBooks', b.id);
                          flashNotice('Book deleted.');
                          await loadAllAdminData();
                          onContentChanged?.();
                        }}
                        className="p-2 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 9. Video Library */}
          {activeNav === 'videos' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handlePublishVideo} className={`xl:col-span-6 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                  <Video className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                  <span>Add Video Lesson</span>
                </h2>
                <input
                  type="text"
                  required
                  maxLength={140}
                  placeholder="Video Lesson Title"
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={vidCategory}
                    onChange={(e) => setVidCategory(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    {VIDEO_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={vidLang}
                    onChange={(e) => setVidLang(e.target.value as 'Swahili' | 'English' | 'Bilingual')}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Swahili">Swahili</option>
                    <option value="English">English</option>
                    <option value="Bilingual">Bilingual</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <select
                    value={vidLevel}
                    onChange={(e) => setVidLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.select}`}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="Duration"
                    value={vidDuration}
                    onChange={(e) => setVidDuration(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Instructor"
                    value={vidInstructor}
                    onChange={(e) => setVidInstructor(e.target.value)}
                    className={`px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </div>
                <input
                  type="url"
                  maxLength={500}
                  placeholder="Optional MP4 or YouTube URL"
                  value={vidUrl}
                  onChange={(e) => setVidUrl(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <textarea
                  rows={2}
                  required
                  maxLength={600}
                  placeholder="Lesson summary..."
                  value={vidSummary}
                  onChange={(e) => setVidSummary(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <input
                  type="text"
                  required
                  maxLength={400}
                  placeholder="Speaking exercise prompt..."
                  value={vidExercise}
                  onChange={(e) => setVidExercise(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                >
                  Publish Video Lesson
                </button>
              </form>

              <div className={`xl:col-span-6 ${theme.card} rounded-2xl p-5 space-y-3`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  Uploaded Videos ({videos.length}) · Built-in ({VIDEO_LESSONS.length})
                </h2>
                {videos.length === 0 ? (
                  <p className={`text-sm py-8 text-center ${theme.textMuted}`}>
                    No custom admin videos uploaded yet. The portal currently serves {VIDEO_LESSONS.length} built-in videos.
                  </p>
                ) : (
                  videos.map((v) => (
                    <div key={v.id} className={`${theme.subCard} rounded-xl p-3.5 flex items-center justify-between gap-3`}>
                      <div>
                        <p className="text-[11px] font-mono text-[#5EEAD4]">
                          {v.category} · {v.duration}
                        </p>
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>{v.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDoc('videoLessons', v.id);
                          flashNotice('Video lesson deleted.');
                          await loadAllAdminData();
                          onContentChanged?.();
                        }}
                        className="p-2 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 10. Chat & Communication */}
          {activeNav === 'chat' && (
            <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`font-display text-xl font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                    <MessageSquare className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                    <span>Student Enquiries &amp; Chat Inbox ({enquiries.length})</span>
                  </h2>
                  <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
                    Reply directly to Ask Asaa student questions or launch live practice group chat rooms.
                  </p>
                </div>
                {onOpenCommunity && (
                  <button
                    type="button"
                    onClick={onOpenCommunity}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                  >
                    Open Student Group Chat
                  </button>
                )}
              </div>

              {enquiries.length === 0 ? (
                <p className={`text-sm py-10 text-center ${theme.textMuted}`}>
                  No student enquiries yet.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {enquiries.map((enq) => (
                    <div key={enq.id} className={`${theme.subCard} rounded-xl p-4 space-y-2.5`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>
                          {enq.subject} · <span className={`font-normal ${theme.textSecondary}`}>{enq.studentName}</span>
                        </p>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-mono uppercase font-semibold rounded ${
                            enq.status === 'open'
                              ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                              : 'bg-[#0D9488]/20 text-[#5EEAD4]'
                          }`}
                        >
                          {enq.status}
                        </span>
                      </div>
                      <p className={`text-sm ${theme.textSecondary}`}>{enq.message}</p>
                      {enq.adminReply ? (
                        <div className={`${theme.card} rounded-lg p-3 text-xs ${theme.textPrimary}`}>
                          <strong className="text-[#5EEAD4]">Your Reply:</strong> {enq.adminReply}
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            maxLength={1200}
                            placeholder="Write reply..."
                            value={replyDrafts[enq.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                            }
                            className={`flex-1 px-3 py-2 text-sm rounded-lg ${theme.input}`}
                          />
                          <button
                            type="button"
                            onClick={() => void handleReplyEnquiry(enq.id)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
                          >
                            Send Reply
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 11. Voice and Video Calls */}
          {activeNav === 'calls' && (
            <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`font-display text-xl font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                    <PhoneCall className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
                    <span>Voice &amp; Video Calls ({callRooms.length})</span>
                  </h2>
                  <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
                    Monitor active WebRTC voice/video rooms and host live Swahili lessons without exposing phone numbers.
                  </p>
                </div>
                {onOpenCalls && (
                  <button
                    type="button"
                    onClick={onOpenCalls}
                    className="px-4 py-2 text-xs font-semibold text-[#0B1628] bg-[#5EEAD4] hover:bg-[#2DD4BF] rounded-lg cursor-pointer"
                  >
                    Launch Call Centre
                  </button>
                )}
              </div>
              {callRooms.length === 0 ? (
                <p className={`text-sm py-10 text-center ${theme.textMuted}`}>
                  No call rooms recorded yet. Launch the Call Centre to start a live lesson.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {callRooms.map((room) => (
                    <div key={room.id} className={`${theme.subCard} rounded-xl p-4 space-y-1.5`}>
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>
                          {room.callerName} → {room.calleeName}
                        </p>
                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase rounded bg-[#0284C7]/20 text-[#7DD3FC]">
                          {room.callMode} · {room.status}
                        </span>
                      </div>
                      <p className={`text-xs font-mono ${theme.textMuted}`}>Room ID: {room.id}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 12. Payments & Transactions */}
          {activeNav === 'payments' && (
            <AdminPaymentsSection
              theme={theme}
              payments={payments}
              onCreatePayment={handleCreatePayment}
              onUpdateStatus={handleUpdatePaymentStatus}
              onDeletePayment={async (id) => {
                await adminDeleteDoc('paymentRecords', id);
                flashNotice('Payment record deleted.');
                await loadAllAdminData();
              }}
            />
          )}

          {/* 13. Student Progress */}
          {activeNav === 'progress' && (
            <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
              <h2 className={`font-display text-xl font-semibold ${theme.textPrimary}`}>
                Student Learning Progress
              </h2>
              {students.length === 0 ? (
                <p className={`text-sm py-8 text-center ${theme.textMuted}`}>No learner progress records yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {students.map((st) => (
                    <div key={st.uid} className={`${theme.subCard} rounded-xl p-4 space-y-3`}>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className={`text-sm font-semibold ${theme.textPrimary}`}>{st.displayName}</p>
                          <p className={`text-xs ${theme.textMuted}`}>
                            {st.country} · {st.completedLessonsCount} lessons · Quiz {st.quizScore}%
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-[#5EEAD4]">
                          {st.certificateEarned ? 'Certified' : 'In Progress'}
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className={theme.textSecondary}>Swahili</span>
                            <span className="font-mono">{st.swahiliProgress}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#1E3350] overflow-hidden">
                            <div className="h-full bg-[#0284C7]" style={{ width: `${st.swahiliProgress}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className={theme.textSecondary}>English</span>
                            <span className="font-mono">{st.englishProgress}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#1E3350] overflow-hidden">
                            <div className="h-full bg-[#2DD4BF]" style={{ width: `${st.englishProgress}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 14. Certificates */}
          {activeNav === 'certificates' && (
            <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
                <h2 className={`font-display text-xl font-semibold ${theme.textPrimary}`}>
                  Graduation Certificates &amp; QR IDs
                </h2>
              </div>
              {students.length === 0 ? (
                <p className={`text-sm py-8 text-center ${theme.textMuted}`}>No student profiles found yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                    <thead>
                      <tr className={theme.tableHead}>
                        <th className="py-2.5 pr-3">Student</th>
                        <th className="py-2.5 pr-3">Joining Code</th>
                        <th className="py-2.5 pr-3">Quiz Score</th>
                        <th className="py-2.5 pr-3">Certificate Status</th>
                        <th className="py-2.5">Action</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${theme.border}`}>
                      {students.map((st) => (
                        <tr key={st.uid} className={theme.tableRowHover}>
                          <td className={`py-3 pr-3 font-semibold text-sm ${theme.textPrimary}`}>
                            {st.displayName}
                          </td>
                          <td className={`py-3 pr-3 font-mono ${theme.textSecondary}`}>
                            {st.joiningCode || 'Pending'}
                          </td>
                          <td className="py-3 pr-3 font-mono">{st.quizScore}%</td>
                          <td className="py-3 pr-3">
                            <span
                              className={`px-2 py-0.5 rounded font-mono uppercase text-[10px] font-semibold ${
                                st.certificateEarned
                                  ? 'bg-[#0D9488]/20 text-[#5EEAD4]'
                                  : 'bg-[#64748B]/20 text-[#CBD5E1]'
                              }`}
                            >
                              {st.certificateEarned ? 'Graduated' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() => void handleToggleCertificate(st)}
                              className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
                            >
                              {st.certificateEarned ? 'Revoke' : 'Grant Certificate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 15. Notifications */}
          {activeNav === 'notifications' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form onSubmit={handlePostAnnouncement} className={`xl:col-span-5 ${theme.card} rounded-2xl p-5 space-y-3.5 h-fit`}>
                <h2 className={`font-display text-lg font-semibold flex items-center gap-2 ${theme.textPrimary}`}>
                  <Megaphone className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>Post Campus Announcement</span>
                </h2>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Headline"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <textarea
                  rows={4}
                  required
                  maxLength={1000}
                  placeholder="Message for all students..."
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                >
                  Publish Notification
                </button>
              </form>

              <div className={`xl:col-span-7 ${theme.card} rounded-2xl p-5 space-y-4`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  Live Alerts &amp; Announcements
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className={`${theme.subCard} rounded-xl p-3`}>
                    <p className={theme.textMuted}>Open Enquiries</p>
                    <p className="font-mono text-xl font-semibold text-[#FBBF24]">{openEnquiriesCount}</p>
                  </div>
                  <div className={`${theme.subCard} rounded-xl p-3`}>
                    <p className={theme.textMuted}>Pending Payments</p>
                    <p className="font-mono text-xl font-semibold text-[#38BDF8]">{pendingPaymentsCount}</p>
                  </div>
                </div>
                {announcements.length === 0 ? (
                  <p className={`text-sm py-6 text-center ${theme.textMuted}`}>No announcements published yet.</p>
                ) : (
                  announcements.map((a) => (
                    <div key={a.id} className={`${theme.subCard} rounded-xl p-4 flex items-start justify-between gap-3`}>
                      <div>
                        <p className={`text-sm font-semibold ${theme.textPrimary}`}>{a.title}</p>
                        <p className={`text-xs mt-1 ${theme.textSecondary}`}>{a.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteDoc('announcements', a.id);
                          flashNotice('Announcement removed.');
                          await loadAllAdminData();
                        }}
                        className="p-1.5 text-[#94A3B8] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 16. Reports & Analytics */}
          {activeNav === 'reports' && (
            <AdminAnalyticsSection
              theme={theme}
              students={students}
              payments={payments}
              courses={courses}
              onlineClasses={onlineClasses}
              physicalClasses={physicalClasses}
              resources={resources}
              books={books}
              videos={videos}
              builtInBooksCount={LIBRARY_BOOKS.length}
              builtInVideosCount={VIDEO_LESSONS.length}
            />
          )}

          {/* 17. Website Management */}
          {activeNav === 'website' && (
            <form onSubmit={handleSaveSiteConfig} className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4 max-w-2xl`}>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#38BDF8]" aria-hidden="true" />
                <h2 className={`font-display text-xl font-semibold ${theme.textPrimary}`}>
                  Website Management
                </h2>
              </div>
              <p className={`text-xs ${theme.textMuted}`}>
                Edit academy branding, notice banner, contact email, and official NMB Bank payment details stored in Firestore.
              </p>
              <div className="space-y-3">
                <label className="block text-xs space-y-1">
                  <span className={theme.textSecondary}>Academy Name</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={siteConfig.academyName}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, academyName: e.target.value }))}
                    className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </label>
                <label className="block text-xs space-y-1">
                  <span className={theme.textSecondary}>Tagline</span>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={siteConfig.tagline}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, tagline: e.target.value }))}
                    className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </label>
                <label className="block text-xs space-y-1">
                  <span className={theme.textSecondary}>Optional Portal Banner Message</span>
                  <input
                    type="text"
                    maxLength={280}
                    placeholder="e.g. New January Zanzibar Cohort Open!"
                    value={siteConfig.bannerText || ''}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, bannerText: e.target.value }))}
                    className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </label>
                <label className="block text-xs space-y-1">
                  <span className={theme.textSecondary}>Support Email</span>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={siteConfig.supportEmail}
                    onChange={(e) => setSiteConfig((prev) => ({ ...prev, supportEmail: e.target.value }))}
                    className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block text-xs space-y-1">
                    <span className={theme.textSecondary}>NMB Account Name</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={siteConfig.nmbAccountName}
                      onChange={(e) => setSiteConfig((prev) => ({ ...prev, nmbAccountName: e.target.value }))}
                      className={`w-full px-3 py-2 text-sm rounded-lg ${theme.input}`}
                    />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className={theme.textSecondary}>NMB Account Number</span>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={siteConfig.nmbAccountNumber}
                      onChange={(e) => setSiteConfig((prev) => ({ ...prev, nmbAccountNumber: e.target.value }))}
                      className={`w-full px-3 py-2 text-sm font-mono rounded-lg ${theme.input}`}
                    />
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
              >
                Save Website Configuration
              </button>
            </form>
          )}

          {/* 18. Admin Settings */}
          {activeNav === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-4`}>
                <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                  Appearance &amp; Theme
                </h2>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Choose your default dashboard look. Dark Mode is enabled by default for comfortable
                  management across Zanzibar ocean-blue and navy surfaces.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setThemeMode('dark');
                      try { window.localStorage.setItem(THEME_STORAGE_KEY, 'dark'); } catch { /* ignore */ }
                    }}
                    className={`flex-1 py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${
                      theme.isDark
                        ? 'bg-[#0284C7] text-white border-[#38BDF8]'
                        : `${theme.subCard} ${theme.textPrimary}`
                    }`}
                  >
                    Dark Navy Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setThemeMode('light');
                      try { window.localStorage.setItem(THEME_STORAGE_KEY, 'light'); } catch { /* ignore */ }
                    }}
                    className={`flex-1 py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${
                      !theme.isDark
                        ? 'bg-[#0284C7] text-white border-[#0284C7]'
                        : `${theme.subCard} ${theme.textPrimary}`
                    }`}
                  >
                    Light Ocean Mode
                  </button>
                </div>
              </div>

              <div className={`${theme.card} rounded-2xl p-5 sm:p-6 space-y-3`}>
                <div className="flex items-center gap-2 text-[#5EEAD4]">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  <h2 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
                    Security &amp; RBAC Status
                  </h2>
                </div>
                <ul className={`text-xs space-y-2 ${theme.textSecondary}`}>
                  <li>• Verified Owner Access: <strong className="font-mono text-[#7DD3FC]">{ADMIN_EMAIL}</strong></li>
                  <li>• Payment Records: Strictly admin-only in Firestore rules</li>
                  <li>• Private Phone &amp; Email: Isolated in <span className="font-mono">studentPrivate</span></li>
                  <li>• AI Tutor Protection: Rate limiting, prompt-injection filtering &amp; origin CSRF checks active</li>
                </ul>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
