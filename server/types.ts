export type UserRole = 'student' | 'teacher' | 'admin';
export type AccountStatus = 'active' | 'suspended';

export interface LearningProgress {
  completedLessons: string[];
  booksRead: string[];
  videosWatched: string[];
  quizScores: Record<string, number>;
}

export interface CertificateRecord {
  id: string;
  studentId: string;
  studentName: string;
  track: 'Swahili' | 'English';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  scorePercent: number;
  issuedAt: string;
  verificationCode: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  country: string;
  avatarUrl: string;
  bio: string;
  nativeLanguage: string;
  learningTrack: 'Swahili' | 'English' | 'Both';
  role: UserRole;
  status: AccountStatus;
  createdAt: string;
  progress: LearningProgress;
  certificates: CertificateRecord[];
}

export interface PublicUserProfile {
  id: string;
  fullName: string;
  email: string;
  country: string;
  avatarUrl: string;
  bio: string;
  nativeLanguage: string;
  learningTrack: 'Swahili' | 'English' | 'Both';
  role: UserRole;
  status: AccountStatus;
  createdAt: string;
  progress: LearningProgress;
  certificates: CertificateRecord[];
}

export type LibraryCategory =
  | 'Ngonjera'
  | 'Tamthilia'
  | 'Mashairi'
  | 'Riwaya'
  | 'Short stories'
  | 'Swahili grammar books'
  | 'English grammar books'
  | 'Swahili and English dictionaries'
  | 'Proverbs and traditional expressions';

export interface BookChapter {
  title: string;
  swahiliText: string;
  englishNotes: string;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  category: LibraryCategory;
  language: 'Swahili' | 'English' | 'Bilingual';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  summary: string;
  coverImage?: string;
  chapters: BookChapter[];
  createdAt: string;
}

export type VideoCategory =
  | 'Learn Swahili (Beginner to Advanced)'
  | 'Learn English (Beginner to Advanced)'
  | 'Swahili Pronunciation'
  | 'English Pronunciation'
  | 'Everyday Conversations'
  | 'Grammar Lessons'
  | 'Vocabulary Lessons'
  | 'Listening & Speaking Exercises'
  | 'Swahili Culture & Traditions';

export interface VideoLesson {
  id: string;
  title: string;
  instructor: string;
  category: VideoCategory;
  language: 'Swahili' | 'English';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  keyPhrases: Array<{ phrase: string; translation: string; phonetic: string }>;
  transcript: string;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  type: 'group' | 'direct';
  description: string;
  languageFocus: 'Swahili' | 'English' | 'Bilingual';
  memberIds: string[];
  createdBy: string;
  createdAt: string;
}

export type MessageKind = 'text' | 'image' | 'voice';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderCountry: string;
  senderAvatar: string;
  kind: MessageKind;
  text: string;
  mediaDataUrl?: string;
  durationSeconds?: number;
  createdAt: string;
}

export interface OnlineClassSession {
  id: string;
  title: string;
  teacherName: string;
  language: 'Swahili' | 'English';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  scheduleLabel: string;
  topic: string;
  status: 'live' | 'scheduled';
  roomCode: string;
  createdAt: string;
}

export interface StudentEnquiry {
  id: string;
  studentName: string;
  email: string;
  country: string;
  subject: string;
  message: string;
  status: 'open' | 'replied';
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  body: string;
  audience: 'All Students' | 'Swahili Track' | 'English Track';
  createdAt: string;
}

export interface PlatformDatabase {
  users: UserAccount[];
  books: LibraryBook[];
  videos: VideoLesson[];
  chatRooms: ChatRoom[];
  messages: ChatMessage[];
  onlineClasses: OnlineClassSession[];
  enquiries: StudentEnquiry[];
  announcements: PlatformAnnouncement[];
  adminPasscodeHash: string | null;
}
