import {
  Award,
  Check,
  Globe,
  ImagePlus,
  LogIn,
  LogOut,
  MailQuestion,
  Megaphone,
  MessageCircle,
  Mic,
  Plus,
  Send,
  Square,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AnnouncementDoc,
  ChatMessageDoc,
  ChatRoomDoc,
  LearningTrack,
  StudentEnquiryDoc,
  StudentLevel,
  StudentPrivateDoc,
  StudentProfileDoc,
  createLanguageChatRoom,
  fetchDiscoverableStudents,
  fetchMyEnquiries,
  fetchPublishedAnnouncements,
  sendChatMessage,
  signInStudentWithGoogle,
  signOutAccount,
  submitStudentEnquiry,
  subscribeChatMessages,
  subscribeMyChats,
  updateMyStudentProfile,
} from '../services/firebaseDb';
import { blobToBoundedDataUrl, compressImageFileToDataUrl } from '../utils/mediaHelpers';

interface CommunityWorkspaceProps {
  authReady: boolean;
  user: User | null;
  profile: StudentProfileDoc | null;
  privateInfo: StudentPrivateDoc | null;
  onProfileUpdated: () => Promise<void>;
  onStartCallWithPeer?: (peer: StudentProfileDoc, mode: 'voice' | 'video') => void;
}

type WorkspaceSubTab = 'profile' | 'chat' | 'enquiries';

export function CommunityWorkspace({
  authReady,
  user,
  profile,
  privateInfo,
  onProfileUpdated,
  onStartCallWithPeer,
}: CommunityWorkspaceProps) {
  const [subTab, setSubTab] = useState<WorkspaceSubTab>('profile');
  const [authBusy, setAuthBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [country, setCountry] = useState('');
  const [bio, setBio] = useState('');
  const [learningTrack, setLearningTrack] = useState<LearningTrack>('Both');
  const [level, setLevel] = useState<StudentLevel>('Beginner');
  const [discoverable, setDiscoverable] = useState(true);
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [privateGoalNote, setPrivateGoalNote] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Directory & Chat state
  const [peers, setPeers] = useState<StudentProfileDoc[]>([]);
  const [chats, setChats] = useState<ChatRoomDoc[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageDoc[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Group chat creation state
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupTitle, setGroupTitle] = useState('');
  const [groupLanguage, setGroupLanguage] = useState<LearningTrack>('Both');
  const [selectedMemberUids, setSelectedMemberUids] = useState<string[]>([]);

  // Voice note recording state
  const [recordingVoice, setRecordingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Announcements & Enquiries
  const [announcements, setAnnouncements] = useState<AnnouncementDoc[]>([]);
  const [myEnquiries, setMyEnquiries] = useState<StudentEnquiryDoc[]>([]);
  const [enquirySubject, setEnquirySubject] = useState('');
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setCountry(profile.country || '');
      setBio(profile.bio || '');
      setLearningTrack(profile.learningTrack || 'Both');
      setLevel(profile.level || 'Beginner');
      setDiscoverable(profile.discoverable ?? true);
      setPhotoDataUrl(profile.photoDataUrl || '');
    }
    if (privateInfo) {
      setPrivateGoalNote(privateInfo.privateGoalNote || '');
    }
  }, [profile, privateInfo]);

  useEffect(() => {
    fetchPublishedAnnouncements()
      .then(setAnnouncements)
      .catch(() => {
        // non-blocking public announcements fetch
      });
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) {
      setPeers([]);
      setChats([]);
      setMyEnquiries([]);
      return;
    }

    fetchDiscoverableStudents()
      .then((list) => setPeers(list.filter((p) => p.uid !== uid)))
      .catch(() => {});

    fetchMyEnquiries(uid)
      .then(setMyEnquiries)
      .catch(() => {});

    const unsubChats = subscribeMyChats(uid, (items) => {
      setChats(items);
      if (items.length > 0) {
        setActiveChatId((prev) => prev || items[0].id);
      }
    });

    return () => {
      unsubChats();
    };
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid || !activeChatId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeChatMessages(activeChatId, setMessages);
    return () => unsub();
  }, [authReady, uid, activeChatId]);

  const handleSignIn = async () => {
    setErrorMessage(null);
    setAuthBusy(true);
    try {
      await signInStudentWithGoogle();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Google Sign-In did not complete.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 360, 140_000);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not process image.');
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setSavingProfile(true);
    try {
      await updateMyStudentProfile(
        user.uid,
        {
          displayName,
          country,
          bio,
          learningTrack,
          level,
          discoverable,
          photoDataUrl,
        },
        privateGoalNote
      );
      await onProfileUpdated();
      const updatedPeers = await fetchDiscoverableStudents();
      setPeers(updatedPeers.filter((p) => p.uid !== user.uid));
      setStatusMessage('Profile and study preferences saved.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleStartDirectChat = async (peer: StudentProfileDoc) => {
    if (!profile) return;
    setErrorMessage(null);
    const existing = chats.find(
      (c) => c.chatType === 'direct' && c.memberUids.includes(peer.uid) && c.memberUids.length === 2
    );
    if (existing) {
      setActiveChatId(existing.id);
      setSubTab('chat');
      return;
    }
    try {
      const chatId = await createLanguageChatRoom({
        creator: profile,
        members: [peer],
        title: `${profile.displayName} & ${peer.displayName}`,
        chatType: 'direct',
        languageFocus: 'Both',
      });
      setActiveChatId(chatId);
      setSubTab('chat');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to start chat.');
    }
  };

  const handleCreateGroupChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile || !groupTitle.trim()) return;
    setErrorMessage(null);
    const pickedMembers = peers.filter((p) => selectedMemberUids.includes(p.uid));
    try {
      const chatId = await createLanguageChatRoom({
        creator: profile,
        members: pickedMembers,
        title: groupTitle.trim(),
        chatType: 'group',
        languageFocus: groupLanguage,
      });
      setGroupTitle('');
      setSelectedMemberUids([]);
      setShowGroupModal(false);
      setActiveChatId(chatId);
      setSubTab('chat');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create group chat.');
    }
  };

  const handleSendTextMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !activeChatId || !messageInput.trim()) return;
    setSendingMessage(true);
    setErrorMessage(null);
    try {
      await sendChatMessage({
        chatId: activeChatId,
        senderId: user.uid,
        senderName: profile.displayName,
        messageType: 'text',
        text: messageInput.trim(),
      });
      setMessageInput('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleSendChatImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !profile || !activeChatId) return;
    setErrorMessage(null);
    setSendingMessage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, 720, 180_000);
      await sendChatMessage({
        chatId: activeChatId,
        senderId: user.uid,
        senderName: profile.displayName,
        messageType: 'image',
        text: file.name.slice(0, 80),
        mediaDataUrl: compressed,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not upload photo.');
    } finally {
      setSendingMessage(false);
      e.target.value = '';
    }
  };

  const handleToggleVoiceRecording = async () => {
    if (!user || !profile || !activeChatId) return;
    setErrorMessage(null);

    if (recordingVoice && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecordingVoice(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMessage('Audio recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        try {
          setSendingMessage(true);
          const dataUrl = await blobToBoundedDataUrl(blob, 200_000);
          await sendChatMessage({
            chatId: activeChatId,
            senderId: user.uid,
            senderName: profile.displayName,
            messageType: 'voice',
            text: 'Swahili / English voice practice note',
            mediaDataUrl: dataUrl,
          });
        } catch (err) {
          setErrorMessage(err instanceof Error ? err.message : 'Could not send voice note.');
        } finally {
          setSendingMessage(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingVoice(true);
    } catch {
      setErrorMessage('Microphone permission was denied or unavailable.');
    }
  };

  const handleSubmitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !enquirySubject.trim() || !enquiryMessage.trim()) return;
    setSubmittingEnquiry(true);
    setErrorMessage(null);
    try {
      await submitStudentEnquiry({
        studentId: user.uid,
        studentName: profile.displayName,
        subject: enquirySubject.trim(),
        message: enquiryMessage.trim(),
      });
      setEnquirySubject('');
      setEnquiryMessage('');
      setMyEnquiries(await fetchMyEnquiries(user.uid));
      setStatusMessage('Your enquiry has been sent to the Admin Dashboard.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to send enquiry.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Banner & Announcements */}
      <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
            Global Student Campus · Privacy-First Community
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#0F242B]">
            Student Accounts, Real-Time Practice Chat &amp; Support
          </h1>
          <p className="mt-2 text-sm text-[#3A545D] max-w-2xl leading-relaxed">
            Sign in to customize your international student profile, track Swahili &amp; English
            progress, message classmates with photos and voice notes without sharing private phone
            numbers, and message Ustadh Asaa directly.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-3">
          {!authReady ? (
            <span className="text-xs font-medium text-[#4D6973]">Checking session...</span>
          ) : user ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-[#0F242B]">
                  {profile?.displayName || user.displayName || 'Student'}
                </p>
                <p className="text-xs text-[#0D9488]">{profile?.country || 'Connected'}</p>
              </div>
              <button
                type="button"
                onClick={() => signOutAccount()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F242B] bg-[#F4FAFB] border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{authBusy ? 'Signing In...' : 'Sign In with Google'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Published Announcements from Admin */}
      {announcements.length > 0 && (
        <div className="bg-[#ECFEFF] border border-[#B8DCE6] rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#0369A1]">
            <Megaphone className="w-4 h-4" aria-hidden="true" />
            <span>Academy Announcements</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {announcements.map((item) => (
              <div key={item.id} className="bg-white border border-[#D4E8EC] rounded-lg p-3.5">
                <p className="text-sm font-semibold text-[#0F242B]">{item.title}</p>
                <p className="mt-1 text-xs text-[#3A545D] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-sm text-[#991B1B]"
        >
          {errorMessage}
        </div>
      )}
      {statusMessage && (
        <div className="p-4 rounded-xl border border-[#5EEAD4] bg-[#F0FDFA] text-sm text-[#0F766E] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {!user ? (
        <div className="bg-white border border-[#D4E8EC] rounded-2xl p-8 text-center space-y-4">
          <Globe className="w-10 h-10 text-[#0369A1] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#0F242B]">
            Create Your Student Profile to Join Chat &amp; Calls
          </h2>
          <p className="text-sm text-[#3A545D] max-w-lg mx-auto leading-relaxed">
            Sign in with your Google account to unlock your personal Swahili &amp; English progress
            tracker, connect with international students in 1:1 and group chats, send voice notes,
            and make private voice/video calls inside the platform.
          </p>
          <button
            type="button"
            disabled={authBusy}
            onClick={handleSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Continue with Google</span>
          </button>
        </div>
      ) : (
        <>
          {/* Sub-navigation Tabs */}
          <div
            role="tablist"
            aria-label="Student community sections"
            className="flex flex-wrap gap-2 border-b border-[#D4E8EC] pb-3"
          >
            <button
              role="tab"
              aria-selected={subTab === 'profile'}
              type="button"
              onClick={() => setSubTab('profile')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                subTab === 'profile'
                  ? 'bg-[#0369A1] text-white'
                  : 'bg-white border border-[#D4E8EC] text-[#3A545D] hover:text-[#0369A1]'
              }`}
            >
              <UserIcon className="w-4 h-4" aria-hidden="true" />
              <span>My Profile &amp; Progress</span>
            </button>
            <button
              role="tab"
              aria-selected={subTab === 'chat'}
              type="button"
              onClick={() => setSubTab('chat')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                subTab === 'chat'
                  ? 'bg-[#0369A1] text-white'
                  : 'bg-white border border-[#D4E8EC] text-[#3A545D] hover:text-[#0369A1]'
              }`}
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Global Chat &amp; Voice Notes ({chats.length})</span>
            </button>
            <button
              role="tab"
              aria-selected={subTab === 'enquiries'}
              type="button"
              onClick={() => setSubTab('enquiries')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                subTab === 'enquiries'
                  ? 'bg-[#0369A1] text-white'
                  : 'bg-white border border-[#D4E8EC] text-[#3A545D] hover:text-[#0369A1]'
              }`}
            >
              <MailQuestion className="w-4 h-4" aria-hidden="true" />
              <span>My Enquiries ({myEnquiries.length})</span>
            </button>
          </div>

          {/* TAB 1: Profile & Progress */}
          {subTab === 'profile' && profile && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-7 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-5"
              >
                <div className="flex items-center gap-4 pb-4 border-b border-[#E6F2F4]">
                  {photoDataUrl ? (
                    <img
                      src={photoDataUrl}
                      alt={displayName}
                      className="w-16 h-16 rounded-full object-cover border border-[#B8DCE6]"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#ECFEFF] border border-[#B8DCE6] flex items-center justify-center text-[#0369A1] font-display text-xl font-semibold">
                      {(displayName || 'S').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                      Role: {profile.role}
                    </p>
                    <label className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload Profile Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-semibold text-[#3A545D]">
                      Full Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      required
                      maxLength={80}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg focus:outline-2 focus:outline-[#0369A1]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-country"
                      className="block text-xs font-semibold text-[#3A545D]"
                    >
                      Country
                    </label>
                    <input
                      id="prof-country"
                      type="text"
                      required
                      maxLength={80}
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. Tanzania, UK, USA, Germany"
                      className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg focus:outline-2 focus:outline-[#0369A1]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prof-track" className="block text-xs font-semibold text-[#3A545D]">
                      Language Track
                    </label>
                    <select
                      id="prof-track"
                      value={learningTrack}
                      onChange={(e) => setLearningTrack(e.target.value as LearningTrack)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
                    >
                      <option value="Swahili">Swahili</option>
                      <option value="English">English</option>
                      <option value="Both">Both Swahili &amp; English</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prof-level" className="block text-xs font-semibold text-[#3A545D]">
                      Current Level
                    </label>
                    <select
                      id="prof-level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value as StudentLevel)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
                    >
                      <option value="Complete Beginner">Complete Beginner</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-bio" className="block text-xs font-semibold text-[#3A545D]">
                    Public Introduction (visible to classmates, no phone numbers)
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    maxLength={400}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg focus:outline-2 focus:outline-[#0369A1]"
                  />
                </div>

                <div>
                  <label htmlFor="prof-goal" className="block text-xs font-semibold text-[#3A545D]">
                    Private Study Goal Note (only visible to you &amp; Admin)
                  </label>
                  <input
                    id="prof-goal"
                    type="text"
                    maxLength={500}
                    value={privateGoalNote}
                    onChange={(e) => setPrivateGoalNote(e.target.value)}
                    placeholder="Personal learning target..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-sm text-[#0F242B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={discoverable}
                    onChange={(e) => setDiscoverable(e.target.checked)}
                    className="accent-[#0369A1]"
                  />
                  <span>Show me in the international student directory for practice chats &amp; calls</span>
                </label>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
                </button>
              </form>

              {/* Progress + International Students Directory */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#0F242B]">
                    Your Learning Progress
                  </h2>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[#0369A1]">
                      <span>Swahili Fluency Progress</span>
                      <span className="font-mono tabular-nums">{profile.swahiliProgress}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 bg-[#E6F2F4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0369A1]"
                        style={{ width: `${profile.swahiliProgress}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[#0D9488]">
                      <span>English Fluency Progress</span>
                      <span className="font-mono tabular-nums">{profile.englishProgress}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 bg-[#E6F2F4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0D9488]"
                        style={{ width: `${profile.englishProgress}%` }}
                      />
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#E6F2F4] grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-[#4D6973]">Completed Lessons</p>
                      <p className="mt-0.5 font-mono text-lg font-semibold text-[#0F242B] tabular-nums">
                        {profile.completedLessonsCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#4D6973]">Saved Quiz Score</p>
                      <p className="mt-0.5 font-mono text-lg font-semibold text-[#0F242B] tabular-nums">
                        {profile.quizScore}%
                      </p>
                    </div>
                  </div>
                  {profile.certificateEarned && (
                    <div className="p-3 rounded-lg bg-[#F0FDFA] border border-[#5EEAD4] flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                      <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Placement Certificate Earned</span>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-semibold text-[#0F242B]">
                      International Classmates ({peers.length})
                    </h2>
                    <Users className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  </div>
                  {peers.length === 0 ? (
                    <p className="text-xs text-[#4D6973] leading-relaxed">
                      Other signed-in students who enable discovery appear here automatically for
                      1:1 chats and voice/video calls.
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {peers.map((peer) => (
                        <div
                          key={peer.uid}
                          className="p-3 rounded-xl border border-[#E6F2F4] bg-[#F4FAFB] flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0F242B] truncate">
                              {peer.displayName}{' '}
                              {peer.role === 'teacher' && (
                                <span className="text-[11px] text-[#0D9488]">(Teacher)</span>
                              )}
                            </p>
                            <p className="text-xs text-[#4D6973] truncate">
                              {peer.country} · {peer.learningTrack} ({peer.level})
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartDirectChat(peer)}
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                            >
                              Chat
                            </button>
                            {onStartCallWithPeer && (
                              <button
                                type="button"
                                onClick={() => onStartCallWithPeer(peer, 'video')}
                                className="px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
                              >
                                Call
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Real-Time 1:1 & Group Chat */}
          {subTab === 'chat' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Sidebar: Chat Rooms & Peers */}
              <div className="lg:col-span-4 bg-white border border-[#D4E8EC] rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#0F242B]">
                    Your Chat Rooms
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowGroupModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>New Group</span>
                  </button>
                </div>

                {chats.length === 0 ? (
                  <p className="text-xs text-[#4D6973] leading-relaxed">
                    Create a language practice group above or start a 1:1 chat with any classmate
                    below.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {chats.map((chat) => (
                      <button
                        key={chat.id}
                        type="button"
                        onClick={() => setActiveChatId(chat.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                          activeChatId === chat.id
                            ? 'bg-[#ECFEFF] border-[#0369A1]'
                            : 'bg-[#F4FAFB] border-[#E6F2F4] hover:border-[#0891B2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#0F242B] truncate">
                            {chat.title}
                          </p>
                          <span className="text-[11px] font-mono text-[#0D9488] shrink-0">
                            {chat.chatType}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#4D6973] truncate">
                          {chat.lastMessagePreview || 'Ready for practice'}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-[#E6F2F4]">
                  <p className="text-xs font-semibold text-[#3A545D] mb-2">
                    Start 1:1 Practice Chat
                  </p>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {peers.map((peer) => (
                      <button
                        key={peer.uid}
                        type="button"
                        onClick={() => handleStartDirectChat(peer)}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs bg-[#F4FAFB] hover:bg-[#ECFEFF] border border-[#E6F2F4] flex items-center justify-between cursor-pointer"
                      >
                        <span className="font-medium text-[#0F242B] truncate">
                          {peer.displayName} ({peer.country})
                        </span>
                        <span className="text-[#0369A1] font-semibold shrink-0">Message</span>
                      </button>
                    ))}
                    {peers.length === 0 && (
                      <p className="text-xs text-[#4D6973]">No other classmates online yet.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Active Conversation */}
              <div className="lg:col-span-8 bg-white border border-[#D4E8EC] rounded-2xl flex flex-col min-h-[480px]">
                {activeChat ? (
                  <>
                    <div className="p-4 border-b border-[#D4E8EC] flex items-center justify-between">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#0F242B]">
                          {activeChat.title}
                        </h3>
                        <p className="text-xs text-[#4D6973]">
                          Focus: {activeChat.languageFocus} · {activeChat.memberUids.length}{' '}
                          members · Private in-app messaging
                        </p>
                      </div>
                    </div>

                    <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px] bg-[#F4FAFB]">
                      {messages.map((msg) => {
                        const mine = msg.senderId === user.uid;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                          >
                            <span className="text-[11px] text-[#4D6973] mb-1 px-1">
                              {msg.senderName}
                            </span>
                            <div
                              className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm ${
                                mine
                                  ? 'bg-[#0369A1] text-white'
                                  : 'bg-white border border-[#D4E8EC] text-[#0F242B]'
                              }`}
                            >
                              {msg.messageType === 'image' && msg.mediaDataUrl && (
                                <img
                                  src={msg.mediaDataUrl}
                                  alt={msg.text || 'Shared photo'}
                                  className="max-h-56 rounded-lg mb-1.5 object-cover"
                                />
                              )}
                              {msg.messageType === 'voice' && msg.mediaDataUrl && (
                                <audio controls src={msg.mediaDataUrl} className="max-w-full mb-1" />
                              )}
                              {msg.text && <p className="leading-relaxed">{msg.text}</p>}
                            </div>
                          </div>
                        );
                      })}
                      {messages.length === 0 && (
                        <p className="text-xs text-[#4D6973] text-center py-10">
                          No messages yet. Say “Habari!” or send a voice note to begin practicing!
                        </p>
                      )}
                    </div>

                    <form
                      onSubmit={handleSendTextMessage}
                      className="p-3 border-t border-[#D4E8EC] flex flex-wrap items-center gap-2"
                    >
                      <label
                        title="Share photo"
                        className="w-10 h-10 rounded-lg border border-[#B8DCE6] bg-[#F4FAFB] text-[#0369A1] hover:bg-[#ECFEFF] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <ImagePlus className="w-4 h-4" aria-hidden="true" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSendChatImage}
                          className="sr-only"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={handleToggleVoiceRecording}
                        aria-label={recordingVoice ? 'Stop and send voice note' : 'Record voice note'}
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center cursor-pointer shrink-0 ${
                          recordingVoice
                            ? 'bg-[#DC2626] border-[#DC2626] text-white'
                            : 'bg-[#F4FAFB] border-[#B8DCE6] text-[#0369A1] hover:bg-[#ECFEFF]'
                        }`}
                      >
                        {recordingVoice ? (
                          <Square className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Mic className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>

                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        maxLength={1500}
                        placeholder={
                          recordingVoice
                            ? 'Recording voice note... click stop when finished'
                            : 'Write a message in Swahili or English...'
                        }
                        className="flex-1 min-w-[180px] px-3.5 py-2 text-sm border border-[#B8DCE6] rounded-lg focus:outline-2 focus:outline-[#0369A1]"
                      />
                      <button
                        type="submit"
                        disabled={sendingMessage || !messageInput.trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] disabled:opacity-50 rounded-lg cursor-pointer"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>Send</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <MessageCircle className="w-10 h-10 text-[#0369A1] mb-2" aria-hidden="true" />
                    <p className="font-display text-xl font-semibold text-[#0F242B]">
                      Select or Create a Language Chat
                    </p>
                    <p className="mt-1 text-sm text-[#4D6973] max-w-md">
                      Choose a group chat or click any classmate on the left to exchange messages,
                      photos, and Swahili/English pronunciation voice notes.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Student Enquiries */}
          {subTab === 'enquiries' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSubmitEnquiry}
                className="lg:col-span-5 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-semibold text-[#0F242B]">
                  Send Question to Ustadh Asaa
                </h2>
                <div>
                  <label
                    htmlFor="enq-subject"
                    className="block text-xs font-semibold text-[#3A545D]"
                  >
                    Subject
                  </label>
                  <input
                    id="enq-subject"
                    type="text"
                    required
                    maxLength={120}
                    value={enquirySubject}
                    onChange={(e) => setEnquirySubject(e.target.value)}
                    placeholder="e.g. Custom schedule or Zanzibar visit"
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="enq-msg" className="block text-xs font-semibold text-[#3A545D]">
                    Message
                  </label>
                  <textarea
                    id="enq-msg"
                    rows={4}
                    required
                    maxLength={1200}
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="Ask anything about Swahili/English lessons or Zanzibar classes..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingEnquiry}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                >
                  {submittingEnquiry ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#0F242B]">
                  My Enquiries &amp; Replies
                </h2>
                {myEnquiries.length === 0 ? (
                  <p className="text-sm text-[#4D6973]">No enquiries submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {myEnquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="p-4 rounded-xl border border-[#D4E8EC] bg-[#F4FAFB] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#0F242B]">{enq.subject}</p>
                          <span className="text-xs font-mono uppercase text-[#0D9488]">
                            {enq.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#3A545D]">{enq.message}</p>
                        {enq.adminReply && (
                          <div className="mt-2 p-3 rounded-lg bg-white border border-[#B8DCE6]">
                            <p className="text-[11px] font-semibold text-[#0369A1]">
                              Reply from Academy Admin:
                            </p>
                            <p className="text-xs text-[#0F242B] mt-0.5">{enq.adminReply}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Group Chat Creation Modal */}
      {showGroupModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-group-title"
          className="fixed inset-0 z-50 bg-[#071D26]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGroupModal(false)}
        >
          <form
            onSubmit={handleCreateGroupChat}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#D4E8EC] rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <h3 id="create-group-title" className="font-display text-xl font-semibold text-[#0F242B]">
              Create Language Practice Group
            </h3>
            <div>
              <label htmlFor="grp-title" className="block text-xs font-semibold text-[#3A545D]">
                Group Title
              </label>
              <input
                id="grp-title"
                type="text"
                required
                maxLength={100}
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                placeholder="e.g. Zanzibar Beginners Speaking Club"
                className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="grp-lang" className="block text-xs font-semibold text-[#3A545D]">
                Language Focus
              </label>
              <select
                id="grp-lang"
                value={groupLanguage}
                onChange={(e) => setGroupLanguage(e.target.value as LearningTrack)}
                className="mt-1 w-full px-3 py-2 text-sm border border-[#B8DCE6] rounded-lg bg-white"
              >
                <option value="Swahili">Swahili Practice</option>
                <option value="English">English Practice</option>
                <option value="Both">Swahili &amp; English Exchange</option>
              </select>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#3A545D] mb-1.5">
                Invite Classmates (optional, up to 19)
              </p>
              <div className="max-h-40 overflow-y-auto space-y-1.5 border border-[#E6F2F4] rounded-lg p-2">
                {peers.map((p) => {
                  const checked = selectedMemberUids.includes(p.uid);
                  return (
                    <label
                      key={p.uid}
                      className="flex items-center gap-2 text-xs text-[#0F242B] cursor-pointer p-1"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedMemberUids((prev) =>
                            checked ? prev.filter((id) => id !== p.uid) : [...prev, p.uid].slice(0, 19)
                          )
                        }
                        className="accent-[#0369A1]"
                      />
                      <span>
                        {p.displayName} ({p.country})
                      </span>
                    </label>
                  );
                })}
                {peers.length === 0 && (
                  <p className="text-xs text-[#4D6973]">You can create the group now and invite peers later.</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="px-4 py-2 text-xs font-semibold text-[#3A545D] bg-[#F4FAFB] border border-[#D4E8EC] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
              >
                Create Group
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
