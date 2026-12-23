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
  category: VideoCategory;
  language: 'Swahili' | 'English' | 'Bilingual';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  instructor: string;
  thumbnailSrc: string;
  videoSrc?: string;
  summary: string;
  keyPhrases: Array<{ target: string; meaning: string }>;
  speakingExercise: string;
}

export interface QuizQuestion {
  id: string;
  track: 'Swahili' | 'English';
  level: 'Beginner' | 'Intermediate';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizGradeResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  certificateTitle: string;
}

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'Learn Swahili (Beginner to Advanced)',
  'Learn English (Beginner to Advanced)',
  'Swahili Pronunciation',
  'English Pronunciation',
  'Everyday Conversations',
  'Grammar Lessons',
  'Vocabulary Lessons',
  'Listening & Speaking Exercises',
  'Swahili Culture & Traditions',
];

export const VIDEO_LESSONS: VideoLesson[] = [
  {
    id: 'vid-swahili-foundation',
    title: 'Swahili Greetings & Respectful Introductions Across Ages',
    category: 'Learn Swahili (Beginner to Advanced)',
    language: 'Swahili',
    level: 'Beginner',
    duration: '12:40',
    instructor: 'Ustadh Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/132dd84ff1f43be062b4060babb5c63e_b7bcbacb.webp',
    videoSrc: '/assets/videos/stone-town-greetings.mp4',
    summary:
      'Step smoothly from Habari and Hujambo to respectful coastal Shikamoo/Marahaba greetings used daily across Zanzibar and East Africa.',
    keyPhrases: [
      { target: 'Habari za asubuhi?', meaning: 'How are things this morning?' },
      { target: 'Shikamoo! / Marahaba!', meaning: 'Respectful elder greeting / Warm reply' },
      { target: 'Jina langu ni...', meaning: 'My name is...' },
    ],
    speakingExercise: 'Record a 15-second self-introduction sharing your name, country, and greeting.',
  },
  {
    id: 'vid-english-confidence',
    title: 'Clear Spoken English for Global Tourism & Hospitality',
    category: 'Learn English (Beginner to Advanced)',
    language: 'English',
    level: 'Intermediate',
    duration: '14:15',
    instructor: 'Amina Bakari',
    thumbnailSrc: '/assets/aistudio/0e6a794fd5ceda6762cfbba691d6ae14_330952b1.webp',
    videoSrc: '/assets/videos/stone-town-greetings.mp4',
    summary:
      'Practice welcoming international guests, giving directions around historic towns, and answering follow-up questions in calm, confident English.',
    keyPhrases: [
      { target: 'Welcome to Stone Town! May I assist you?', meaning: 'Polite formal guest welcome' },
      { target: 'Walk straight past the Old Fort.', meaning: 'Clear directional guidance' },
      { target: 'Would you like to join a sunset dhow tour?', meaning: 'Inviting hospitality offer' },
    ],
    speakingExercise: 'Explain your hometown’s best cultural landmark in three clear English sentences.',
  },
  {
    id: 'vid-swahili-pronunciation',
    title: 'Mastering Swahili Vowels (A, E, I, O, U) & NG’ / DH / TH',
    category: 'Swahili Pronunciation',
    language: 'Swahili',
    level: 'Beginner',
    duration: '10:25',
    instructor: 'Ustadh Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/2567041538394bf1bf7e4506db8a8359_ce7ffb03.webp',
    videoSrc: '/assets/videos/zanzibar-ocean-dhows.mp4',
    summary:
      'Unlock Zanzibar’s melodic syllable stress—always on the second-to-last syllable—and articulate coastal consonants without hesitation.',
    keyPhrases: [
      { target: 'Ng’ombe / Mwangaza', meaning: 'Velar nasal /ng’/ and clear vowel stress' },
      { target: 'Dhow — Jahazi', meaning: 'Clean crisp dental & palatal rhythm' },
      { target: 'Thelathini (30)', meaning: 'Voiceless coastal /th/ sound' },
    ],
    speakingExercise: 'Repeat each five-vowel word aloud three times matching second-to-last syllable stress.',
  },
  {
    id: 'vid-english-pronunciation',
    title: 'Natural Word Stress, Vowel Length & Linking in English',
    category: 'English Pronunciation',
    language: 'English',
    level: 'Intermediate',
    duration: '11:50',
    instructor: 'Amina Bakari',
    thumbnailSrc: '/assets/aistudio/f286f501d548bd7512f7d0f181334aba_fa3d2078.webp',
    videoSrc: '/assets/videos/zanzibar-ocean-dhows.mp4',
    summary:
      'Compare short vs. long English vowels (ship vs. sheep) and practice smooth connected phrasing so your speech flows effortlessly.',
    keyPhrases: [
      { target: 'Live (verb) vs. Leave', meaning: 'Short /ɪ/ vs. tense /iː/ distinction' },
      { target: 'Check-in / Pick it up', meaning: 'Natural consonant-to-vowel linking' },
    ],
    speakingExercise: 'Read the pair sentences aloud slowly, then at natural conversational pace.',
  },
  {
    id: 'vid-everyday-market',
    title: 'Shopping & Friendly Bargaining at Soko la Jumbi & Spice Stalls',
    category: 'Everyday Conversations',
    language: 'Bilingual',
    level: 'Beginner',
    duration: '15:05',
    instructor: 'Ustadh Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/e63ebf8a77546be80082e3d27d9c8194_0d5a1dcf.webp',
    videoSrc: '/assets/videos/swahili-market-culture.mp4',
    summary:
      'Real market dialogue covering asking prices, requesting fresh spices, counting in Tanzanian Shillings, and saying thank you warmly.',
    keyPhrases: [
      { target: 'Hii ni shilingi ngapi?', meaning: 'How many shillings is this?' },
      { target: 'Naomba karafuu na mdalasini.', meaning: 'Please may I have cloves and cinnamon.' },
      { target: 'Punguza kidogo, tafadhali.', meaning: 'Lower the price a little, please.' },
    ],
    speakingExercise: 'Roleplay both vendor and shopper using three numbers in Swahili.',
  },
  {
    id: 'vid-grammar-ngeli',
    title: 'Swahili Subject Prefixes & Verb Tenses Made Simple',
    category: 'Grammar Lessons',
    language: 'Swahili',
    level: 'Intermediate',
    duration: '16:30',
    instructor: 'Ustadh Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/29eed5107a69b1e6c12daa79c535adca_56451208.webp',
    videoSrc: '/assets/videos/swahili-market-culture.mp4',
    summary:
      'Build complete past, present, future, and perfect sentences in minutes using clean modular building blocks.',
    keyPhrases: [
      { target: 'Ni-na-soma (I am reading)', meaning: 'Present tense -na-' },
      { target: 'Ni-li-soma (I read)', meaning: 'Past tense -li-' },
      { target: 'Ni-ta-soma (I will read)', meaning: 'Future tense -ta-' },
    ],
    speakingExercise: 'Transform “Ninaenda baharini” into past (-li-) and future (-ta-) tenses aloud.',
  },
  {
    id: 'vid-vocab-ocean',
    title: 'Zanzibar Ocean, Boats & Travel Vocabulary Explorer',
    category: 'Vocabulary Lessons',
    language: 'Bilingual',
    level: 'Beginner',
    duration: '09:45',
    instructor: 'Ustadh Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/8bbbd229e6fbfb3d18bd068ccacec6ef_dda98098.webp',
    videoSrc: '/assets/videos/coastal-safari-vocab.mp4',
    summary:
      'Learn high-value travel and nature words you will use on Zanzibar beaches, dhow trips, and sandbanks.',
    keyPhrases: [
      { target: 'Bahari / Ufukwe / Kisiwa', meaning: 'Ocean / Beach / Island' },
      { target: 'Jahazi / Ngalawa / Tanga', meaning: 'Dhow / Outrigger Canoe / Sail' },
      { target: 'Matumbawe / Nyota ya bahari', meaning: 'Coral reef / Starfish' },
    ],
    speakingExercise: 'Pick five coastal nouns and describe a morning at Nakupenda sandbank.',
  },
  {
    id: 'vid-listening-speaking',
    title: 'Call-and-Response Dictation & Pronunciation Shadowing',
    category: 'Listening & Speaking Exercises',
    language: 'Bilingual',
    level: 'Intermediate',
    duration: '13:20',
    instructor: 'Amina Bakari & Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/9e1661d4ebf2a29dd21787819f241271_557d5fda.webp',
    videoSrc: '/assets/videos/coastal-safari-vocab.mp4',
    summary:
      'Listen carefully to natural coastal dialogues at two speeds, repeat verbatim during silent pauses, and verify tone accuracy.',
    keyPhrases: [
      { target: 'Ungependa kutembelea wapi Zanzibar?', meaning: 'Where would you like to visit in Zanzibar?' },
      { target: 'Ningependa kuona Ngome Kongwe.', meaning: 'I would like to see the Old Fort.' },
    ],
    speakingExercise: 'Shadow every sentence twice—once slowly for clarity, once at natural coastal rhythm.',
  },
  {
    id: 'vid-culture-heritage',
    title: 'Inside Stone Town Architecture, Spices & Swahili Hospitality',
    category: 'Swahili Culture & Traditions',
    language: 'Bilingual',
    level: 'Advanced',
    duration: '18:10',
    instructor: 'Ustadh Asaa Hamadi',
    thumbnailSrc: '/assets/aistudio/004467ae67b0553cb799d377e22c49ec_0e5e7011.webp',
    videoSrc: '/assets/videos/swahili-market-culture.mp4',
    summary:
      'Explore the heritage of Ngome Kongwe, carved Zanzibari doors, tea traditions, and why respectful language opens every door in coastal culture.',
    keyPhrases: [
      { target: 'Hodi! / Karibu ndani!', meaning: 'Traditional doorstep call / Welcome inside!' },
      { target: 'Ukarimu wa Kizanzibari', meaning: 'Zanzibari hospitality and generosity' },
    ],
    speakingExercise: 'Prepare a short reflection comparing greeting etiquette in Zanzibar and your country.',
  },
];

export const ACADEMY_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-greeting',
    track: 'Swahili',
    level: 'Beginner',
    prompt: 'How do you respectfully greet an elder or teacher in Zanzibar coastal Swahili?',
    options: ['Shikamoo', 'Kwaheri', 'Hapana asante', 'Polepole'],
    correctIndex: 0,
    explanation: '“Shikamoo” is the traditional respectful greeting to elders; the reply is “Marahaba”.',
  },
  {
    id: 'q2-tense',
    track: 'Swahili',
    level: 'Beginner',
    prompt: 'Which sentence means “We will travel to Zanzibar”?',
    options: [
      'Tunasafiri kwenda Zanzibar',
      'Tulisafiri kwenda Zanzibar',
      'Tutasafiri kwenda Zanzibar',
      'Tumesafiri kwenda Zanzibar',
    ],
    correctIndex: 2,
    explanation: 'The infix “-ta-” marks the future tense: Tu-ta-safiri (We will travel).',
  },
  {
    id: 'q3-vocab',
    track: 'Swahili',
    level: 'Beginner',
    prompt: 'What does “Jahazi” refer to along Zanzibar’s coastline?',
    options: [
      'A spice market stall',
      'A traditional wooden sailing dhow',
      'A coral fortress tower',
      'A spiced ginger tea',
    ],
    correctIndex: 1,
    explanation: 'Jahazi is the classic Swahili word for a handcrafted wooden dhow boat.',
  },
  {
    id: 'q4-english-polite',
    track: 'English',
    level: 'Beginner',
    prompt: 'Which English sentence sounds most polite and welcoming for a tour guide in Stone Town?',
    options: [
      'Give me your bag now.',
      'Walk fast over there.',
      'Would you like to begin our tour near the Old Fort?',
      'You must go quickly.',
    ],
    correctIndex: 2,
    explanation: 'Using “Would you like to...” creates warm, polite hospitality phrasing.',
  },
  {
    id: 'q5-english-tense',
    track: 'English',
    level: 'Intermediate',
    prompt: 'Choose the correct sentence describing an action happening right now:',
    options: [
      'We are sailing toward Nakupenda sandbank today.',
      'We sails toward Nakupenda sandbank right now.',
      'We sailed toward Nakupenda sandbank tomorrow.',
      'We sailing toward Nakupenda sandbank every day.',
    ],
    correctIndex: 0,
    explanation: 'Present continuous (“are sailing”) expresses an action taking place right now.',
  },
];

export function gradeQuizAttempt(
  answers: Record<string, number>,
  questions: QuizQuestion[] = ACADEMY_QUIZ_QUESTIONS
): QuizGradeResult {
  const total = questions.length;
  let score = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) {
      score += 1;
    }
  }
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = percentage >= 60;
  return {
    score,
    total,
    percentage,
    passed,
    certificateTitle: passed
      ? 'Certificate of Bilingual Foundation — Swahili & English'
      : 'Keep Practicing (60% Required for Certificate)',
  };
}
