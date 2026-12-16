import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createInitialSeedDatabase } from './seedData';
import { hashPassword, sanitizeText, verifyPassword } from './security';
import {
  AccountStatus,
  CertificateRecord,
  ChatMessage,
  ChatRoom,
  LibraryBook,
  OnlineClassSession,
  PlatformAnnouncement,
  PlatformDatabase,
  PublicUserProfile,
  StudentEnquiry,
  UserAccount,
  UserRole,
  VideoLesson,
} from './types';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'platform-db.json');

export function toPublicUser(user: UserAccount): PublicUserProfile {
  const { passwordHash: _omitted, ...publicPart } = user;
  return publicPart;
}

export class PlatformStore {
  private db: PlatformDatabase;
  private filePath: string;

  constructor(filePath = DB_PATH) {
    this.filePath = filePath;
    this.db = this.load();
  }

  private load(): PlatformDatabase {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw) as PlatformDatabase;
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.books)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Could not read existing platform DB, initializing fresh seed:', err);
    }
    const seed = createInitialSeedDatabase();
    this.persist(seed);
    return seed;
  }

  private persist(data: PlatformDatabase = this.db): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  // --- Accounts & Profiles ---

  createStudentAccount(input: {
    fullName: string;
    email: string;
    password: string;
    country: string;
    avatarUrl: string;
    learningTrack: 'Swahili' | 'English' | 'Both';
    nativeLanguage: string;
  }): PublicUserProfile {
    const email = sanitizeText(input.email, 160).toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please provide a valid email address.');
    }
    if (this.db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }
    const fullName = sanitizeText(input.fullName, 100);
    if (!fullName) {
      throw new Error('Full name is required.');
    }
    if (!input.password || input.password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const user: UserAccount = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      passwordHash: hashPassword(input.password),
      country: sanitizeText(input.country, 80) || 'International',
      avatarUrl: input.avatarUrl || '/src/assets/images/zanzibar_beach_shore_1797373160657.jpg',
      bio: `Learning ${input.learningTrack} in the Learn Swahili with Asaa community.`,
      nativeLanguage: sanitizeText(input.nativeLanguage, 60) || 'English',
      learningTrack: input.learningTrack,
      role: 'student',
      status: 'active',
      createdAt: new Date().toISOString(),
      progress: {
        completedLessons: [],
        booksRead: [],
        videosWatched: [],
        quizScores: {},
      },
      certificates: [],
    };

    this.db.users.push(user);
    // Add new student to default group rooms
    for (const room of this.db.chatRooms) {
      if (room.type === 'group' && !room.memberIds.includes(user.id)) {
        room.memberIds.push(user.id);
      }
    }
    this.persist();
    return toPublicUser(user);
  }

  authenticateStudent(email: string, password: string): PublicUserProfile {
    const normalized = sanitizeText(email, 160).toLowerCase();
    const user = this.db.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      throw new Error('Invalid email or password.');
    }
    if (user.status === 'suspended') {
      throw new Error('This account has been suspended. Please contact the administrator.');
    }
    return toPublicUser(user);
  }

  getUserById(userId: string): PublicUserProfile | null {
    const user = this.db.users.find((u) => u.id === userId);
    return user ? toPublicUser(user) : null;
  }

  listCommunityDirectory(): PublicUserProfile[] {
    return this.db.users.filter((u) => u.status === 'active').map(toPublicUser);
  }

  listAllUsersForAdmin(): PublicUserProfile[] {
    return this.db.users.map(toPublicUser);
  }

  updateStudentProfile(
    userId: string,
    updates: Partial<
      Pick<UserAccount, 'fullName' | 'country' | 'avatarUrl' | 'bio' | 'nativeLanguage' | 'learningTrack'>
    >
  ): PublicUserProfile {
    const user = this.db.users.find((u) => u.id === userId);
    if (!user) throw new Error('Account not found.');

    if (typeof updates.fullName === 'string' && updates.fullName.trim()) {
      user.fullName = sanitizeText(updates.fullName, 100);
    }
    if (typeof updates.country === 'string' && updates.country.trim()) {
      user.country = sanitizeText(updates.country, 80);
    }
    if (typeof updates.avatarUrl === 'string' && updates.avatarUrl.trim()) {
      user.avatarUrl = updates.avatarUrl.trim();
    }
    if (typeof updates.bio === 'string') {
      user.bio = sanitizeText(updates.bio, 300);
    }
    if (typeof updates.nativeLanguage === 'string' && updates.nativeLanguage.trim()) {
      user.nativeLanguage = sanitizeText(updates.nativeLanguage, 60);
    }
    if (
      updates.learningTrack === 'Swahili' ||
      updates.learningTrack === 'English' ||
      updates.learningTrack === 'Both'
    ) {
      user.learningTrack = updates.learningTrack;
    }

    // Update sender metadata on user's chat messages for consistency
    for (const msg of this.db.messages) {
      if (msg.senderId === user.id) {
        msg.senderName = user.fullName;
        msg.senderCountry = user.country;
        msg.senderAvatar = user.avatarUrl;
      }
    }

    this.persist();
    return toPublicUser(user);
  }

  adminUpdateUser(
    userId: string,
    updates: { role?: UserRole; status?: AccountStatus }
  ): PublicUserProfile {
    const user = this.db.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found.');
    if (updates.role) user.role = updates.role;
    if (updates.status) user.status = updates.status;
    this.persist();
    return toPublicUser(user);
  }

  // --- Progress, Quizzes & Certificates ---

  recordProgress(
    userId: string,
    kind: 'lesson' | 'book' | 'video',
    itemId: string
  ): PublicUserProfile {
    const user = this.db.users.find((u) => u.id === userId);
    if (!user) throw new Error('Account not found.');

    const cleanId = sanitizeText(itemId, 80);
    if (!cleanId) throw new Error('Invalid progress item.');

    if (kind === 'lesson' && !user.progress.completedLessons.includes(cleanId)) {
      user.progress.completedLessons.push(cleanId);
    }
    if (kind === 'book' && !user.progress.booksRead.includes(cleanId)) {
      user.progress.booksRead.push(cleanId);
    }
    if (kind === 'video' && !user.progress.videosWatched.includes(cleanId)) {
      user.progress.videosWatched.push(cleanId);
    }

    this.persist();
    return toPublicUser(user);
  }

  submitQuizResult(input: {
    userId: string;
    quizId: string;
    track: 'Swahili' | 'English';
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    scorePercent: number;
  }): { profile: PublicUserProfile; issuedCertificate: CertificateRecord | null } {
    const user = this.db.users.find((u) => u.id === input.userId);
    if (!user) throw new Error('Account not found.');

    const clampedScore = Math.max(0, Math.min(100, Math.round(input.scorePercent)));
    const prevBest = user.progress.quizScores[input.quizId] ?? 0;
    user.progress.quizScores[input.quizId] = Math.max(prevBest, clampedScore);

    let issuedCertificate: CertificateRecord | null = null;
    if (clampedScore >= 70) {
      const existing = user.certificates.find(
        (c) => c.track === input.track && c.level === input.level
      );
      if (!existing) {
        issuedCertificate = {
          id: `cert-${crypto.randomUUID().slice(0, 8)}`,
          studentId: user.id,
          studentName: user.fullName,
          track: input.track,
          level: input.level,
          scorePercent: clampedScore,
          issuedAt: new Date().toISOString(),
          verificationCode: `ASAA-${input.track.slice(0, 2).toUpperCase()}-${Math.floor(
            100000 + Math.random() * 900000
          )}`,
        };
        user.certificates.push(issuedCertificate);
      } else if (clampedScore > existing.scorePercent) {
        existing.scorePercent = clampedScore;
        issuedCertificate = existing;
      }
    }

    this.persist();
    return { profile: toPublicUser(user), issuedCertificate };
  }

  // --- Digital Library ---

  listBooks(): LibraryBook[] {
    return this.db.books;
  }

  addBook(input: Omit<LibraryBook, 'id' | 'createdAt'>): LibraryBook {
    const book: LibraryBook = {
      ...input,
      id: `book-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(input.title, 160),
      author: sanitizeText(input.author, 100),
      summary: sanitizeText(input.summary, 400),
      createdAt: new Date().toISOString(),
    };
    this.db.books.unshift(book);
    this.persist();
    return book;
  }

  deleteBook(bookId: string): void {
    this.db.books = this.db.books.filter((b) => b.id !== bookId);
    this.persist();
  }

  // --- Educational Videos ---

  listVideos(): VideoLesson[] {
    return this.db.videos;
  }

  addVideo(input: Omit<VideoLesson, 'id' | 'createdAt'>): VideoLesson {
    const video: VideoLesson = {
      ...input,
      id: `vid-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(input.title, 160),
      instructor: sanitizeText(input.instructor, 100),
      description: sanitizeText(input.description, 500),
      createdAt: new Date().toISOString(),
    };
    this.db.videos.unshift(video);
    this.persist();
    return video;
  }

  deleteVideo(videoId: string): void {
    this.db.videos = this.db.videos.filter((v) => v.id !== videoId);
    this.persist();
  }

  // --- Chat & Group Rooms ---

  listChatRoomsForUser(userId?: string): ChatRoom[] {
    return this.db.chatRooms.filter(
      (r) => r.type === 'group' || (userId ? r.memberIds.includes(userId) : false)
    );
  }

  createGroupChat(input: {
    name: string;
    description: string;
    languageFocus: 'Swahili' | 'English' | 'Bilingual';
    createdBy: string;
    memberIds?: string[];
  }): ChatRoom {
    const room: ChatRoom = {
      id: `room-${crypto.randomUUID().slice(0, 8)}`,
      name: sanitizeText(input.name, 80),
      type: 'group',
      description: sanitizeText(input.description, 220),
      languageFocus: input.languageFocus,
      memberIds: Array.from(new Set([input.createdBy, ...(input.memberIds ?? [])])),
      createdBy: input.createdBy,
      createdAt: new Date().toISOString(),
    };
    this.db.chatRooms.push(room);
    this.persist();
    return room;
  }

  getOrCreateDirectRoom(userAId: string, userBId: string): ChatRoom {
    const existing = this.db.chatRooms.find(
      (r) =>
        r.type === 'direct' &&
        r.memberIds.includes(userAId) &&
        r.memberIds.includes(userBId)
    );
    if (existing) return existing;

    const userB = this.db.users.find((u) => u.id === userBId);
    const userA = this.db.users.find((u) => u.id === userAId);
    const room: ChatRoom = {
      id: `dm-${crypto.randomUUID().slice(0, 8)}`,
      name: `${userA?.fullName ?? 'Student'} & ${userB?.fullName ?? 'Partner'}`,
      type: 'direct',
      description: 'Private language practice conversation',
      languageFocus: 'Bilingual',
      memberIds: [userAId, userBId],
      createdBy: userAId,
      createdAt: new Date().toISOString(),
    };
    this.db.chatRooms.push(room);
    this.persist();
    return room;
  }

  listMessages(roomId: string): ChatMessage[] {
    return this.db.messages.filter((m) => m.roomId === roomId).slice(-100);
  }

  addMessage(input: {
    roomId: string;
    senderId: string;
    kind: 'text' | 'image' | 'voice';
    text: string;
    mediaDataUrl?: string;
    durationSeconds?: number;
  }): ChatMessage {
    const sender = this.db.users.find((u) => u.id === input.senderId);
    const room = this.db.chatRooms.find((r) => r.id === input.roomId);
    if (!sender || !room) throw new Error('Invalid chat room or sender.');

    const msg: ChatMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      roomId: room.id,
      senderId: sender.id,
      senderName: sender.fullName,
      senderCountry: sender.country,
      senderAvatar: sender.avatarUrl,
      kind: input.kind,
      text: sanitizeText(input.text, 1000),
      mediaDataUrl: input.mediaDataUrl,
      durationSeconds: input.durationSeconds,
      createdAt: new Date().toISOString(),
    };
    this.db.messages.push(msg);
    if (this.db.messages.length > 500) {
      this.db.messages = this.db.messages.slice(-500);
    }
    this.persist();
    return msg;
  }

  // --- Online Classes ---

  listOnlineClasses(): OnlineClassSession[] {
    return this.db.onlineClasses;
  }

  createOnlineClass(input: Omit<OnlineClassSession, 'id' | 'createdAt' | 'roomCode'>): OnlineClassSession {
    const session: OnlineClassSession = {
      ...input,
      id: `cls-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(input.title, 140),
      teacherName: sanitizeText(input.teacherName, 80),
      scheduleLabel: sanitizeText(input.scheduleLabel, 80),
      topic: sanitizeText(input.topic, 260),
      roomCode: `asaa-${crypto.randomUUID().slice(0, 6)}`,
      createdAt: new Date().toISOString(),
    };
    this.db.onlineClasses.unshift(session);
    this.persist();
    return session;
  }

  toggleOnlineClassStatus(classId: string): OnlineClassSession | null {
    const cls = this.db.onlineClasses.find((c) => c.id === classId);
    if (!cls) return null;
    cls.status = cls.status === 'live' ? 'scheduled' : 'live';
    this.persist();
    return cls;
  }

  deleteOnlineClass(classId: string): void {
    this.db.onlineClasses = this.db.onlineClasses.filter((c) => c.id !== classId);
    this.persist();
  }

  // --- Enquiries ---

  listEnquiries(): StudentEnquiry[] {
    return this.db.enquiries;
  }

  createEnquiry(input: {
    studentName: string;
    email: string;
    country: string;
    subject: string;
    message: string;
  }): StudentEnquiry {
    const enquiry: StudentEnquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      studentName: sanitizeText(input.studentName, 100),
      email: sanitizeText(input.email, 160),
      country: sanitizeText(input.country, 80) || 'International',
      subject: sanitizeText(input.subject, 140),
      message: sanitizeText(input.message, 1000),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    this.db.enquiries.unshift(enquiry);
    this.persist();
    return enquiry;
  }

  replyToEnquiry(enquiryId: string, replyText: string): StudentEnquiry {
    const enquiry = this.db.enquiries.find((e) => e.id === enquiryId);
    if (!enquiry) throw new Error('Enquiry not found.');
    enquiry.adminReply = sanitizeText(replyText, 1000);
    enquiry.status = 'replied';
    enquiry.repliedAt = new Date().toISOString();
    this.persist();
    return enquiry;
  }

  // --- Announcements ---

  listAnnouncements(): PlatformAnnouncement[] {
    return this.db.announcements;
  }

  addAnnouncement(input: Omit<PlatformAnnouncement, 'id' | 'createdAt'>): PlatformAnnouncement {
    const ann: PlatformAnnouncement = {
      id: `ann-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(input.title, 140),
      body: sanitizeText(input.body, 600),
      audience: input.audience,
      createdAt: new Date().toISOString(),
    };
    this.db.announcements.unshift(ann);
    this.persist();
    return ann;
  }

  deleteAnnouncement(announcementId: string): void {
    this.db.announcements = this.db.announcements.filter((a) => a.id !== announcementId);
    this.persist();
  }

  // --- Admin Credential Bootstrap / Verification ---

  isAdminClaimed(): boolean {
    return Boolean(this.db.adminPasscodeHash);
  }

  claimAdminPasscode(passcode: string): void {
    if (this.db.adminPasscodeHash) {
      throw new Error('Admin passcode has already been claimed.');
    }
    if (!passcode || passcode.length < 6) {
      throw new Error('Admin passcode must be at least 6 characters.');
    }
    this.db.adminPasscodeHash = hashPassword(passcode);
    this.persist();
  }

  verifyClaimedAdminPasscode(passcode: string): boolean {
    if (!this.db.adminPasscodeHash) return false;
    return verifyPassword(passcode, this.db.adminPasscodeHash);
  }
}
