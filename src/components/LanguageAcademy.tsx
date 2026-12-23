import {
  Award,
  CheckCircle2,
  Languages,
  MessageCircle,
  PhoneCall,
  RotateCcw,
  ShieldCheck,
  Video,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  ACADEMY_QUIZ_QUESTIONS,
  gradeQuizAttempt,
} from '../data/academyAndVideos';
import { speakSwahiliPhrase } from './ZanzibarAttractions';

interface LanguageAcademyProps {
  onStartRegistration: () => void;
  onOpenCommunity?: () => void;
  onOpenCalls?: () => void;
  onOpenDashboard?: () => void;
  completedTrackIds?: string[];
  onToggleTrackCompleted?: (trackId: string) => void;
  onQuizCompleted?: (percentage: number, passed: boolean) => void;
}

const BILINGUAL_TRACKS = [
  {
    id: 'swahili-track',
    badge: 'Kiswahili · All Levels',
    title: 'Learn Swahili (Complete Beginner → Advanced)',
    description:
      'Build real speaking confidence from day one—starting with coastal greetings, polite tone, market shopping, ngeli grammar classes, and conversational fluency for travel, work, and community life.',
    drills: [
      { sw: 'Habari za leo? — Nzuri sana!', en: 'How are things today? — Very good!' },
      { sw: 'Ninapenda kujifunza Kiswahili.', en: 'I love learning Swahili.' },
      { sw: 'Tafadhali sema polepole kidogo.', en: 'Please speak a little more slowly.' },
    ],
  },
  {
    id: 'english-track',
    badge: 'English · Global Communication',
    title: 'Learn English (Complete Beginner → Advanced)',
    description:
      'Designed especially for Swahili-speaking and international learners strengthening everyday spoken English, travel hospitality phrasing, workplace communication, and clear pronunciation.',
    drills: [
      { sw: 'Welcome to Zanzibar! How was your journey?', en: 'Karibu Zanzibar! Safari yako ilikuwaje?' },
      { sw: 'Could we schedule our next lesson tomorrow?', en: 'Tunaweza kupanga somo lijalo kesho?' },
      { sw: 'I am practicing clear English pronunciation.', en: 'Ninafanya mazoezi ya matamshi safi ya Kiingereza.' },
    ],
  },
];

export function LanguageAcademy({
  onStartRegistration,
  onOpenCommunity,
  onOpenCalls,
  onOpenDashboard,
  completedTrackIds = [],
  onToggleTrackCompleted,
  onQuizCompleted,
}: LanguageAcademyProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedResult, setSubmittedResult] = useState<ReturnType<typeof gradeQuizAttempt> | null>(
    null
  );
  const [studentCertName, setStudentCertName] = useState('');

  const handleGradeQuiz = () => {
    const result = gradeQuizAttempt(answers);
    setSubmittedResult(result);
    onQuizCompleted?.(result.percentage, result.passed);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setSubmittedResult(null);
  };

  return (
    <div id="language-academy">
      {/* Swahili & English Bilingual Tracks */}
      <section className="scroll-mt-20 border-t border-[#D4E8EC] bg-white py-14 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
                Bilingual Academy · Swahili &amp; English
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.45rem)] font-semibold tracking-tight text-[#0F242B]">
                Master Both Swahili and English Together
              </h2>
              <p className="mt-2.5 text-base text-[#3A545D] leading-relaxed">
                Whether you are an international visitor preparing for Zanzibar or an East African
                student mastering English for global work, practice active dialogues side by side.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartRegistration}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              <Languages className="w-4 h-4" aria-hidden="true" />
              <span>Enroll in Live Classes</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {BILINGUAL_TRACKS.map((track) => (
              <article
                key={track.id}
                className="border border-[#D4E8EC] bg-[#F4FAFB] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-5"
              >
                <div>
                  <p className="text-xs font-semibold text-[#0D9488]">{track.badge}</p>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#0F242B]">
                    {track.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#3A545D] leading-relaxed">
                    {track.description}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#0369A1]">
                    Interactive Speaking Practice
                  </p>
                  {track.drills.map((drill) => (
                    <div
                      key={drill.sw}
                      className="bg-white border border-[#D4E8EC] rounded-lg p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F242B]">{drill.sw}</p>
                        <p className="text-xs text-[#4D6973] mt-0.5">{drill.en}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakSwahiliPhrase(drill.sw.split('—')[0])}
                        aria-label={`Pronounce: ${drill.sw}`}
                        className="w-9 h-9 rounded-lg border border-[#D4E8EC] bg-[#F4FAFB] text-[#0369A1] hover:bg-[#ECFEFF] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  {onToggleTrackCompleted && (
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleTrackCompleted(track.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                          completedTrackIds.includes(track.id)
                            ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                            : 'bg-white border-[#B8DCE6] text-[#0369A1] hover:bg-[#ECFEFF]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {completedTrackIds.includes(track.id)
                            ? 'Track Completed'
                            : 'Mark Track Practiced'}
                        </span>
                      </button>
                      {onOpenDashboard && (
                        <button
                          type="button"
                          onClick={onOpenDashboard}
                          className="text-xs font-semibold text-[#0369A1] hover:underline cursor-pointer"
                        >
                          View Progress % →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Examinations, Quizzes & Completion Certificate */}
          <div className="mt-12 border border-[#D4E8EC] bg-[#F4FAFB] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D4E8EC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                  Progress Check &amp; Certification
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#0F242B]">
                  Bilingual Placement Quiz &amp; Completion Certificate
                </h3>
              </div>
              <div className="w-full sm:w-64">
                <label
                  htmlFor="studentCertName"
                  className="block text-xs font-medium text-[#3A545D]"
                >
                  Your Name for Certificate Preview
                </label>
                <input
                  id="studentCertName"
                  type="text"
                  value={studentCertName}
                  onChange={(e) => setStudentCertName(e.target.value)}
                  placeholder="e.g. Amina Hassan"
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border border-[#B8DCE6] rounded-lg focus:outline-2 focus:outline-[#0369A1]"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {ACADEMY_QUIZ_QUESTIONS.map((question, idx) => (
                <fieldset
                  key={question.id}
                  className="bg-white border border-[#D4E8EC] rounded-xl p-5"
                >
                  <legend className="text-xs font-semibold text-[#0D9488]">
                    Question {idx + 1} · {question.track} ({question.level})
                  </legend>
                  <p className="mt-1.5 text-sm font-semibold text-[#0F242B]">{question.prompt}</p>
                  <div className="mt-3 space-y-2">
                    {question.options.map((opt, optIdx) => {
                      const selected = answers[question.id] === optIdx;
                      const isCorrectOption = submittedResult && question.correctIndex === optIdx;
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition-colors ${
                            isCorrectOption
                              ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F242B] font-medium'
                              : selected
                              ? 'border-[#0369A1] bg-[#ECFEFF] text-[#0F242B] font-medium'
                              : 'border-[#E2EEF0] bg-[#F8FCFD] text-[#3A545D]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            checked={selected}
                            onChange={() =>
                              setAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                            }
                            className="accent-[#0369A1]"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {submittedResult && (
                    <p className="mt-2.5 text-xs text-[#3A545D] bg-[#F4FAFB] p-2.5 rounded-lg">
                      {question.explanation}
                    </p>
                  )}
                </fieldset>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleGradeQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer min-h-[42px]"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Check Answers &amp; Certificate</span>
              </button>
              {submittedResult && (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer min-h-[42px]"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Retake Quiz</span>
                </button>
              )}
            </div>

            {submittedResult && (
              <div
                data-testid="quiz-result-panel"
                className={`mt-6 rounded-xl border p-6 ${
                  submittedResult.passed
                    ? 'bg-white border-[#0D9488]'
                    : 'bg-white border-[#B8DCE6]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        submittedResult.passed
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-[#0369A1] text-white'
                      }`}
                    >
                      <Award className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#0369A1]">
                        Score: {submittedResult.score} / {submittedResult.total} (
                        {submittedResult.percentage}%)
                      </p>
                      <h4 className="font-display text-xl font-semibold text-[#0F242B]">
                        {submittedResult.certificateTitle}
                      </h4>
                      {submittedResult.passed && (
                        <p className="mt-1 text-sm text-[#3A545D]">
                          Awarded to{' '}
                          <strong className="text-[#0F242B]">
                            {studentCertName.trim() || 'International Learner'}
                          </strong>{' '}
                          · Learn Swahili With Asaa Academy, Zanzibar.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Community, Calling & Admin Hub Readiness */}
      <section
        id="community-hub"
        className="scroll-mt-20 border-t border-[#D4E8EC] bg-[#0A4A63] text-white py-14"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
              Student Accounts · Real-Time Chat · Voice &amp; Video Calls
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              Connect Worldwide Without Sharing Private Phone Numbers
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#D7EFF3] leading-relaxed max-w-2xl">
              Create your student profile, join 1:1 &amp; international practice group chats with
              voice notes and photo sharing, start live in-app voice and video calls without sharing
              phone numbers, or access the Owner Admin Dashboard.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#E5F7F9]">
              <button
                type="button"
                onClick={onOpenCommunity}
                className="text-left p-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#5EEAD4] mb-1.5" aria-hidden="true" />
                <p className="font-semibold">Global Group &amp; 1:1 Chat</p>
                <p className="mt-0.5 text-white/80">Text, photos &amp; practice voice notes.</p>
              </button>
              <button
                type="button"
                onClick={onOpenCalls}
                className="text-left p-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-[#5EEAD4] mb-1.5" aria-hidden="true" />
                <p className="font-semibold">Private Voice &amp; Video</p>
                <p className="mt-0.5 text-white/80">Live calls directly inside the platform.</p>
              </button>
              <button
                type="button"
                onClick={onOpenCommunity}
                className="text-left p-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#5EEAD4] mb-1.5" aria-hidden="true" />
                <p className="font-semibold">Student Profiles &amp; Support</p>
                <p className="mt-0.5 text-white/80">Track progress &amp; message Admin.</p>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-[#0F242B] rounded-xl p-6 border border-[#D4E8EC]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
              <Video className="w-4 h-4" aria-hidden="true" />
              <span>Interactive Global Campus</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-semibold">
              Start Learning with Ustadh Asaa
            </h3>
            <p className="mt-2 text-sm text-[#3A545D] leading-relaxed">
              Open our real-time Community Chat &amp; Calling studio right now, or submit the
              11-section registration form to schedule your live package.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              {onOpenCommunity && (
                <button
                  type="button"
                  onClick={onOpenCommunity}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                >
                  Open Community &amp; Chat
                </button>
              )}
              <button
                type="button"
                onClick={onStartRegistration}
                className="px-4 py-2.5 text-sm font-semibold text-[#0369A1] bg-[#F4FAFB] border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
              >
                Register Class
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
