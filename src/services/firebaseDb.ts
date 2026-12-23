import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ADMIN_EMAIL,
  MAX_CALL_ALLOWED_UIDS,
  MAX_CHAT_MEMBERS,
  formatAdminAccessCheck,
} from '../utils/platformValidation';
import { auth, app } from './googleAuth';

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const standardAccountProvider = new GoogleAuthProvider();
standardAccountProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function subscribeAuthUser(
  callback: (state: { authReady: boolean; user: User | null }) => void
) {
  return onAuthStateChanged(auth, (user) => {
    callback({ authReady: true, user });
  });
}

export async function signInStudentWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, standardAccountProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await auth.signOut();
}

export function isOwnerAdminUser(user: User | null): boolean {
  if (!user) return false;
  return formatAdminAccessCheck(user.email, user.emailVerified);
}

// ---------------------------------------------------------
// Domain Models
// ---------------------------------------------------------
export type LearningTrack = 'Swahili' | 'English' | 'Both';
export type StudentLevel = 'Complete Beginner' | 'Beginner' | 'Intermediate' | 'Advanced';

export interface StudentProfileDoc {
  uid: string;
  displayName: string;
  photoDataUrl?: string;
  country: string;
  bio?: string;
  role: 'student' | 'teacher';
  learningTrack: LearningTrack;
  level: StudentLevel;
  swahiliProgress: number;
  englishProgress: number;
  completedLessonsCount: number;
  quizScore: number;
  certificateEarned: boolean;
  discoverable: boolean;
  joiningCode?: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface StudentPrivateDoc {
  uid: string;
  email: string;
  privateGoalNote?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface ChatRoomDoc {
  id: string;
  title: string;
  chatType: 'direct' | 'group';
  languageFocus: LearningTrack;
  createdBy: string;
  memberUids: string[];
  lastMessagePreview?: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface ChatMessageDoc {
  id: string;
  senderId: string;
  senderName: string;
  messageType: 'text' | 'image' | 'voice';
  text: string;
  mediaDataUrl?: string;
  createdAt?: Timestamp | unknown;
}

export interface CallRoomDoc {
  id: string;
  callerId: string;
  callerName: string;
  calleeId: string;
  calleeName: string;
  callMode: 'voice' | 'video' | 'lesson';
  status: 'ringing' | 'active' | 'ended';
  allowedUids: string[];
  offerSdp?: string;
  answerSdp?: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface RemoteLibraryBookDoc {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  language: 'Swahili' | 'English' | 'Bilingual';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  author: string;
  summary: string;
  bodyText: string;
  published: boolean;
  createdBy: string;
}

export interface RemoteVideoLessonDoc {
  id: string;
  title: string;
  category: string;
  language: 'Swahili' | 'English' | 'Bilingual';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  instructor: string;
  videoUrl?: string;
  summary: string;
  speakingExercise: string;
  published: boolean;
  createdBy: string;
}

export interface OnlineClassDoc {
  id: string;
  title: string;
  teacherName: string;
  language: LearningTrack;
  level: string;
  scheduleLabel: string;
  platform: string;
  published: boolean;
  createdBy: string;
}

export interface AnnouncementDoc {
  id: string;
  title: string;
  body: string;
  published: boolean;
  createdBy: string;
}

export interface StudentEnquiryDoc {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  message: string;
  status: 'open' | 'answered';
  adminReply: string;
}

// ---------------------------------------------------------
// Student Profiles & Private PII Operations
// ---------------------------------------------------------
export async function ensureAndGetStudentProfile(user: User): Promise<{
  profile: StudentProfileDoc;
  privateInfo: StudentPrivateDoc;
}> {
  const uid = user.uid;
  const profileRef = doc(db, 'studentProfiles', uid);
  const privateRef = doc(db, 'studentPrivate', uid);

  let profileSnap;
  try {
    profileSnap = await getDoc(profileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `studentProfiles/${uid}`);
  }

  let privateSnap;
  try {
    privateSnap = await getDoc(privateRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `studentPrivate/${uid}`);
  }

  const safeName = (user.displayName || 'International Learner').trim().slice(0, 80);
  const safeEmail = (user.email || 'student@learnswahiliwithasaa.com').trim().slice(0, 160);
  const isOwnerEmail = Boolean(user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL);

  if (!profileSnap.exists()) {
    const newProfile: StudentProfileDoc = {
      uid,
      displayName: safeName,
      photoDataUrl: '',
      country: isOwnerEmail ? 'Zanzibar, Tanzania' : 'International',
      bio: isOwnerEmail
        ? 'Founder & Lead Swahili and English Instructor at Learn Swahili With Asaa, Zanzibar.'
        : 'Learning Swahili and English with students worldwide.',
      role: isOwnerEmail ? 'teacher' : 'student',
      learningTrack: 'Both',
      level: isOwnerEmail ? 'Advanced' : 'Beginner',
      swahiliProgress: isOwnerEmail ? 100 : 15,
      englishProgress: isOwnerEmail ? 100 : 20,
      completedLessonsCount: isOwnerEmail ? 50 : 1,
      quizScore: 0,
      certificateEarned: false,
      discoverable: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(profileRef, newProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `studentProfiles/${uid}`);
    }
  }

  if (!privateSnap.exists()) {
    const newPrivate: StudentPrivateDoc = {
      uid,
      email: safeEmail,
      privateGoalNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(privateRef, newPrivate);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `studentPrivate/${uid}`);
    }
  }

  const finalProfile = (await getDoc(profileRef)).data() as StudentProfileDoc;
  const finalPrivate = (await getDoc(privateRef)).data() as StudentPrivateDoc;
  return { profile: finalProfile, privateInfo: finalPrivate };
}

export async function updateMyStudentProfile(
  uid: string,
  updates: Partial<
    Pick<
      StudentProfileDoc,
      | 'displayName'
      | 'photoDataUrl'
      | 'country'
      | 'bio'
      | 'learningTrack'
      | 'level'
      | 'swahiliProgress'
      | 'englishProgress'
      | 'completedLessonsCount'
      | 'quizScore'
      | 'certificateEarned'
      | 'discoverable'
      | 'joiningCode'
    >
  >,
  privateGoalNote?: string,
  privatePhone?: { phoneCountryCode: string; phoneNumber: string }
): Promise<void> {
  const path = `studentProfiles/${uid}`;
  try {
    const cleanPayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) cleanPayload.displayName = updates.displayName.trim().slice(0, 80);
    if (updates.photoDataUrl !== undefined) cleanPayload.photoDataUrl = updates.photoDataUrl.slice(0, 180000);
    if (updates.country !== undefined) cleanPayload.country = updates.country.trim().slice(0, 80);
    if (updates.bio !== undefined) cleanPayload.bio = updates.bio.trim().slice(0, 400);
    if (updates.learningTrack !== undefined) cleanPayload.learningTrack = updates.learningTrack;
    if (updates.level !== undefined) cleanPayload.level = updates.level;
    if (updates.swahiliProgress !== undefined)
      cleanPayload.swahiliProgress = Math.max(0, Math.min(100, Math.round(updates.swahiliProgress)));
    if (updates.englishProgress !== undefined)
      cleanPayload.englishProgress = Math.max(0, Math.min(100, Math.round(updates.englishProgress)));
    if (updates.completedLessonsCount !== undefined)
      cleanPayload.completedLessonsCount = Math.max(0, Math.min(10000, Math.round(updates.completedLessonsCount)));
    if (updates.quizScore !== undefined)
      cleanPayload.quizScore = Math.max(0, Math.min(100, Math.round(updates.quizScore)));
    if (updates.certificateEarned !== undefined) cleanPayload.certificateEarned = updates.certificateEarned;
    if (updates.discoverable !== undefined) cleanPayload.discoverable = updates.discoverable;
    if (updates.joiningCode !== undefined) cleanPayload.joiningCode = updates.joiningCode.trim().slice(0, 32);

    await updateDoc(doc(db, 'studentProfiles', uid), cleanPayload);

    if (privateGoalNote !== undefined || privatePhone !== undefined) {
      const privatePayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (privateGoalNote !== undefined) {
        privatePayload.privateGoalNote = privateGoalNote.trim().slice(0, 500);
      }
      if (privatePhone !== undefined) {
        privatePayload.phoneCountryCode = privatePhone.phoneCountryCode.trim().slice(0, 8);
        privatePayload.phoneNumber = privatePhone.phoneNumber.trim().slice(0, 32);
      }
      await updateDoc(doc(db, 'studentPrivate', uid), privatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchDiscoverableStudents(): Promise<StudentProfileDoc[]> {
  try {
    const q = query(
      collection(db, 'studentProfiles'),
      where('discoverable', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudentProfileDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studentProfiles');
  }
}

// ---------------------------------------------------------
// Real-Time Chat System (1:1 & Practice Groups)
// ---------------------------------------------------------
export function subscribeMyChats(
  uid: string,
  onData: (chats: ChatRoomDoc[]) => void
) {
  const path = 'chats';
  const q = query(
    collection(db, path),
    where('memberUids', 'array-contains', uid),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ChatRoomDoc, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createLanguageChatRoom(params: {
  creator: StudentProfileDoc;
  members: StudentProfileDoc[];
  title: string;
  chatType: 'direct' | 'group';
  languageFocus: LearningTrack;
}): Promise<string> {
  const { creator, members, title, chatType, languageFocus } = params;
  const uniqueMembers = Array.from(
    new Map([creator, ...members].map((m) => [m.uid, m])).values()
  ).slice(0, MAX_CHAT_MEMBERS);
  const memberUids = uniqueMembers.map((m) => m.uid);

  const chatRef = doc(collection(db, 'chats'));
  const chatId = chatRef.id;
  const batch = writeBatch(db);

  batch.set(chatRef, {
    title: title.trim().slice(0, 100),
    chatType,
    languageFocus,
    createdBy: creator.uid,
    memberUids,
    lastMessagePreview: 'Room opened for Swahili & English practice',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const member of uniqueMembers) {
    batch.set(doc(db, 'chats', chatId, 'members', member.uid), {
      uid: member.uid,
      chatId,
      displayName: member.displayName.slice(0, 80),
      country: member.country.slice(0, 80),
      role: member.uid === creator.uid ? 'creator' : 'member',
      joinedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `chats/${chatId}`);
  }
}

export function subscribeChatMessages(
  chatId: string,
  onData: (messages: ChatMessageDoc[]) => void
) {
  const path = `chats/${chatId}/messages`;
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ChatMessageDoc, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function sendChatMessage(params: {
  chatId: string;
  senderId: string;
  senderName: string;
  messageType: 'text' | 'image' | 'voice';
  text: string;
  mediaDataUrl?: string;
}): Promise<void> {
  const { chatId, senderId, senderName, messageType, text, mediaDataUrl } = params;
  const msgPath = `chats/${chatId}/messages`;
  try {
    const payload: Record<string, unknown> = {
      senderId,
      senderName: senderName.slice(0, 80),
      messageType,
      text: text.trim().slice(0, 1500),
      createdAt: serverTimestamp(),
    };
    if (mediaDataUrl) {
      payload.mediaDataUrl = mediaDataUrl.slice(0, 220000);
    }
    await addDoc(collection(db, 'chats', chatId, 'messages'), payload);

    const preview =
      messageType === 'voice'
        ? 'Voice note sent'
        : messageType === 'image'
        ? 'Shared a photo'
        : text.trim().slice(0, 150);

    await updateDoc(doc(db, 'chats', chatId), {
      lastMessagePreview: preview,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath);
  }
}

// ---------------------------------------------------------
// WebRTC Voice, Video & Teacher Live Lessons
// ---------------------------------------------------------
export function subscribeIncomingOrLessonCalls(
  uid: string,
  onRooms: (rooms: CallRoomDoc[]) => void
) {
  const path = 'callRooms';
  const q = query(
    collection(db, path),
    where('allowedUids', 'array-contains', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rooms = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CallRoomDoc, 'id'>) }))
        .filter((r) => r.status !== 'ended');
      onRooms(rooms);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeOpenTeacherLessons(onRooms: (rooms: CallRoomDoc[]) => void) {
  const path = 'callRooms';
  const q = query(collection(db, path), where('callMode', '==', 'lesson'), limit(15));
  return onSnapshot(
    q,
    (snap) => {
      const rooms = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CallRoomDoc, 'id'>) }))
        .filter((r) => r.status !== 'ended');
      onRooms(rooms);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createCallRoom(params: {
  callerId: string;
  callerName: string;
  calleeId: string;
  calleeName: string;
  callMode: 'voice' | 'video' | 'lesson';
  offerSdp: string;
}): Promise<string> {
  const allowedUids = Array.from(new Set([params.callerId, params.calleeId])).slice(
    0,
    MAX_CALL_ALLOWED_UIDS
  );
  try {
    const ref = await addDoc(collection(db, 'callRooms'), {
      callerId: params.callerId,
      callerName: params.callerName.slice(0, 80),
      calleeId: params.calleeId,
      calleeName: params.calleeName.slice(0, 80),
      callMode: params.callMode,
      status: 'ringing',
      allowedUids,
      offerSdp: params.offerSdp.slice(0, 30000),
      answerSdp: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'callRooms');
  }
}

export async function answerCallRoom(
  roomId: string,
  answerSdp: string,
  lessonJoiner?: { uid: string; name: string; existingAllowedUids: string[] }
): Promise<void> {
  try {
    if (lessonJoiner) {
      const merged = Array.from(new Set([...lessonJoiner.existingAllowedUids, lessonJoiner.uid])).slice(
        0,
        MAX_CALL_ALLOWED_UIDS
      );
      await updateDoc(doc(db, 'callRooms', roomId), {
        answerSdp: answerSdp.slice(0, 30000),
        status: 'active',
        allowedUids: merged,
        calleeId: lessonJoiner.uid,
        calleeName: lessonJoiner.name.slice(0, 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'callRooms', roomId), {
        answerSdp: answerSdp.slice(0, 30000),
        status: 'active',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `callRooms/${roomId}`);
  }
}

export async function endCallRoom(roomId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'callRooms', roomId), {
      status: 'ended',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `callRooms/${roomId}`);
  }
}

export async function addIceCandidateDoc(
  roomId: string,
  senderId: string,
  candidateJson: string
): Promise<void> {
  try {
    await addDoc(collection(db, 'callRooms', roomId, 'candidates'), {
      senderId,
      candidateJson: candidateJson.slice(0, 2000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `callRooms/${roomId}/candidates`);
  }
}

// ---------------------------------------------------------
// Public Catalog & Admin Content Management
// ---------------------------------------------------------
export async function fetchPublishedBooks(): Promise<RemoteLibraryBookDoc[]> {
  try {
    const q = query(collection(db, 'libraryBooks'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RemoteLibraryBookDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'libraryBooks');
  }
}

export async function fetchPublishedVideos(): Promise<RemoteVideoLessonDoc[]> {
  try {
    const q = query(collection(db, 'videoLessons'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RemoteVideoLessonDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'videoLessons');
  }
}

export async function fetchPublishedOnlineClasses(): Promise<OnlineClassDoc[]> {
  try {
    const q = query(collection(db, 'onlineClasses'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OnlineClassDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'onlineClasses');
  }
}

export async function fetchPublishedAnnouncements(): Promise<AnnouncementDoc[]> {
  try {
    const q = query(collection(db, 'announcements'), where('published', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'announcements');
  }
}

// Student & Admin Enquiries
export async function fetchMyEnquiries(uid: string): Promise<StudentEnquiryDoc[]> {
  try {
    const q = query(collection(db, 'enquiries'), where('studentId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentEnquiryDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function submitStudentEnquiry(params: {
  studentId: string;
  studentName: string;
  subject: string;
  message: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'enquiries'), {
      studentId: params.studentId,
      studentName: params.studentName.trim().slice(0, 80),
      subject: params.subject.trim().slice(0, 120),
      message: params.message.trim().slice(0, 1200),
      status: 'open',
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'enquiries');
  }
}

// Admin Dashboard Operations
export async function adminFetchAllStudents(): Promise<StudentProfileDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'studentProfiles'), limit(100)));
    return snap.docs.map((d) => d.data() as StudentProfileDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'studentProfiles');
  }
}

export async function adminUpdateStudentRole(
  uid: string,
  role: 'student' | 'teacher'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'studentProfiles', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `studentProfiles/${uid}`);
  }
}

export async function adminCreateLibraryBook(
  createdBy: string,
  book: Omit<RemoteLibraryBookDoc, 'id' | 'createdBy' | 'published'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'libraryBooks'), {
      title: book.title.trim().slice(0, 120),
      subtitle: book.subtitle.trim().slice(0, 160),
      genre: book.genre.trim().slice(0, 60),
      language: book.language,
      level: book.level,
      author: book.author.trim().slice(0, 80),
      summary: book.summary.trim().slice(0, 600),
      bodyText: book.bodyText.trim().slice(0, 12000),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'libraryBooks');
  }
}

export async function adminDeleteDoc(
  collectionName:
    | 'libraryBooks'
    | 'videoLessons'
    | 'onlineClasses'
    | 'announcements'
    | 'enquiries'
    | 'courses'
    | 'physicalClasses'
    | 'learningResources'
    | 'paymentRecords',
  id: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

export async function adminCreateVideoLesson(
  createdBy: string,
  lesson: Omit<RemoteVideoLessonDoc, 'id' | 'createdBy' | 'published'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'videoLessons'), {
      title: lesson.title.trim().slice(0, 140),
      category: lesson.category.trim().slice(0, 80),
      language: lesson.language,
      level: lesson.level,
      duration: lesson.duration.trim().slice(0, 20),
      instructor: lesson.instructor.trim().slice(0, 80),
      videoUrl: (lesson.videoUrl || '').trim().slice(0, 500),
      summary: lesson.summary.trim().slice(0, 600),
      speakingExercise: lesson.speakingExercise.trim().slice(0, 400),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'videoLessons');
  }
}

export async function adminCreateOnlineClass(
  createdBy: string,
  cls: Omit<OnlineClassDoc, 'id' | 'createdBy' | 'published'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'onlineClasses'), {
      title: cls.title.trim().slice(0, 120),
      teacherName: cls.teacherName.trim().slice(0, 80),
      language: cls.language,
      level: cls.level.trim().slice(0, 50),
      scheduleLabel: cls.scheduleLabel.trim().slice(0, 120),
      platform: cls.platform.trim().slice(0, 60),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'onlineClasses');
  }
}

export async function adminCreateAnnouncement(
  createdBy: string,
  title: string,
  body: string
): Promise<void> {
  try {
    await addDoc(collection(db, 'announcements'), {
      title: title.trim().slice(0, 120),
      body: body.trim().slice(0, 1000),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'announcements');
  }
}

export function subscribeMyEnquiries(
  studentId: string,
  onData: (items: StudentEnquiryDoc[]) => void
) {
  const q = query(
    collection(db, 'enquiries'),
    where('studentId', '==', studentId),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StudentEnquiryDoc, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'enquiries');
    }
  );
}

export function subscribeAllEnquiries(
  onData: (items: StudentEnquiryDoc[]) => void
) {
  const q = query(collection(db, 'enquiries'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StudentEnquiryDoc, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'enquiries');
    }
  );
}

export async function adminFetchAllEnquiries(): Promise<StudentEnquiryDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'enquiries'), limit(60)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentEnquiryDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function adminReplyToEnquiry(enquiryId: string, adminReply: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      adminReply: adminReply.trim().slice(0, 1200),
      status: 'answered',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

// ---------------------------------------------------------
// Extended Admin SaaS Dashboard Modules
// ---------------------------------------------------------
export interface CourseDoc {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  category: string;
  durationWeeks: number;
  priceUsd: number;
  priceTzs: number;
  summary: string;
  instructor: string;
  published: boolean;
  createdBy: string;
}

export interface PhysicalClassDoc {
  id: string;
  title: string;
  location: string;
  teacherName: string;
  scheduleLabel: string;
  capacity: number;
  level: string;
  published: boolean;
  createdBy: string;
}

export interface LearningResourceDoc {
  id: string;
  title: string;
  resourceType: 'PDF' | 'Audio' | 'Book' | 'Ngonjera' | 'Tamthilia' | 'Mashairi' | 'Worksheet';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  url?: string;
  description: string;
  published: boolean;
  createdBy: string;
}

export interface PaymentRecordDoc {
  id: string;
  studentName: string;
  studentJoiningCode?: string;
  packageName: string;
  amountUsd: number;
  amountTzs: number;
  method: string;
  reference?: string;
  status: 'pending' | 'verified' | 'rejected';
  notes?: string;
  createdBy: string;
}

export interface SiteConfigDoc {
  academyName: string;
  tagline: string;
  bannerText?: string;
  supportEmail: string;
  nmbAccountName: string;
  nmbAccountNumber: string;
  updatedBy: string;
}

export async function adminToggleStudentCertificate(
  uid: string,
  certificateEarned: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'studentProfiles', uid), {
      certificateEarned,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `studentProfiles/${uid}`);
  }
}

export async function adminFetchCourses(): Promise<CourseDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'courses'), limit(60)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CourseDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'courses');
  }
}

export async function adminCreateCourse(
  createdBy: string,
  course: Omit<CourseDoc, 'id' | 'createdBy' | 'published'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'courses'), {
      title: course.title.trim().slice(0, 100),
      level: course.level,
      category: course.category.trim().slice(0, 60),
      durationWeeks: Math.max(1, Math.min(104, Math.round(course.durationWeeks))),
      priceUsd: Math.max(0, Math.min(100000, Number(course.priceUsd))),
      priceTzs: Math.max(0, Math.min(500000000, Math.round(Number(course.priceTzs)))),
      summary: course.summary.trim().slice(0, 600),
      instructor: course.instructor.trim().slice(0, 80),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'courses');
  }
}

export async function adminFetchPhysicalClasses(): Promise<PhysicalClassDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'physicalClasses'), limit(40)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PhysicalClassDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'physicalClasses');
  }
}

export async function adminCreatePhysicalClass(
  createdBy: string,
  cls: Omit<PhysicalClassDoc, 'id' | 'createdBy' | 'published'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'physicalClasses'), {
      title: cls.title.trim().slice(0, 120),
      location: cls.location.trim().slice(0, 120),
      teacherName: cls.teacherName.trim().slice(0, 80),
      scheduleLabel: cls.scheduleLabel.trim().slice(0, 120),
      capacity: Math.max(1, Math.min(500, Math.round(Number(cls.capacity)))),
      level: cls.level.trim().slice(0, 50),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'physicalClasses');
  }
}

export async function adminFetchLearningResources(): Promise<LearningResourceDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'learningResources'), limit(80)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LearningResourceDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'learningResources');
  }
}

export async function adminCreateLearningResource(
  createdBy: string,
  res: Omit<LearningResourceDoc, 'id' | 'createdBy' | 'published'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'learningResources'), {
      title: res.title.trim().slice(0, 120),
      resourceType: res.resourceType,
      level: res.level,
      url: (res.url || '').trim().slice(0, 500),
      description: res.description.trim().slice(0, 600),
      published: true,
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'learningResources');
  }
}

export async function adminFetchPayments(): Promise<PaymentRecordDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'paymentRecords'), limit(100)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PaymentRecordDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'paymentRecords');
  }
}

export async function adminCreatePaymentRecord(
  createdBy: string,
  payment: Omit<PaymentRecordDoc, 'id' | 'createdBy'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'paymentRecords'), {
      studentName: payment.studentName.trim().slice(0, 80),
      studentJoiningCode: (payment.studentJoiningCode || '').trim().slice(0, 32),
      packageName: payment.packageName.trim().slice(0, 80),
      amountUsd: Math.max(0, Math.min(100000, Number(payment.amountUsd))),
      amountTzs: Math.max(0, Math.min(500000000, Math.round(Number(payment.amountTzs)))),
      method: payment.method.trim().slice(0, 50),
      reference: (payment.reference || '').trim().slice(0, 80),
      status: payment.status,
      notes: (payment.notes || '').trim().slice(0, 300),
      createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'paymentRecords');
  }
}

export async function adminUpdatePaymentStatus(
  paymentId: string,
  status: 'pending' | 'verified' | 'rejected'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'paymentRecords', paymentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `paymentRecords/${paymentId}`);
  }
}

export async function adminFetchActiveCalls(): Promise<CallRoomDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, 'callRooms'), limit(30)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CallRoomDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'callRooms');
  }
}

export async function fetchSiteConfig(): Promise<SiteConfigDoc | null> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'default'));
    return snap.exists() ? (snap.data() as SiteConfigDoc) : null;
  } catch {
    return null;
  }
}

export async function adminSaveSiteConfig(
  updatedBy: string,
  cfg: Omit<SiteConfigDoc, 'updatedBy'>
): Promise<void> {
  try {
    await setDoc(doc(db, 'siteConfig', 'default'), {
      academyName: cfg.academyName.trim().slice(0, 100),
      tagline: cfg.tagline.trim().slice(0, 200),
      bannerText: (cfg.bannerText || '').trim().slice(0, 280),
      supportEmail: cfg.supportEmail.trim().slice(0, 160),
      nmbAccountName: cfg.nmbAccountName.trim().slice(0, 80),
      nmbAccountNumber: cfg.nmbAccountNumber.trim().slice(0, 40),
      updatedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/default');
  }
}

