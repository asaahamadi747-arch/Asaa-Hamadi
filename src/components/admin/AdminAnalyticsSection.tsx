import { Download } from 'lucide-react';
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
import {
  buildCsvReport,
  computePaymentTotals,
  computeProgressBuckets,
} from '../../utils/adminAnalytics';
import type {
  CourseDoc,
  LearningResourceDoc,
  OnlineClassDoc,
  PaymentRecordDoc,
  PhysicalClassDoc,
  RemoteLibraryBookDoc,
  RemoteVideoLessonDoc,
  StudentProfileDoc,
} from '../../services/firebaseDb';
import { triggerCsvDownload, type AdminThemeTokens } from './adminTypes';

interface AdminAnalyticsSectionProps {
  theme: AdminThemeTokens;
  students: StudentProfileDoc[];
  payments: PaymentRecordDoc[];
  courses: CourseDoc[];
  onlineClasses: OnlineClassDoc[];
  physicalClasses: PhysicalClassDoc[];
  resources: LearningResourceDoc[];
  books: RemoteLibraryBookDoc[];
  videos: RemoteVideoLessonDoc[];
  builtInBooksCount: number;
  builtInVideosCount: number;
}

const PIE_COLORS = ['#0284C7', '#0D9488', '#38BDF8', '#F59E0B'];

export function AdminAnalyticsSection({
  theme,
  students,
  payments,
  courses,
  onlineClasses,
  physicalClasses,
  resources,
  books,
  videos,
  builtInBooksCount,
  builtInVideosCount,
}: AdminAnalyticsSectionProps) {
  const progressBuckets = computeProgressBuckets(students);
  const paymentTotals = computePaymentTotals(payments);

  const trackBreakdown = [
    { name: 'Swahili', value: students.filter((s) => s.learningTrack === 'Swahili').length },
    { name: 'English', value: students.filter((s) => s.learningTrack === 'English').length },
    { name: 'Both', value: students.filter((s) => s.learningTrack === 'Both').length },
  ].filter((d) => d.value > 0);

  const inventoryData = [
    { label: 'Courses', count: courses.length },
    { label: 'Online Cls', count: onlineClasses.length },
    { label: 'Physical Cls', count: physicalClasses.length },
    { label: 'Materials', count: resources.length },
    { label: 'Books', count: builtInBooksCount + books.length },
    { label: 'Videos', count: builtInVideosCount + videos.length },
  ];

  const handleExportStudents = () => {
    const csv = buildCsvReport(
      ['Name', 'Country', 'Joining Code', 'Role', 'Track', 'Level', 'Swahili %', 'English %', 'Lessons', 'Quiz %', 'Certificate'],
      students.map((s) => [
        s.displayName,
        s.country,
        s.joiningCode || '',
        s.role,
        s.learningTrack,
        s.level,
        s.swahiliProgress,
        s.englishProgress,
        s.completedLessonsCount,
        s.quizScore,
        s.certificateEarned ? 'Yes' : 'No',
      ])
    );
    triggerCsvDownload('asaa-students-analytics.csv', csv);
  };

  const handleExportRevenue = () => {
    const csv = buildCsvReport(
      ['Method', 'Total Records', 'Verified USD'],
      paymentTotals.byMethod.map((m) => [m.method, m.count, m.verifiedUsd])
    );
    triggerCsvDownload('asaa-revenue-by-method.csv', csv);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={`font-display text-xl font-semibold ${theme.textPrimary}`}>
            Reports &amp; Analytics
          </h2>
          <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
            Interactive performance visualizations computed directly from live Firestore records
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportStudents}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Students CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportRevenue}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${theme.subCard} ${theme.textPrimary}`}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Revenue CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${theme.card} rounded-2xl p-5`}>
          <h3 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
            Progress Quartiles (Swahili &amp; English Average)
          </h3>
          <div className="h-[260px] mt-4">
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
                <Bar dataKey="count" name="Students" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <h3 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
            Verified Revenue by Payment Method (USD)
          </h3>
          {paymentTotals.byMethod.length === 0 ? (
            <div className={`h-[260px] flex items-center justify-center text-sm ${theme.textMuted}`}>
              Record payments in the Payments &amp; Transactions section to see method analytics.
            </div>
          ) : (
            <div className="h-[260px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentTotals.byMethod} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.chartGrid} />
                  <XAxis dataKey="method" tick={{ fill: theme.chartTick, fontSize: 11 }} />
                  <YAxis tick={{ fill: theme.chartTick, fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      color: theme.tooltipText,
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="verifiedUsd" name="Verified USD" fill="#0284C7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <h3 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
            Platform Resource Inventory
          </h3>
          <div className="h-[260px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.chartGrid} />
                <XAxis dataKey="label" tick={{ fill: theme.chartTick, fontSize: 11 }} />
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
                <Bar dataKey="count" name="Total Items" fill="#38BDF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${theme.card} rounded-2xl p-5`}>
          <h3 className={`font-display text-base font-semibold ${theme.textPrimary}`}>
            Language Track Distribution
          </h3>
          {trackBreakdown.length === 0 ? (
            <div className={`h-[260px] flex items-center justify-center text-sm ${theme.textMuted}`}>
              No student track enrollments loaded yet.
            </div>
          ) : (
            <div className="h-[260px] mt-4 flex flex-col items-center">
              <ResponsiveContainer width="100%" height="84%">
                <PieChart>
                  <Pie
                    data={trackBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {trackBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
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
                {trackBreakdown.map((entry, idx) => (
                  <span key={entry.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className={theme.textSecondary}>
                      {entry.name}: <strong>{entry.value}</strong>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
