import type { LearningTrack, StudentLevel } from '../services/firebaseDb';

export interface LearningProgressState {
  watchedVideoIds: string[];
  readBookIds: string[];
  completedTrackIds: string[];
  studiedAttractionIds: string[];
  bestQuizPercentage: number;
  certificateEarned: boolean;
  updatedAtIso: string;
}

export interface LocalLearnerProfile {
  displayName: string;
  country: string;
  bio: string;
  photoDataUrl: string;
  learningTrack: LearningTrack;
  level: StudentLevel;
  privateGoalNote: string;
  discoverable: boolean;
  phoneCountryIso?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  joiningCode?: string;
  joinedAtIso?: string;
}

export interface ProgramProgressMetric {
  id: 'swahili' | 'english' | 'library' | 'videos' | 'attractions' | 'quiz';
  title: string;
  subtitle: string;
  completed: number;
  total: number;
  percentage: number;
  accentHex: string;
  targetSection: 'language-academy' | 'digital-library' | 'video-centre' | 'zanzibar-attractions';
}

export interface DashboardProgressSummary {
  overallPercentage: number;
  totalCompletedItems: number;
  totalAvailableItems: number;
  swahiliPercentage: number;
  englishPercentage: number;
  libraryPercentage: number;
  videoPercentage: number;
  attractionsPercentage: number;
  quizPercentage: number;
  certificateEarned: boolean;
  programs: ProgramProgressMetric[];
  nextStepLabel: string;
  nextStepTarget: 'language-academy' | 'digital-library' | 'video-centre' | 'zanzibar-attractions';
}

export interface CatalogTotals {
  totalVideos: number;
  swahiliVideoIds: string[];
  englishVideoIds: string[];
  totalBooks: number;
  swahiliBookIds: string[];
  englishBookIds: string[];
  totalAttractions: number;
}

export const PROGRESS_STORAGE_KEY = 'asaa_learning_progress_v1';
export const LOCAL_PROFILE_STORAGE_KEY = 'asaa_local_learner_profile_v1';

export function createDefaultProgressState(): LearningProgressState {
  return {
    watchedVideoIds: [],
    readBookIds: [],
    completedTrackIds: [],
    studiedAttractionIds: [],
    bestQuizPercentage: 0,
    certificateEarned: false,
    updatedAtIso: new Date().toISOString(),
  };
}

export function createDefaultLocalProfile(): LocalLearnerProfile {
  return {
    displayName: 'New Learner',
    country: 'Zanzibar / International',
    bio: 'Building fluency in Swahili and English with Learn Swahili With Asaa.',
    photoDataUrl: '',
    learningTrack: 'Both',
    level: 'Beginner',
    privateGoalNote: '',
    discoverable: true,
    phoneCountryIso: 'TZ',
    phoneCountryCode: '+255',
    phoneNumber: '',
    joiningCode: '',
    joinedAtIso: '',
  };
}

export function calculatePercentage(completed: number, total: number): number {
  if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0) return 0;
  const clamped = Math.max(0, Math.min(completed, total));
  return Math.round((clamped / total) * 100);
}

export function toggleIdInList(list: string[], id: string): string[] {
  if (!id) return list;
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function computeDashboardSummary(
  state: LearningProgressState,
  totals: CatalogTotals
): DashboardProgressSummary {
  const safeVideos = Math.max(0, totals.totalVideos);
  const safeBooks = Math.max(0, totals.totalBooks);
  const safeAttractions = Math.max(0, totals.totalAttractions);

  const watchedCount = state.watchedVideoIds.length;
  const readCount = state.readBookIds.length;
  const attractionsCount = state.studiedAttractionIds.length;
  const quizPct = Math.max(0, Math.min(100, Math.round(state.bestQuizPercentage)));

  const videoPct = calculatePercentage(watchedCount, safeVideos);
  const libraryPct = calculatePercentage(readCount, safeBooks);
  const attractionsPct = calculatePercentage(attractionsCount, safeAttractions);

  const swahiliItemsTotal = totals.swahiliVideoIds.length + totals.swahiliBookIds.length + 1;
  const swahiliItemsDone =
    totals.swahiliVideoIds.filter((id) => state.watchedVideoIds.includes(id)).length +
    totals.swahiliBookIds.filter((id) => state.readBookIds.includes(id)).length +
    (state.completedTrackIds.includes('swahili-track') ? 1 : 0);
  const swahiliPct = calculatePercentage(swahiliItemsDone, swahiliItemsTotal);

  const englishItemsTotal = totals.englishVideoIds.length + totals.englishBookIds.length + 1;
  const englishItemsDone =
    totals.englishVideoIds.filter((id) => state.watchedVideoIds.includes(id)).length +
    totals.englishBookIds.filter((id) => state.readBookIds.includes(id)).length +
    (state.completedTrackIds.includes('english-track') ? 1 : 0);
  const englishPct = calculatePercentage(englishItemsDone, englishItemsTotal);

  const totalAvailableItems = safeVideos + safeBooks + 2 + safeAttractions + 1;
  const totalCompletedItems =
    Math.min(watchedCount, safeVideos) +
    Math.min(readCount, safeBooks) +
    state.completedTrackIds.filter((id) => id === 'swahili-track' || id === 'english-track').length +
    Math.min(attractionsCount, safeAttractions) +
    (quizPct >= 60 ? 1 : 0);

  const overallPercentage = Math.round(
    (swahiliPct + englishPct + libraryPct + videoPct + attractionsPct + quizPct) / 6
  );

  const programs: ProgramProgressMetric[] = [
    {
      id: 'swahili',
      title: 'Swahili Language Program',
      subtitle: 'Speaking drills, Swahili books & videos',
      completed: swahiliItemsDone,
      total: swahiliItemsTotal,
      percentage: swahiliPct,
      accentHex: '#0369A1',
      targetSection: 'language-academy',
    },
    {
      id: 'english',
      title: 'English Language Program',
      subtitle: 'Hospitality English, grammar & pronunciation',
      completed: englishItemsDone,
      total: englishItemsTotal,
      percentage: englishPct,
      accentHex: '#0D9488',
      targetSection: 'language-academy',
    },
    {
      id: 'videos',
      title: 'Educational Video Centre',
      subtitle: 'Guided video lessons across 9 skill categories',
      completed: Math.min(watchedCount, safeVideos),
      total: safeVideos,
      percentage: videoPct,
      accentHex: '#0284C7',
      targetSection: 'video-centre',
    },
    {
      id: 'library',
      title: 'Digital Library Materials',
      subtitle: 'Ngonjera, Tamthilia, Mashairi, Riwaya & guides',
      completed: Math.min(readCount, safeBooks),
      total: safeBooks,
      percentage: libraryPct,
      accentHex: '#0F766E',
      targetSection: 'digital-library',
    },
    {
      id: 'attractions',
      title: 'Zanzibar Cultural Phrases',
      subtitle: 'Attractions & practical coastal expressions',
      completed: Math.min(attractionsCount, safeAttractions),
      total: safeAttractions,
      percentage: attractionsPct,
      accentHex: '#0891B2',
      targetSection: 'zanzibar-attractions',
    },
    {
      id: 'quiz',
      title: 'Placement Quiz & Certificate',
      subtitle: state.certificateEarned
        ? 'Certificate unlocked (60%+ passed)'
        : 'Score 60%+ to earn your certificate',
      completed: quizPct >= 60 ? 1 : 0,
      total: 1,
      percentage: quizPct,
      accentHex: '#0369A1',
      targetSection: 'language-academy',
    },
  ];

  let nextStepLabel = 'Watch your next Video Centre lesson';
  let nextStepTarget: DashboardProgressSummary['nextStepTarget'] = 'video-centre';
  if (watchedCount === 0) {
    nextStepLabel = 'Start with a Zanzibar Video Lesson';
    nextStepTarget = 'video-centre';
  } else if (readCount === 0) {
    nextStepLabel = 'Read your first Digital Library book';
    nextStepTarget = 'digital-library';
  } else if (quizPct < 60) {
    nextStepLabel = 'Complete the Bilingual Placement Quiz';
    nextStepTarget = 'language-academy';
  } else if (attractionsCount < safeAttractions) {
    nextStepLabel = 'Practice more Zanzibar attraction phrases';
    nextStepTarget = 'zanzibar-attractions';
  }

  return {
    overallPercentage,
    totalCompletedItems,
    totalAvailableItems,
    swahiliPercentage: swahiliPct,
    englishPercentage: englishPct,
    libraryPercentage: libraryPct,
    videoPercentage: videoPct,
    attractionsPercentage: attractionsPct,
    quizPercentage: quizPct,
    certificateEarned: state.certificateEarned,
    programs,
    nextStepLabel,
    nextStepTarget,
  };
}

export function loadProgressState(): LearningProgressState {
  if (typeof window === 'undefined') return createDefaultProgressState();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultProgressState();
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      watchedVideoIds: Array.isArray(parsed.watchedVideoIds) ? parsed.watchedVideoIds : [],
      readBookIds: Array.isArray(parsed.readBookIds) ? parsed.readBookIds : [],
      completedTrackIds: Array.isArray(parsed.completedTrackIds) ? parsed.completedTrackIds : [],
      studiedAttractionIds: Array.isArray(parsed.studiedAttractionIds)
        ? parsed.studiedAttractionIds
        : [],
      bestQuizPercentage:
        typeof parsed.bestQuizPercentage === 'number' ? parsed.bestQuizPercentage : 0,
      certificateEarned: Boolean(parsed.certificateEarned),
      updatedAtIso:
        typeof parsed.updatedAtIso === 'string' ? parsed.updatedAtIso : new Date().toISOString(),
    };
  } catch {
    return createDefaultProgressState();
  }
}

export function saveProgressState(state: LearningProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalLearnerProfile(): LocalLearnerProfile {
  if (typeof window === 'undefined') return createDefaultLocalProfile();
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_STORAGE_KEY);
    if (!raw) return createDefaultLocalProfile();
    const parsed = JSON.parse(raw) as Partial<LocalLearnerProfile>;
    return {
      ...createDefaultLocalProfile(),
      ...parsed,
    };
  } catch {
    return createDefaultLocalProfile();
  }
}

export function saveLocalLearnerProfile(profile: LocalLearnerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}
