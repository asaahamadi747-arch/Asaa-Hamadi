import {
  CheckCircle2,
  Clock,
  LogIn,
  MessageCircleQuestion,
  PhoneCall,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { FormEvent, useEffect, useState } from 'react';
import {
  StudentEnquiryDoc,
  StudentProfileDoc,
  adminReplyToEnquiry,
  isOwnerAdminUser,
  signInStudentWithGoogle,
  submitStudentEnquiry,
  subscribeAllEnquiries,
  subscribeMyEnquiries,
} from '../services/firebaseDb';

interface SupportChatWidgetProps {
  user: User | null;
  profile: StudentProfileDoc | null;
  guestName: string;
  open: boolean;
  onToggleOpen: (next: boolean) => void;
  onOpenFullChat: () => void;
  onOpenCalls: () => void;
  onOpenAiTutor?: () => void;
}

interface GuestQuestionDraft {
  id: string;
  subject: string;
  message: string;
  createdAtIso: string;
}

const GUEST_QUESTIONS_KEY = 'asaa_guest_questions_v1';

const QUICK_TOPICS = [
  'Classes & Prices',
  'Joining Code & ID Card',
  'Swahili / English Track',
  'Zanzibar In-Person Lessons',
];

function loadGuestQuestions(): GuestQuestionDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestQuestions(items: GuestQuestionDraft[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_QUESTIONS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function SupportChatWidget({
  user,
  profile,
  guestName,
  open,
  onToggleOpen,
  onOpenFullChat,
  onOpenCalls,
  onOpenAiTutor,
}: SupportChatWidgetProps) {
  const isAdmin = isOwnerAdminUser(user);
  const [threads, setThreads] = useState<StudentEnquiryDoc[]>([]);
  const [guestQuestions, setGuestQuestions] = useState<GuestQuestionDraft[]>(() =>
    loadGuestQuestions()
  );
  const [subject, setSubject] = useState(QUICK_TOPICS[0]);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Admin inline reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setThreads([]);
      return;
    }
    const unsub = isAdmin
      ? subscribeAllEnquiries(setThreads)
      : subscribeMyEnquiries(user.uid, setThreads);
    return () => unsub();
  }, [user, isAdmin]);

  const openQuestionsCount = isAdmin
    ? threads.filter((t) => t.status === 'open').length
    : threads.filter((t) => t.status === 'answered').length;

  const handleSignIn = async () => {
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await signInStudentWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in cancelled.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);

    const trimmedMsg = messageInput.trim();
    if (!trimmedMsg) {
      setErrorMsg('Please type your question before sending.');
      return;
    }

    if (!user) {
      const entry: GuestQuestionDraft = {
        id: `guest-q-${Date.now()}`,
        subject: subject.trim() || 'General Question',
        message: trimmedMsg.slice(0, 1200),
        createdAtIso: new Date().toISOString(),
      };
      const next = [entry, ...guestQuestions];
      setGuestQuestions(next);
      saveGuestQuestions(next);
      setMessageInput('');
      setNotice(
        'Question saved below! Sign in with Google anytime to deliver it directly to Teacher Asaa for a live reply.'
      );
      return;
    }

    setSending(true);
    try {
      await submitStudentEnquiry({
        studentId: user.uid,
        studentName: profile?.displayName || user.displayName || guestName || 'Student',
        subject: subject.trim() || 'General Question',
        message: trimmedMsg,
      });
      setMessageInput('');
      setNotice('Your question was sent live to Teacher Asaa.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send question.');
    } finally {
      setSending(false);
    }
  };

  const handleSyncGuestQuestion = async (draft: GuestQuestionDraft) => {
    if (!user) return;
    setErrorMsg(null);
    setSending(true);
    try {
      await submitStudentEnquiry({
        studentId: user.uid,
        studentName: profile?.displayName || user.displayName || guestName || 'Student',
        subject: draft.subject,
        message: draft.message,
      });
      const remaining = guestQuestions.filter((g) => g.id !== draft.id);
      setGuestQuestions(remaining);
      saveGuestQuestions(remaining);
      setNotice('Saved question delivered to Teacher Asaa.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to deliver saved question.');
    } finally {
      setSending(false);
    }
  };

  const handleAdminReply = async (enquiryId: string) => {
    const replyText = replyDrafts[enquiryId]?.trim();
    if (!replyText) return;
    setErrorMsg(null);
    setReplyingId(enquiryId);
    try {
      await adminReplyToEnquiry(enquiryId, replyText);
      setReplyDrafts((prev) => ({ ...prev, [enquiryId]: '' }));
      setNotice('Reply sent live to the student.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not send reply.');
    } finally {
      setReplyingId(null);
    }
  };

  return (
    <>
      {/* Floating Always-Accessible Chat Button */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          aria-label={
            isAdmin ? 'Open Teacher Question Inbox' : 'Ask Asaa a question in live chat'
          }
          data-testid="support-chat-fab"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#0369A1] hover:bg-[#075985] text-white shadow-lg border border-white/20 text-sm font-semibold cursor-pointer print:hidden"
        >
          <MessageCircleQuestion className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{isAdmin ? 'Student Questions' : 'Ask Asaa'}</span>
          {openQuestionsCount > 0 && (
            <span className="ml-0.5 min-w-[20px] h-5 px-1.5 rounded-full bg-[#5EEAD4] text-[#073B50] font-mono text-[11px] font-bold flex items-center justify-center tabular-nums">
              {openQuestionsCount}
            </span>
          )}
        </button>
      )}

      {/* Slide-Over Question & Support Chat Drawer */}
      {open && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label={isAdmin ? 'Teacher Inbox for Student Questions' : 'Chat with Teacher Asaa'}
          data-testid="support-chat-panel"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[410px] max-h-[82vh] bg-white border border-[#B8DCE6] rounded-2xl shadow-2xl flex flex-col overflow-hidden print:hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#073B50] to-[#0369A1] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5EEAD4]">
                {isAdmin ? 'Owner Teacher Inbox' : 'Live Questions & Support'}
              </p>
              <h2 className="font-display text-lg font-semibold leading-tight">
                {isAdmin ? 'Chat With Students' : 'Chat With Teacher Asaa'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onToggleOpen(false)}
              aria-label="Close chat panel"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Quick Links Bar */}
          <div className="px-4 py-2.5 bg-[#F4FAFB] border-b border-[#D4E8EC] flex items-center justify-between gap-2 text-xs shrink-0">
            <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Private Q&amp;A thread</span>
            </span>
            <div className="flex items-center gap-2">
              {onOpenAiTutor && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleOpen(false);
                      onOpenAiTutor();
                    }}
                    className="font-semibold text-[#0D9488] hover:underline cursor-pointer"
                  >
                    AI Tutor
                  </button>
                  <span aria-hidden="true" className="text-[#B8DCE6]">
                    ·
                  </span>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  onToggleOpen(false);
                  onOpenFullChat();
                }}
                className="font-semibold text-[#0369A1] hover:underline cursor-pointer"
              >
                Group Chat
              </button>
              <span aria-hidden="true" className="text-[#B8DCE6]">
                ·
              </span>
              <button
                type="button"
                onClick={() => {
                  onToggleOpen(false);
                  onOpenCalls();
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#0369A1] hover:underline cursor-pointer"
              >
                <PhoneCall className="w-3 h-3" aria-hidden="true" />
                <span>Calls</span>
              </button>
            </div>
          </div>

          {/* Body / Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F9FCFD]">
            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] text-xs text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}
            {notice && (
              <div className="p-2.5 rounded-lg border border-[#5EEAD4] bg-[#F0FDFA] text-xs text-[#0F766E] flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            {!user && (
              <div className="p-3 rounded-xl bg-white border border-[#D4E8EC] space-y-2 text-xs text-[#3A545D]">
                <p>
                  Have a question about lessons, packages, your Joining Code, or Graduation ID?
                  Write it below—or sign in with Google to receive Asaa&apos;s live reply directly
                  here.
                </p>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 text-white font-semibold cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{authBusy ? 'Connecting…' : 'Sign In for Live Replies'}</span>
                </button>
              </div>
            )}

            {/* Admin Inbox View */}
            {isAdmin && (
              <>
                {threads.length === 0 ? (
                  <p className="text-xs text-[#4D6973] text-center py-6">
                    No student questions yet. When students send a message here, it appears live
                    for you to answer.
                  </p>
                ) : (
                  threads.map((item) => (
                    <article
                      key={item.id}
                      className="p-3.5 rounded-xl bg-white border border-[#D4E8EC] space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#0F242B]">{item.subject}</p>
                          <p className="text-[11px] text-[#4D6973]">From {item.studentName}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold uppercase ${
                            item.status === 'answered'
                              ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#5EEAD4]'
                              : 'bg-[#FFFBEB] text-[#B45309] border border-[#FCD34D]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[#3A545D] bg-[#F4FAFB] p-2.5 rounded-lg leading-relaxed">
                        {item.message}
                      </p>
                      {item.adminReply ? (
                        <div className="p-2.5 rounded-lg bg-[#ECFEFF] border border-[#A5F3FC] text-[#0A4A63]">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#0D9488]">
                            Your Reply
                          </p>
                          <p className="mt-0.5 leading-relaxed">{item.adminReply}</p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            aria-label={`Reply to ${item.studentName}`}
                            value={replyDrafts[item.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            placeholder="Write your reply to the student…"
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-[#B8DCE6] rounded-lg"
                          />
                          <button
                            type="button"
                            disabled={replyingId === item.id || !replyDrafts[item.id]?.trim()}
                            onClick={() => handleAdminReply(item.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-50 rounded-lg cursor-pointer shrink-0"
                          >
                            {replyingId === item.id ? 'Sending…' : 'Reply'}
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </>
            )}

            {/* Student Live Threads */}
            {!isAdmin &&
              threads.map((item) => (
                <article
                  key={item.id}
                  className="p-3.5 rounded-xl bg-white border border-[#D4E8EC] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F242B]">{item.subject}</span>
                    {item.status === 'answered' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F766E]">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        <span>Answered</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B45309]">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>Waiting</span>
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0369A1] text-white leading-relaxed">
                    {item.message}
                  </div>
                  {item.adminReply && (
                    <div className="p-2.5 rounded-lg bg-[#F0FDFA] border border-[#5EEAD4] text-[#0F242B] leading-relaxed">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#0D9488]">
                        Teacher Asaa
                      </p>
                      <p className="mt-0.5">{item.adminReply}</p>
                    </div>
                  )}
                </article>
              ))}

            {/* Guest Local Saved Questions */}
            {!isAdmin &&
              guestQuestions.map((draft) => (
                <article
                  key={draft.id}
                  className="p-3.5 rounded-xl bg-white border border-[#D4E8EC] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F242B]">{draft.subject}</span>
                    <span className="text-[10px] font-mono text-[#4D6973]">Saved locally</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0369A1] text-white leading-relaxed">
                    {draft.message}
                  </div>
                  {user && (
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => handleSyncGuestQuestion(draft)}
                      className="text-[11px] font-semibold text-[#0D9488] hover:underline cursor-pointer"
                    >
                      Send this saved question to Asaa →
                    </button>
                  )}
                </article>
              ))}

            {!isAdmin && threads.length === 0 && guestQuestions.length === 0 && (
              <div className="py-4 text-center space-y-2">
                <p className="text-xs text-[#4D6973]">
                  Pick a topic below or type any question for Teacher Asaa.
                </p>
              </div>
            )}
          </div>

          {/* Student Composer (hidden only if admin has empty composer? Allow admin note/question? Hide composer for admin inbox) */}
          {!isAdmin && (
            <form
              onSubmit={handleSendQuestion}
              className="p-3.5 bg-white border-t border-[#D4E8EC] space-y-2.5 shrink-0"
            >
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSubject(topic)}
                    className={`px-2 py-1 rounded text-[11px] font-medium border cursor-pointer ${
                      subject === topic
                        ? 'bg-[#ECFEFF] border-[#0891B2] text-[#0369A1]'
                        : 'bg-[#F4FAFB] border-[#D4E8EC] text-[#4D6973] hover:text-[#0F242B]'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  maxLength={1200}
                  aria-label="Ask Teacher Asaa a question"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type your question for Asaa…"
                  className="flex-1 min-w-0 px-3 py-2 text-xs border border-[#B8DCE6] rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  aria-label="Send question"
                  className="px-3.5 py-2.5 rounded-lg bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 text-white cursor-pointer shrink-0 inline-flex items-center gap-1 text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          )}
        </aside>
      )}
    </>
  );
}
