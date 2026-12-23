export interface StarterCourseDef {
  slug: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  category: string;
  durationWeeks: number;
  priceUsd: number;
  priceTzs: number;
  summary: string;
  instructor: string;
}

export const STARTER_SWAHILI_COURSES: StarterCourseDef[] = [
  {
    slug: 'beginner-swahili',
    title: 'Beginner Swahili',
    level: 'Beginner',
    category: 'Foundation',
    durationWeeks: 8,
    priceUsd: 70,
    priceTzs: 175000,
    summary:
      'Essential greetings, polite coastal expressions, numbers, time-telling, and foundational sentence building.',
    instructor: 'Asaa Ali Hamadi',
  },
  {
    slug: 'intermediate-swahili',
    title: 'Intermediate Swahili',
    level: 'Intermediate',
    category: 'Core Fluency',
    durationWeeks: 10,
    priceUsd: 135,
    priceTzs: 335000,
    summary:
      'Expand vocabulary, tense mastery, noun classes, reading short stories, and speaking comfortably in everyday contexts.',
    instructor: 'Asaa Ali Hamadi',
  },
  {
    slug: 'advanced-swahili',
    title: 'Advanced Swahili',
    level: 'Advanced',
    category: 'Mastery',
    durationWeeks: 12,
    priceUsd: 180,
    priceTzs: 450000,
    summary:
      'Classical poetry (Mashairi), Ngonjera, Tamthilia analysis, nuanced debate, idioms, and executive-level fluency.',
    instructor: 'Asaa Ali Hamadi',
  },
  {
    slug: 'conversational-swahili',
    title: 'Conversational Swahili',
    level: 'All Levels',
    category: 'Speaking',
    durationWeeks: 6,
    priceUsd: 70,
    priceTzs: 175000,
    summary:
      'Interactive Zanzibar dialogues for Stone Town markets, travel, dining, dhow excursions, and voice-note pronunciation coaching.',
    instructor: 'Asaa Ali Hamadi',
  },
  {
    slug: 'swahili-grammar',
    title: 'Swahili Grammar',
    level: 'Intermediate',
    category: 'Structure',
    durationWeeks: 8,
    priceUsd: 95,
    priceTzs: 238000,
    summary:
      'Deep focus on Ngeli noun classes, verb extensions, subject concords, negation, and clear written accuracy.',
    instructor: 'Asaa Ali Hamadi',
  },
  {
    slug: 'professional-swahili',
    title: 'Professional Swahili',
    level: 'Advanced',
    category: 'Business & Diplomacy',
    durationWeeks: 10,
    priceUsd: 160,
    priceTzs: 400000,
    summary:
      'Workplace communication, hospitality leadership, NGO fieldwork, formal emails, and presentation skills in East Africa.',
    instructor: 'Asaa Ali Hamadi',
  },
];

export type PaymentStatus = 'pending' | 'verified' | 'rejected';

export interface PaymentSummaryInput {
  amountUsd: number;
  amountTzs: number;
  method: string;
  status: PaymentStatus;
}

export interface PaymentTotals {
  verifiedUsd: number;
  verifiedTzs: number;
  pendingUsd: number;
  pendingTzs: number;
  verifiedCount: number;
  pendingCount: number;
  rejectedCount: number;
  byMethod: Array<{ method: string; count: number; verifiedUsd: number }>;
}

export function computePaymentTotals(records: PaymentSummaryInput[]): PaymentTotals {
  let verifiedUsd = 0;
  let verifiedTzs = 0;
  let pendingUsd = 0;
  let pendingTzs = 0;
  let verifiedCount = 0;
  let pendingCount = 0;
  let rejectedCount = 0;
  const methodMap = new Map<string, { count: number; verifiedUsd: number }>();

  for (const r of records) {
    const usd = Number.isFinite(r.amountUsd) ? Math.max(0, r.amountUsd) : 0;
    const tzs = Number.isFinite(r.amountTzs) ? Math.max(0, r.amountTzs) : 0;

    const bucket = methodMap.get(r.method) ?? { count: 0, verifiedUsd: 0 };
    bucket.count += 1;

    if (r.status === 'verified') {
      verifiedUsd += usd;
      verifiedTzs += tzs;
      verifiedCount += 1;
      bucket.verifiedUsd += usd;
    } else if (r.status === 'pending') {
      pendingUsd += usd;
      pendingTzs += tzs;
      pendingCount += 1;
    } else {
      rejectedCount += 1;
    }

    methodMap.set(r.method, bucket);
  }

  return {
    verifiedUsd,
    verifiedTzs,
    pendingUsd,
    pendingTzs,
    verifiedCount,
    pendingCount,
    rejectedCount,
    byMethod: Array.from(methodMap.entries()).map(([method, stats]) => ({
      method,
      count: stats.count,
      verifiedUsd: stats.verifiedUsd,
    })),
  };
}

export interface StudentFilterInput {
  displayName: string;
  country: string;
  joiningCode?: string;
  learningTrack: string;
  level: string;
  role: string;
  swahiliProgress: number;
  englishProgress: number;
}

export function filterStudentsList<T extends StudentFilterInput>(
  students: T[],
  options: { search: string; track: string; level: string; role: string }
): T[] {
  const q = options.search.trim().toLowerCase();
  return students.filter((s) => {
    if (options.track !== 'All' && s.learningTrack !== options.track) return false;
    if (options.level !== 'All' && s.level !== options.level) return false;
    if (options.role !== 'All' && s.role !== options.role) return false;
    if (!q) return true;
    const haystack = [s.displayName, s.country, s.joiningCode || '', s.learningTrack, s.level]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function computeProgressBuckets(
  students: Array<{ swahiliProgress: number; englishProgress: number }>
): Array<{ range: string; count: number }> {
  const buckets = [
    { range: '0-25%', count: 0 },
    { range: '26-50%', count: 0 },
    { range: '51-75%', count: 0 },
    { range: '76-100%', count: 0 },
  ];

  for (const s of students) {
    const avg = Math.round(((s.swahiliProgress || 0) + (s.englishProgress || 0)) / 2);
    if (avg <= 25) buckets[0].count += 1;
    else if (avg <= 50) buckets[1].count += 1;
    else if (avg <= 75) buckets[2].count += 1;
    else buckets[3].count += 1;
  }

  return buckets;
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvReport(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  return lines.join('\n');
}
