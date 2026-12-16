import {
  Calendar,
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneOff,
  Shield,
  Video,
  VideoOff,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
} from 'firebase/firestore';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CallRoomDoc,
  OnlineClassDoc,
  StudentProfileDoc,
  addIceCandidateDoc,
  answerCallRoom,
  createCallRoom,
  db,
  endCallRoom,
  fetchDiscoverableStudents,
  fetchPublishedOnlineClasses,
  signInStudentWithGoogle,
  subscribeIncomingOrLessonCalls,
  subscribeOpenTeacherLessons,
} from '../services/firebaseDb';

interface VoiceVideoCallCenterProps {
  authReady: boolean;
  user: User | null;
  profile: StudentProfileDoc | null;
  pendingTarget?: { peer: StudentProfileDoc; mode: 'voice' | 'video' } | null;
  onClearPendingTarget?: () => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function VoiceVideoCallCenter({
  authReady,
  user,
  profile,
  pendingTarget,
  onClearPendingTarget,
}: VoiceVideoCallCenterProps) {
  const [peers, setPeers] = useState<StudentProfileDoc[]>([]);
  const [onlineClasses, setOnlineClasses] = useState<OnlineClassDoc[]>([]);
  const [myRooms, setMyRooms] = useState<CallRoomDoc[]>([]);
  const [openLessons, setOpenLessons] = useState<CallRoomDoc[]>([]);

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeCallMode, setActiveCallMode] = useState<'voice' | 'video' | 'lesson'>('video');
  const [callStateText, setCallStateText] = useState<string>('Idle');
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const appliedAnswerRef = useRef<boolean>(false);
  const seenCandidatesRef = useRef<Set<string>>(new Set());

  const cleanupWebRtc = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    appliedAnswerRef.current = false;
    seenCandidatesRef.current.clear();
  }, []);

  useEffect(() => {
    fetchPublishedOnlineClasses()
      .then(setOnlineClasses)
      .catch(() => {});
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) {
      setPeers([]);
      setMyRooms([]);
      setOpenLessons([]);
      return;
    }
    fetchDiscoverableStudents()
      .then((list) => setPeers(list.filter((p) => p.uid !== uid)))
      .catch(() => {});

    const unsubMy = subscribeIncomingOrLessonCalls(uid, setMyRooms);
    const unsubOpen = subscribeOpenTeacherLessons(setOpenLessons);

    return () => {
      unsubMy();
      unsubOpen();
    };
  }, [authReady, uid]);

  // Listen to active callRoom document and ICE candidates
  useEffect(() => {
    if (!authReady || !uid || !activeRoomId) return;

    const unsubRoom = onSnapshot(doc(db, 'callRooms', activeRoomId), async (snap) => {
      const data = snap.data() as Omit<CallRoomDoc, 'id'> | undefined;
      if (!data) return;

      if (data.status === 'ended') {
        setCallStateText('Call ended');
        cleanupWebRtc();
        setActiveRoomId(null);
        return;
      }

      if (data.status === 'active') {
        setCallStateText('Connected live');
      }

      if (
        pcRef.current &&
        data.callerId === uid &&
        data.answerSdp &&
        !appliedAnswerRef.current &&
        pcRef.current.signalingState !== 'stable'
      ) {
        try {
          appliedAnswerRef.current = true;
          await pcRef.current.setRemoteDescription(JSON.parse(data.answerSdp));
        } catch {
          // ignore duplicate answer application
        }
      }
    });

    const candQ = query(collection(db, 'callRooms', activeRoomId, 'candidates'), limit(50));
    const unsubCands = onSnapshot(candQ, async (snap) => {
      if (!pcRef.current) return;
      for (const docSnap of snap.docs) {
        if (seenCandidatesRef.current.has(docSnap.id)) continue;
        const candData = docSnap.data() as { senderId?: string; candidateJson?: string };
        if (candData.senderId === uid || !candData.candidateJson) continue;
        seenCandidatesRef.current.add(docSnap.id);
        try {
          await pcRef.current.addIceCandidate(JSON.parse(candData.candidateJson));
        } catch {
          // ignore early/stale candidate
        }
      }
    });

    return () => {
      unsubRoom();
      unsubCands();
    };
  }, [authReady, uid, activeRoomId, cleanupWebRtc]);

  useEffect(() => {
    return () => {
      cleanupWebRtc();
    };
  }, [cleanupWebRtc]);

  const prepareMediaAndPeerConnection = async (mode: 'voice' | 'video' | 'lesson', roomIdOut: { id: string | null }) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser media devices unavailable. Allow microphone/camera permissions.');
    }
    const wantVideo = mode === 'video' || mode === 'lesson';
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: wantVideo });
    localStreamRef.current = stream;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }

    const pc = new RTCPeerConnection(RTC_CONFIG);
    pcRef.current = pc;

    stream.getTracks().forEach((track) => {
      pc.addTrack(track, stream);
    });

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && roomIdOut.id && user) {
        addIceCandidateDoc(roomIdOut.id, user.uid, JSON.stringify(event.candidate.toJSON())).catch(
          () => {}
        );
      }
    };

    return pc;
  };

  const handleStartCall = useCallback(
    async (callee: StudentProfileDoc, mode: 'voice' | 'video' | 'lesson') => {
      if (!user || !profile) return;
      setErrorMsg(null);
      cleanupWebRtc();
      setActiveCallMode(mode);
      setCallStateText(mode === 'lesson' ? 'Opening live classroom...' : `Calling ${callee.displayName}...`);

      const roomHolder: { id: string | null } = { id: null };
      try {
        const pc = await prepareMediaAndPeerConnection(mode, roomHolder);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        const roomId = await createCallRoom({
          callerId: user.uid,
          callerName: profile.displayName,
          calleeId: callee.uid,
          calleeName: callee.displayName,
          callMode: mode,
          offerSdp: JSON.stringify(offer),
        });
        roomHolder.id = roomId;
        setActiveRoomId(roomId);
      } catch (err) {
        cleanupWebRtc();
        setCallStateText('Idle');
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Could not access microphone/camera or initialize call.'
        );
      }
    },
    [user, profile, cleanupWebRtc]
  );

  useEffect(() => {
    if (pendingTarget && user && profile) {
      handleStartCall(pendingTarget.peer, pendingTarget.mode);
      onClearPendingTarget?.();
    }
  }, [pendingTarget, user, profile, handleStartCall, onClearPendingTarget]);

  const handleAnswerOrJoinCall = async (room: CallRoomDoc, asLessonJoiner: boolean) => {
    if (!user || !profile || !room.offerSdp) return;
    setErrorMsg(null);
    cleanupWebRtc();
    setActiveCallMode(room.callMode);
    setActiveRoomId(room.id);
    setCallStateText('Connecting call...');

    const roomHolder: { id: string | null } = { id: room.id };
    try {
      const pc = await prepareMediaAndPeerConnection(room.callMode, roomHolder);
      await pc.setRemoteDescription(JSON.parse(room.offerSdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await answerCallRoom(
        room.id,
        JSON.stringify(answer),
        asLessonJoiner
          ? {
              uid: user.uid,
              name: profile.displayName,
              existingAllowedUids: room.allowedUids,
            }
          : undefined
      );
      setCallStateText('Connected live');
    } catch (err) {
      cleanupWebRtc();
      setActiveRoomId(null);
      setCallStateText('Idle');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to answer call.');
    }
  };

  const handleHangup = async () => {
    const id = activeRoomId;
    cleanupWebRtc();
    setActiveRoomId(null);
    setCallStateText('Idle');
    if (id) {
      await endCallRoom(id).catch(() => {});
    }
  };

  const toggleMic = () => {
    const tracks = localStreamRef.current?.getAudioTracks() || [];
    tracks.forEach((t) => {
      t.enabled = micMuted;
    });
    setMicMuted((prev) => !prev);
  };

  const toggleCamera = () => {
    const tracks = localStreamRef.current?.getVideoTracks() || [];
    tracks.forEach((t) => {
      t.enabled = cameraOff;
    });
    setCameraOff((prev) => !prev);
  };

  const incomingCalls = myRooms.filter(
    (r) => r.calleeId === uid && r.callerId !== uid && r.status === 'ringing'
  );

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Privacy Header */}
      <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
            Private WebRTC Voice &amp; Video Studio
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#0F242B]">
            Voice Calls, Video Calls &amp; Live Teacher Classrooms
          </h1>
          <p className="mt-2 text-sm text-[#3A545D] max-w-2xl leading-relaxed">
            Practice Swahili and English face-to-face directly inside Learn Swahili With Asaa. No
            private phone numbers are ever displayed or shared.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0FDFA] border border-[#5EEAD4] text-xs font-semibold text-[#0F766E] shrink-0">
          <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Phone Numbers Kept 100% Private</span>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-sm text-[#991B1B]"
        >
          {errorMsg}
        </div>
      )}

      {/* Incoming Call Banners */}
      {user && incomingCalls.length > 0 && (
        <div className="space-y-3">
          {incomingCalls.map((call) => (
            <div
              key={call.id}
              className="p-5 rounded-xl bg-[#0369A1] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <PhoneIncoming className="w-6 h-6 text-[#5EEAD4]" aria-hidden="true" />
                <div>
                  <p className="font-display text-lg font-semibold">
                    Incoming {call.callMode} call from {call.callerName}
                  </p>
                  <p className="text-xs text-white/80">In-platform call — no phone number exposed</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAnswerOrJoinCall(call, false)}
                  className="px-4 py-2 text-xs font-semibold text-[#0F242B] bg-[#5EEAD4] hover:bg-white rounded-lg cursor-pointer"
                >
                  Accept Call
                </button>
                <button
                  type="button"
                  onClick={() => endCallRoom(call.id)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 rounded-lg cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!user ? (
        <div className="bg-white border border-[#D4E8EC] rounded-2xl p-8 text-center space-y-3">
          <Video className="w-9 h-9 text-[#0369A1] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-[#0F242B]">
            Sign In to Make In-App Voice &amp; Video Calls
          </h2>
          <p className="text-sm text-[#4D6973]">
            Use your Google account to call fellow learners or join live teacher classrooms.
          </p>
          <button
            type="button"
            onClick={() => signInStudentWithGoogle()}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Call Stage */}
          <div className="lg:col-span-7 bg-[#0A2530] text-white rounded-2xl p-5 flex flex-col justify-between gap-4 min-h-[380px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#5EEAD4] uppercase tracking-[0.08em]">
                {activeRoomId ? `${activeCallMode} Room` : 'WebRTC Call Stage'}
              </span>
              <span className="font-mono text-white/80">{callStateText}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              <div className="relative rounded-xl overflow-hidden bg-[#0F242B] border border-white/15 min-h-[200px] flex items-center justify-center">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[11px] bg-black/60 rounded">
                  You ({profile?.displayName || 'Me'})
                </span>
              </div>
              <div className="relative rounded-xl overflow-hidden bg-[#0F242B] border border-white/15 min-h-[200px] flex items-center justify-center">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[11px] bg-black/60 rounded">
                  Conversation Partner
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={!activeRoomId}
                onClick={toggleMic}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{micMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
              </button>
              <button
                type="button"
                disabled={!activeRoomId || activeCallMode === 'voice'}
                onClick={toggleCamera}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                {cameraOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                <span>{cameraOff ? 'Turn Camera On' : 'Turn Camera Off'}</span>
              </button>
              <button
                type="button"
                disabled={!activeRoomId}
                onClick={handleHangup}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-40 rounded-lg cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End Call</span>
              </button>
            </div>
          </div>

          {/* Peer Call Launcher & Teacher Live Classroom */}
          <div className="lg:col-span-5 space-y-5">
            {profile && (profile.role === 'teacher' || user.email === 'asaahamadi747@gmail.com') && (
              <div className="bg-[#ECFEFF] border border-[#0891B2] rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#0F242B]">
                  Teacher Live Lesson Room
                </h2>
                <p className="text-xs text-[#3A545D]">
                  Open an interactive live classroom session that any signed-in student can join
                  immediately.
                </p>
                <button
                  type="button"
                  onClick={() => handleStartCall(profile, 'lesson')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                >
                  <Video className="w-4 h-4" aria-hidden="true" />
                  <span>Start Teacher Live Lesson</span>
                </button>
              </div>
            )}

            {openLessons.filter((r) => r.callerId !== uid).length > 0 && (
              <div className="bg-white border border-[#D4E8EC] rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-[#0F242B]">
                  Active Live Teacher Lessons
                </h2>
                {openLessons
                  .filter((r) => r.callerId !== uid)
                  .map((lesson) => (
                    <div
                      key={lesson.id}
                      className="p-3 rounded-xl bg-[#F0FDFA] border border-[#5EEAD4] flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F242B]">
                          Teacher: {lesson.callerName}
                        </p>
                        <p className="text-xs text-[#0F766E]">Live Swahili &amp; English Session</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAnswerOrJoinCall(lesson, true)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg cursor-pointer"
                      >
                        Join Live
                      </button>
                    </div>
                  ))}
              </div>
            )}

            <div className="bg-white border border-[#D4E8EC] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#0F242B]">
                Call Classmates &amp; Teachers
              </h2>
              {peers.length === 0 ? (
                <p className="text-xs text-[#4D6973]">
                  Discoverable classmates and teachers appear here for instant voice or video
                  conversation practice.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {peers.map((peer) => (
                    <div
                      key={peer.uid}
                      className="p-3 rounded-xl bg-[#F4FAFB] border border-[#E6F2F4] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F242B] truncate">
                          {peer.displayName}
                        </p>
                        <p className="text-xs text-[#4D6973] truncate">
                          {peer.country} · {peer.role}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartCall(peer, 'voice')}
                          aria-label={`Voice call ${peer.displayName}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Voice</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartCall(peer, 'video')}
                          aria-label={`Video call ${peer.displayName}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Video</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Live Online Classes from Admin */}
      <div className="bg-white border border-[#D4E8EC] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
          <Calendar className="w-4 h-4" aria-hidden="true" />
          <span>Scheduled Online &amp; Zanzibar Classes</span>
        </div>
        {onlineClasses.length === 0 ? (
          <p className="text-sm text-[#4D6973]">
            Upcoming group sessions published by Ustadh Asaa will appear here. You can also book a
            private 1-on-1 lesson anytime using the Registration Form.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {onlineClasses.map((cls) => (
              <div
                key={cls.id}
                className="p-4 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC] space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#0D9488]">
                  {cls.language} · {cls.level}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#0F242B]">{cls.title}</h3>
                <p className="text-xs text-[#3A545D]">Teacher: {cls.teacherName}</p>
                <p className="text-xs font-mono text-[#0369A1]">{cls.scheduleLabel}</p>
                <p className="text-xs text-[#4D6973]">Platform: {cls.platform}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
