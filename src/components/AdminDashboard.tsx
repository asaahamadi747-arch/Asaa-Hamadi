import {
  BookPlus,
  CalendarPlus,
  CheckCircle2,
  MailCheck,
  Megaphone,
  ShieldCheck,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { LIBRARY_GENRES } from '../data/digitalLibrary';
import { VIDEO_CATEGORIES } from '../data/academyAndVideos';
import {
  AnnouncementDoc,
  LearningTrack,
  OnlineClassDoc,
  RemoteLibraryBookDoc,
  RemoteVideoLessonDoc,
  StudentEnquiryDoc,
  StudentProfileDoc,
  adminCreateAnnouncement,
  adminCreateLibraryBook,
  adminCreateOnlineClass,
  adminCreateVideoLesson,
  adminDeleteDoc,
  adminFetchAllEnquiries,
  adminFetchAllStudents,
  adminReplyToEnquiry,
  adminUpdateStudentRole,
  fetchPublishedAnnouncements,
  fetchPublishedBooks,
  fetchPublishedOnlineClasses,
  fetchPublishedVideos,
  isOwnerAdminUser,
} from '../services/firebaseDb';

interface AdminDashboardProps {
  user: User | null;
  onContentChanged?: () => void;
}

type AdminSectionTab = 'students' | 'books' | 'videos' | 'classes' | 'enquiries';

export function AdminDashboard({ user, onContentChanged }: AdminDashboardProps) {
  const isAuthorizedAdmin = isOwnerAdminUser(user);
  const [tab, setTab] = useState<AdminSectionTab>('students');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Admin datasets
  const [students, setStudents] = useState<StudentProfileDoc[]>([]);
  const [books, setBooks] = useState<RemoteLibraryBookDoc[]>([]);
  const [videos, setVideos] = useState<RemoteVideoLessonDoc[]>([]);
  const [classes, setClasses] = useState<OnlineClassDoc[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDoc[]>([]);
  const [enquiries, setEnquiries] = useState<StudentEnquiryDoc[]>([]);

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

  // Class & Announcement forms
  const [clsTitle, setClsTitle] = useState('');
  const [clsTeacher, setClsTeacher] = useState('Ustadh Asaa');
  const [clsLang, setClsLang] = useState<LearningTrack>('Swahili');
  const [clsLevel, setClsLevel] = useState('Beginner');
  const [clsSchedule, setClsSchedule] = useState('');
  const [clsPlatform, setClsPlatform] = useState('In-Platform Video Call / Google Meet');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  // Reply draft per enquiry
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadAllAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    try {
      const [s, b, v, c, a, e] = await Promise.all([
        adminFetchAllStudents(),
        fetchPublishedBooks(),
        fetchPublishedVideos(),
        fetchPublishedOnlineClasses(),
        fetchPublishedAnnouncements(),
        adminFetchAllEnquiries(),
      ]);
      setStudents(s);
      setBooks(b);
      setVideos(v);
      setClasses(c);
      setAnnouncements(a);
      setEnquiries(e);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load admin records.');
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  if (!isAuthorizedAdmin || !user) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#D4E8EC] rounded-2xl p-8 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-[#0369A1] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-[#0F242B]">
            Owner Admin Dashboard Restricted
          </h1>
          <p className="text-sm text-[#3A545D] max-w-lg mx-auto">
            This management area is restricted strictly to the Academy Owner{' '}
            <span className="font-mono text-xs text-[#0369A1]">asaahamadi747@gmail.com</span>.
          </p>
        </div>
      </section>
    );
  }

  const handleRoleToggle = async (student: StudentProfileDoc) => {
    const nextRole = student.role === 'teacher' ? 'student' : 'teacher';
    await adminUpdateStudentRole(student.uid, nextRole);
    setNotice(`Updated ${student.displayName} role to ${nextRole}.`);
    await loadAllAdminData();
  };

  const handlePublishBook = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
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
      setNotice('Book published directly to the Digital Library.');
      await loadAllAdminData();
      onContentChanged?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload book.');
    }
  };

  const handlePublishVideo = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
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
      setNotice('Video lesson published to the Educational Video Centre.');
      await loadAllAdminData();
      onContentChanged?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload video lesson.');
    }
  };

  const handleCreateClass = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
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
      setNotice('Online class schedule published.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to schedule class.');
    }
  };

  const handlePostAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await adminCreateAnnouncement(user.uid, annTitle, annBody);
      setAnnTitle('');
      setAnnBody('');
      setNotice('Announcement posted across the student campus.');
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to post announcement.');
    }
  };

  const handleReplyEnquiry = async (enquiryId: string) => {
    const reply = replyDrafts[enquiryId]?.trim();
    if (!reply) return;
    await adminReplyToEnquiry(enquiryId, reply);
    setReplyDrafts((prev) => ({ ...prev, [enquiryId]: '' }));
    setNotice('Reply sent to student.');
    await loadAllAdminData();
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-[#0A4A63] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
            Owner Admin Dashboard · {user.email}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
            Manage Students, Library Books, Videos, Classes &amp; Enquiries
          </h1>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          <div className="px-3 py-2 rounded-lg bg-white/10">
            <p className="font-mono text-lg font-semibold tabular-nums">{students.length}</p>
            <p className="text-white/80">Users</p>
          </div>
          <div className="px-3 py-2 rounded-lg bg-white/10">
            <p className="font-mono text-lg font-semibold tabular-nums">
              {books.length + videos.length}
            </p>
            <p className="text-white/80">Uploads</p>
          </div>
          <div className="px-3 py-2 rounded-lg bg-white/10">
            <p className="font-mono text-lg font-semibold tabular-nums">
              {enquiries.filter((e) => e.status === 'open').length}
            </p>
            <p className="text-white/80">Open Enquiries</p>
          </div>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#F0FDFA] border border-[#5EEAD4] text-sm text-[#0F766E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-sm text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#D4E8EC] pb-3">
        {(
          [
            { id: 'students', label: `Students & Teachers (${students.length})`, icon: Users },
            { id: 'books', label: `Books (${books.length})`, icon: BookPlus },
            { id: 'videos', label: `Videos (${videos.length})`, icon: Video },
            { id: 'classes', label: `Classes & Announcements`, icon: CalendarPlus },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: MailCheck },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer ${
                active
                  ? 'bg-[#0369A1] text-white'
                  : 'bg-white border border-[#D4E8EC] text-[#3A545D] hover:text-[#0369A1]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Students & Teachers */}
      {tab === 'students' && (
        <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#0F242B]">
            Registered Students &amp; Teachers
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#D4E8EC] text-xs text-[#4D6973]">
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Country</th>
                  <th className="py-2.5 pr-4">Track / Level</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5">Manage Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F2F4]">
                {students.map((st) => (
                  <tr key={st.uid}>
                    <td className="py-3 pr-4 font-semibold text-[#0F242B]">{st.displayName}</td>
                    <td className="py-3 pr-4 text-[#3A545D]">{st.country}</td>
                    <td className="py-3 pr-4 text-xs text-[#4D6973]">
                      {st.learningTrack} · {st.level}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-[#0D9488]">{st.role}</td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => handleRoleToggle(st)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#0369A1] bg-[#F4FAFB] border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
                      >
                        {st.role === 'teacher' ? 'Set as Student' : 'Promote to Teacher'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Library Books */}
      {tab === 'books' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishBook}
            className="lg:col-span-6 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#0F242B]">
              Upload Book to Digital Library
            </h2>
            <input
              type="text"
              required
              maxLength={120}
              placeholder="Book Title"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <input
              type="text"
              required
              maxLength={160}
              placeholder="Subtitle (e.g. Ngonjera ya Mazungumzo)"
              value={bookSubtitle}
              onChange={(e) => setBookSubtitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={bookGenre}
                onChange={(e) => setBookGenre(e.target.value)}
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
              >
                {LIBRARY_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={bookLang}
                onChange={(e) =>
                  setBookLang(e.target.value as 'Swahili' | 'English' | 'Bilingual')
                }
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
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
                  setBookLevel(
                    e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'
                  )
                }
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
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
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
            </div>
            <textarea
              rows={2}
              required
              maxLength={600}
              placeholder="Short summary..."
              value={bookSummary}
              onChange={(e) => setBookSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <textarea
              rows={5}
              required
              maxLength={12000}
              placeholder="Full reading text / chapters..."
              value={bookBody}
              onChange={(e) => setBookBody(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
            >
              Publish Book
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#0F242B]">
              Uploaded Library Books ({books.length})
            </h2>
            {books.length === 0 ? (
              <p className="text-sm text-[#4D6973]">No custom admin books uploaded yet.</p>
            ) : (
              books.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#0D9488]">
                      {b.genre} · {b.level}
                    </p>
                    <p className="text-sm font-semibold text-[#0F242B]">{b.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteDoc('libraryBooks', b.id);
                      await loadAllAdminData();
                      onContentChanged?.();
                    }}
                    aria-label={`Delete book ${b.title}`}
                    className="p-2 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Video Lessons */}
      {tab === 'videos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishVideo}
            className="lg:col-span-6 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#0F242B]">
              Add Lesson to Video Centre
            </h2>
            <input
              type="text"
              required
              maxLength={140}
              placeholder="Video Lesson Title"
              value={vidTitle}
              onChange={(e) => setVidTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={vidCategory}
                onChange={(e) => setVidCategory(e.target.value)}
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
              >
                {VIDEO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={vidLang}
                onChange={(e) =>
                  setVidLang(e.target.value as 'Swahili' | 'English' | 'Bilingual')
                }
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
              >
                <option value="Swahili">Swahili</option>
                <option value="English">English</option>
                <option value="Bilingual">Bilingual</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={vidLevel}
                onChange={(e) =>
                  setVidLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                }
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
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
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
              <input
                type="text"
                required
                maxLength={80}
                placeholder="Instructor"
                value={vidInstructor}
                onChange={(e) => setVidInstructor(e.target.value)}
                className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
            </div>
            <input
              type="url"
              maxLength={500}
              placeholder="Optional video link (MP4 or YouTube URL)"
              value={vidUrl}
              onChange={(e) => setVidUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <textarea
              rows={2}
              required
              maxLength={600}
              placeholder="Lesson summary..."
              value={vidSummary}
              onChange={(e) => setVidSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <input
              type="text"
              required
              maxLength={400}
              placeholder="Speaking & voice-note exercise..."
              value={vidExercise}
              onChange={(e) => setVidExercise(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
            />
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
            >
              Publish Video Lesson
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#0F242B]">
              Uploaded Video Lessons ({videos.length})
            </h2>
            {videos.length === 0 ? (
              <p className="text-sm text-[#4D6973]">No custom admin videos uploaded yet.</p>
            ) : (
              videos.map((v) => (
                <div
                  key={v.id}
                  className="p-3.5 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#0D9488]">
                      {v.category} · {v.duration}
                    </p>
                    <p className="text-sm font-semibold text-[#0F242B]">{v.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteDoc('videoLessons', v.id);
                      await loadAllAdminData();
                      onContentChanged?.();
                    }}
                    aria-label={`Delete video ${v.title}`}
                    className="p-2 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Classes & Announcements */}
      {tab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0F242B]">
              Schedule Online or Zanzibar Class
            </h2>
            <form onSubmit={handleCreateClass} className="space-y-3">
              <input
                type="text"
                required
                maxLength={120}
                placeholder="Class Title (e.g. Conversational Swahili Cohort)"
                value={clsTitle}
                onChange={(e) => setClsTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Teacher Name"
                  value={clsTeacher}
                  onChange={(e) => setClsTeacher(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
                />
                <select
                  value={clsLang}
                  onChange={(e) => setClsLang(e.target.value as LearningTrack)}
                  className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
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
                  placeholder="Level (e.g. Beginner)"
                  value={clsLevel}
                  onChange={(e) => setClsLevel(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
                />
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Schedule (e.g. Mon & Wed 17:00 EAT)"
                  value={clsSchedule}
                  onChange={(e) => setClsSchedule(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
                />
              </div>
              <input
                type="text"
                required
                maxLength={60}
                placeholder="Platform"
                value={clsPlatform}
                onChange={(e) => setClsPlatform(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
              >
                Publish Class Schedule
              </button>
            </form>
            <div className="pt-3 border-t border-[#E6F2F4] space-y-2">
              {classes.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-[#F4FAFB] border border-[#D4E8EC] flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F242B]">{c.title}</p>
                    <p className="text-xs text-[#4D6973]">
                      {c.teacherName} · {c.scheduleLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteDoc('onlineClasses', c.id);
                      await loadAllAdminData();
                    }}
                    className="p-1.5 text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0F242B] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
              <span>Post Platform Announcement</span>
            </h2>
            <form onSubmit={handlePostAnnouncement} className="space-y-3">
              <input
                type="text"
                required
                maxLength={120}
                placeholder="Announcement Headline"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
              <textarea
                rows={4}
                required
                maxLength={1000}
                placeholder="Write announcement for all students..."
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
              >
                Post Announcement
              </button>
            </form>
            <div className="pt-3 border-t border-[#E6F2F4] space-y-2">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-lg bg-[#F4FAFB] border border-[#D4E8EC] flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F242B]">{a.title}</p>
                    <p className="text-xs text-[#4D6973]">{a.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminDeleteDoc('announcements', a.id);
                      await loadAllAdminData();
                    }}
                    className="p-1.5 text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Student Enquiries */}
      {tab === 'enquiries' && (
        <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#0F242B]">
            Student Enquiries Inbox
          </h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-[#4D6973]">No student enquiries yet.</p>
          ) : (
            <div className="space-y-4">
              {enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="p-4 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F242B]">
                      {enq.subject} ·{' '}
                      <span className="font-normal text-[#3A545D]">{enq.studentName}</span>
                    </p>
                    <span className="text-xs font-mono uppercase text-[#0D9488]">{enq.status}</span>
                  </div>
                  <p className="text-sm text-[#3A545D]">{enq.message}</p>
                  {enq.adminReply ? (
                    <div className="p-3 rounded-lg bg-white border border-[#B8DCE6] text-xs text-[#0F242B]">
                      <strong>Your Reply:</strong> {enq.adminReply}
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={1200}
                        placeholder="Write reply to student..."
                        value={replyDrafts[enq.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                        }
                        className="flex-1 px-3 py-2 text-sm bg-white border border-[#B8DCE6] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handleReplyEnquiry(enq.id)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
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
    </section>
  );
}
