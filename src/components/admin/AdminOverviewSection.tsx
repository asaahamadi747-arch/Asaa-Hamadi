import {
  Award,
  BookOpen,
  Check,
  Copy,
  CreditCard,
  GraduationCap,
  Landmark,
  MailOpen,
  Plus,
  Users,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OFFICIAL_NMB_BANK_ACCOUNT } from '../../utils/formSchema';
import { computePaymentTotals, computeProgressBuckets } from '../../utils/adminAnalytics';
import type {
  CourseDoc,
  PaymentRecordDoc,
  RemoteLibraryBookDoc,
  RemoteVideoLessonDoc,
  StudentEnquiryDoc,
  StudentProfileDoc,
} from '../../services/firebaseDb';
import type { AdminNavId, AdminThemeTokens } from './adminTypes';

interface AdminOverviewSectionProps {
  theme: AdminThemeTokens;
  students: StudentProfileDoc[];
  courses: CourseDoc[];
  booksCount: number;
  videosCount: number;
  remoteBooks: RemoteLibraryBookDoc[];
  remoteVideos: RemoteVideoLessonDoc[];
  enquiries: StudentEnquiryDoc[];
  payments: PaymentRecordDoc[];
  onNavigate: (id: AdminNavId) => void;
  onSeedStarterCourses: () => void;
  seedingCourses: boolean;
}

const TRACK_COLORS = ['#0284C7', '#0D9488', '#38BDF8'];

export function AdminOverviewSection({
  theme,
  students,
  courses,
  booksCount,
  videosCount,
  remoteBooks,
  remoteVideos,
  enquiries,
  payments,
  onNavigate,
  onSeedStarterCourses,
  seedingCourses,
}: AdminOverviewSectionProps) {
  const [copiedAcc, setCopiedAcc] = useState(false);

  const paymentTotals = computePaymentTotals(payments);
  const progressBuckets = computeProgressBuckets(students);
  const openEnquiries = enquiries.filter((e) => e.status === 'open');
  const certifiedCount = students.filter((s) => s.certificateEarned).length;
  const teacherCount = students.filter((s) => s.role === 'teacher').length;

  const trackData = [
    { name: 'Swahili', value: students.filter((s) => s.learningTrack === 'Swahili').length },
    { name: 'English', value: students.filter((s) => s.learningTrack === 'English').length },
    { name: 'Both Tracks', value: students.filter((s) => s.learningTrack === 'Both').length },
  ].filter((d) => d.value > 0);

  const handleCopyNmb = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_NMB_BANK_ACCOUNT.accountNumber);
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      // ignore iframe clipboard restriction
    }
  };

  return (
    <div className="space-y-6">
      {/* Zanzibar Heritage Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E3B61] min-h-[190px] flex items-end">
        <img
          src="/assets/aistudio/2567041538394bf1bf7e4506db8a8359_ce7ffb03.webp"
          alt="Traditional wooden Zanzibar dhows anchored on turquoise Indian Ocean waters"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07111F]/95 via-[#0B1E36]/80 to-[#07111F]/35" />
        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5EEAD4]">
              Learn Swahili With Asaa · Executive Command Centre
            </p>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-white">
              Karibu, Ustadh Asaa
            </h1>
            <p className="mt-1.5 text-sm text-[#D7E8F5] max-w-xl">
              Real-time overview of students, teachers, Zanzibar courses, digital library books,
              video lessons, enquiries, and verified NMB Bank payments.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Manage Courses</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('payments')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1628] bg-[#5EEAD4] hover:bg-[#2DD4BF] rounded-lg transition-colors cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Verify Payments</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className={`${theme.card} rounded-2xl p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>Registered Learners</p>
              <p className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${theme.textPrimary}`}>
                {students.length}
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                {teacherCount} teacher{teacherCount === 1 ? '' : 's'} · {certifiedCount} certified
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0284C7]/15 text-[#38BDF8] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>Verified Revenue (USD)</p>
              <p className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${theme.textPrimary}`}>
                ${paymentTotals.verifiedUsd.toLocaleString()}
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                TZS {paymentTotals.verifiedTzs.toLocaleString()} · {paymentTotals.pendingCount} pending
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0D9488]/15 text-[#5EEAD4] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>Active Courses</p>
              <p className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${theme.textPrimary}`}>
                {courses.length}
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                {courses.length === 0 ? 'Starter 6 courses ready to load' : 'Published in Firestore'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#6366F1]/15 text-[#818CF8] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>Digital Library Books</p>
              <p className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${theme.textPrimary}`}>
                {booksCount + remoteBooks.length}
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                {booksCount} built-in · {remoteBooks.length} admin uploads
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0EA5E9]/15 text-[#38BDF8] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>Video Lessons</p>
              <p className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${theme.textPrimary}`}>
                {videosCount + remoteVideos.length}
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                {videosCount} built-in · {remoteVideos.length} admin uploads
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#14B8A6]/15 text-[#2DD4BF] flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={`text-xs font-medium ${theme.textMuted}`}>Open Enquiries</p>
              <p className={`mt-1.5 font-mono text-3xl font-semibold tabular-nums ${theme.textPrimary}`}>
                {openEnquiries.length}
              </p>
              <p className={`mt-1 text-xs ${theme.textSecondary}`}>
                {enquiries.length} total conversations
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/15 text-[#FBBF24] flex items-center justify-center shrink-0">
              <MailOpen className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Starter Courses prompt if empty */}
      {courses.length === 0 && (
        <div className={`${theme.subCard} rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
          <div>
            <p className={`text-sm font-semibold ${theme.textPrimary}`}>
              Load the 6 Core Swahili Courses into Firestore
            </p>
            <p className={`text-xs mt-1 ${theme.textSecondary}`}>
              Add Beginner, Intermediate, Advanced, Conversational, Swahili Grammar, and Professional
              Swahili courses in one click.
            </p>
          </div>
          <button
            type="button"
            disabled={seedingCourses}
            onClick={onSeedStarterCourses}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-lg cursor-pointer shrink-0"
          >
            {seedingCourses ? 'Loading Courses...' : 'Load Starter 6 Swahili Courses'}
          </button>
        </div>
      )}

      {/* Interactive Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`lg:col-span-7 ${theme.card} rounded-2xl p-5`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
                Student Progress Distribution
              </h2>
              <p className={`text-xs ${theme.textMuted}`}>
                Combined Swahili &amp; English average completion quartiles
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-[#38BDF8] hover:underline cursor-pointer"
            >
              Full Reports
            </button>
          </div>
          {students.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-[#7A97B2]">
              Progress distribution will populate as students sign in and complete lessons.
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressBuckets} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.chartGrid} />
                  <XAxis dataKey="range" tick={{ fill: theme.chartTick, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: theme.chartTick, fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      color: theme.tooltipText,
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Students" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`lg:col-span-5 ${theme.card} rounded-2xl p-5`}>
          <h2 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
            Learning Tracks Split
          </h2>
          <p className={`text-xs mb-4 ${theme.textMuted}`}>
            Enrolled track choices across your community
          </p>
          {trackData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-[#7A97B2]">
              No student track records loaded yet.
            </div>
          ) : (
            <div className="h-[240px] w-full flex flex-col items-center">
              <ResponsiveContainer width="100%" height="82%">
                <PieChart>
                  <Pie
                    data={trackData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {trackData.map((entry, idx) => (
                      <Cell key={entry.name} fill={TRACK_COLORS[idx % TRACK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      color: theme.tooltipText,
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 text-xs">
                {trackData.map((d, idx) => (
                  <span key={d.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: TRACK_COLORS[idx % TRACK_COLORS.length] }}
                    />
                    <span className={theme.textSecondary}>
                      {d.name}: <strong>{d.value}</strong>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Official NMB Bank Snapshot & Recent Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`lg:col-span-5 ${theme.card} rounded-2xl p-5 flex flex-col justify-between gap-4`}>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#5EEAD4]">
              <Landmark className="w-5 h-5" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.1em]">
                Official Tuition Account
              </p>
            </div>
            <h3 className={`font-display text-lg font-semibold ${theme.textPrimary}`}>
              {OFFICIAL_NMB_BANK_ACCOUNT.bankName} ({OFFICIAL_NMB_BANK_ACCOUNT.country})
            </h3>
            <div className={`${theme.subCard} rounded-xl p-4 space-y-2 text-sm`}>
              <div className="flex justify-between gap-2">
                <span className={theme.textMuted}>Account Name</span>
                <span className={`font-semibold ${theme.textPrimary}`}>
                  {OFFICIAL_NMB_BANK_ACCOUNT.accountName}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className={theme.textMuted}>Account Number</span>
                <span className={`font-mono font-semibold text-[#38BDF8]`}>
                  {OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyNmb}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
            >
              {copiedAcc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAcc ? 'Copied' : 'Copy Account No.'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('payments')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
            >
              Open Payment Ledger
            </button>
          </div>
        </div>

        <div className={`lg:col-span-7 ${theme.card} rounded-2xl p-5 space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
              Recent Student Enquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="text-xs font-semibold text-[#38BDF8] hover:underline cursor-pointer"
            >
              Open Inbox
            </button>
          </div>
          {enquiries.length === 0 ? (
            <p className={`text-sm py-6 text-center ${theme.textMuted}`}>
              No enquiries yet. Messages from Ask Asaa will appear here automatically.
            </p>
          ) : (
            <div className="space-y-2.5">
              {enquiries.slice(0, 4).map((enq) => (
                <div
                  key={enq.id}
                  className={`${theme.subCard} rounded-xl p-3.5 flex items-start justify-between gap-3`}
                >
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${theme.textPrimary}`}>
                      {enq.subject}
                    </p>
                    <p className={`text-xs mt-0.5 line-clamp-1 ${theme.textSecondary}`}>
                      {enq.studentName} · {enq.message}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-mono font-semibold uppercase rounded-md shrink-0 ${
                      enq.status === 'open'
                        ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                        : 'bg-[#0D9488]/20 text-[#5EEAD4]'
                    }`}
                  >
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Jump Strip */}
      <div className={`${theme.card} rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3`}>
        <div className="flex items-center gap-2 text-xs">
          <Award className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
          <span className={theme.textSecondary}>
            All management views sync directly with your protected Firestore database.
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
          >
            Students
          </button>
          <button
            type="button"
            onClick={() => onNavigate('books')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
          >
            Books
          </button>
          <button
            type="button"
            onClick={() => onNavigate('videos')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
          >
            Videos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('website')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
          >
            Website Settings
          </button>
        </div>
      </div>
    </div>
  );
}
