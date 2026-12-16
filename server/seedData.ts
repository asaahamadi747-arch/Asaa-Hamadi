import {
  ChatMessage,
  ChatRoom,
  LibraryBook,
  OnlineClassSession,
  PlatformAnnouncement,
  PlatformDatabase,
  StudentEnquiry,
  UserAccount,
  VideoLesson,
} from './types';

export function createInitialSeedDatabase(): PlatformDatabase {
  const now = '2026-12-15T09:00:00.000Z';

  const users: UserAccount[] = [
    {
      id: 'usr-asaa',
      fullName: 'Asaa Hamadi',
      email: 'asaahamadi747@gmail.com',
      passwordHash: '', // Sign-in via Google or Admin Claim; never seeded with a static password
      country: 'Zanzibar, Tanzania',
      avatarUrl: '/src/assets/images/online_video_lesson_1797366970428.jpg',
      bio: 'Founder & Lead Swahili and English Instructor in Stone Town, Zanzibar.',
      nativeLanguage: 'Swahili',
      learningTrack: 'Both',
      role: 'teacher',
      status: 'active',
      createdAt: now,
      progress: {
        completedLessons: ['sw-beg-1', 'en-beg-1'],
        booksRead: [],
        videosWatched: [],
        quizScores: {},
      },
      certificates: [],
    },
    {
      id: 'usr-sofia',
      fullName: 'Sofia Martinez',
      email: 'sofia.community@example.invalid',
      passwordHash: '',
      country: 'Spain',
      avatarUrl: '/src/assets/images/english_swahili_classroom_1797373161744.jpg',
      bio: 'Preparing for coastal research in Zanzibar and practising conversational Swahili.',
      nativeLanguage: 'Spanish',
      learningTrack: 'Swahili',
      role: 'student',
      status: 'active',
      createdAt: now,
      progress: {
        completedLessons: ['sw-beg-1', 'sw-beg-2'],
        booksRead: ['book-ngonjera-1'],
        videosWatched: ['vid-sw-beg-1'],
        quizScores: { 'swahili-beginner': 85 },
      },
      certificates: [],
    },
    {
      id: 'usr-kenji',
      fullName: 'Kenji Sato',
      email: 'kenji.community@example.invalid',
      passwordHash: '',
      country: 'Japan',
      avatarUrl: '/src/assets/images/zanzibar_dhow_ocean_1797373160094.jpg',
      bio: 'Learning everyday Swahili greetings and fluent business English.',
      nativeLanguage: 'Japanese',
      learningTrack: 'Both',
      role: 'student',
      status: 'active',
      createdAt: now,
      progress: {
        completedLessons: ['en-int-1'],
        booksRead: ['book-proverbs-1'],
        videosWatched: ['vid-en-conv-1'],
        quizScores: {},
      },
      certificates: [],
    },
    {
      id: 'usr-amara',
      fullName: 'Amara Okafor',
      email: 'amara.community@example.invalid',
      passwordHash: '',
      country: 'Nigeria',
      avatarUrl: '/src/assets/images/zanzibar_stonetown_architecture_1797373160691.jpg',
      bio: 'Practising Swahili poetry (Mashairi) and East African cultural expressions.',
      nativeLanguage: 'Igbo / English',
      learningTrack: 'Swahili',
      role: 'student',
      status: 'active',
      createdAt: now,
      progress: {
        completedLessons: ['sw-int-1'],
        booksRead: ['book-mashairi-1'],
        videosWatched: ['vid-culture-1'],
        quizScores: {},
      },
      certificates: [],
    },
  ];

  const books: LibraryBook[] = [
    {
      id: 'book-ngonjera-1',
      title: 'Ngonjera ya Lugha na Ukarimu (Poetic Dialogue of Language & Hospitality)',
      author: 'Asaa Hamadi',
      category: 'Ngonjera',
      language: 'Bilingual',
      level: 'Intermediate',
      summary: 'A classic call-and-response Swahili poetic dialogue between a Zanzibar host and an international guest.',
      coverImage: '/src/assets/images/zanzibar_library_heritage_1797373161834.jpg',
      createdAt: now,
      chapters: [
        {
          title: 'Ubeti wa Kwanza: Mgeni na Mwenyeji',
          swahiliText:
            'MGENI:\nHodi hodi mlangoni, nimefika Unguja leo,\nNatafuta ulimini, Kiswahili chenye cheo,\nNifundishe kwa makini, nizungumze kwa kileo,\nLugha nzuri ya amani, yenye tamu na mweleo.\n\nMWENYEJI:\nKaribu ndani mgeni, kiti kipo barazani,\nKiswahili ni thamani, kinapendwa duniani,\nTutaanza taratibu, kwa salamu za nyumbani,\nShikamoo na habari, utasema kwa makini.',
          englishNotes:
            'Ngonjera is performed as a spoken debate or dialogue in balanced rhyme and syllable count (mizani 16 per line). Notice "Hodi" (knocking politely to ask entry) and "Karibu barazani" (welcome to the Stone Town verandah).',
        },
        {
          title: 'Ubeti wa Pili: Bahari ya Maarifa',
          swahiliText:
            'MGENI:\nAsante sana mwenyeji, moyo wangu umefurahi,\nNimesikia mawimbi, na jahazi la asubuhi,\nLugha hii ni daraja, linalounganisha jamii,\nKutoka pwani ya Afrika, hadi miji ya mbali.\n\nMWENYEJI:\nKweli kabisa rafiki, elimu ni mwangaza,\nUkiwa na bidii, maneno utayapaza,\nKila siku ongea, usiogope kukosea,\nHivyo ndivyo lugha yetu, moyoni itakavyokaa.',
          englishNotes:
            'Key vocabulary: "jahazi" (traditional dhow boat), "daraja" (bridge), "elimu ni mwangaza" (education is light). Practice reading both stanzas aloud for rhythm.',
        },
      ],
    },
    {
      id: 'book-tamthilia-1',
      title: 'Siku ya Soko katika Stone Town (Market Day in Stone Town)',
      author: 'Mwalimu Amina & Asaa',
      category: 'Tamthilia',
      language: 'Bilingual',
      level: 'Beginner',
      summary: 'A short two-scene theatrical play set in Darajani Market designed for role-play speaking practice.',
      coverImage: '/src/assets/images/zanzibar_stonetown_architecture_1797373160691.jpg',
      createdAt: now,
      chapters: [
        {
          title: 'Onyesho la Kwanza: Soko la Darajani',
          swahiliText:
            '[Mandhari: Asubuhi katika soko la Darajani, Stone Town. Harufu ya karafuu na mdalasini.]\n\nSALMA: Habari za asubuhi, kaka!\nMUZAMIL: Nzuri sana, dada! Karibu kwenye meza yangu ya viungo.\nSALMA: Asante. Je, una karafuu safi za Pemba?\nMUZAMIL: Ndiyo, hizi hapa ni mpya kabisa. Unahitaji gramu ngapi?\nSALMA: Gramu mia mbili, tafadhali. Bei gani?\nMUZAMIL: Shilingi elfu nne tu.\nSALMA: Sawa, chukua pesa hizi. Asante na siku njema!',
          englishNotes:
            'Setting: Morning at Darajani Market in Stone Town with the scent of cloves (karafuu) and cinnamon (mdalasini). Practice bargaining politely using "Bei gani?" (How much?) and "Tafadhali" (Please).',
        },
      ],
    },
    {
      id: 'book-mashairi-1',
      title: 'Upepo wa Kusi: Mashairi ya Pwani (Coastal Monsoons)',
      author: 'Haji Mussa',
      category: 'Mashairi',
      language: 'Swahili',
      level: 'Advanced',
      summary: 'Traditional Swahili four-line stanzas celebrating monsoon winds, dhow sailors, and coastal wisdom.',
      coverImage: '/src/assets/images/zanzibar_dhow_ocean_1797373160094.jpg',
      createdAt: now,
      chapters: [
        {
          title: 'Shairi la Jahazi na Bahari',
          swahiliText:
            'Tanga jeupe baharini, linapepea kwa raha,\nNahodha yu usukani, anaimba kwa furaha,\nMaji ya buluu safi, yanaimba kwa fasaha,\nUnguja yangu nzuri, haina mfano kwa raha.',
          englishNotes:
            'Vocabulary: "Tanga" (sail), "Nahodha" (captain), "Usukani" (helm/rudder), "Fasaha" (eloquence). Notice the uniform -ha / -ni rhyme pattern.',
        },
      ],
    },
    {
      id: 'book-riwaya-1',
      title: 'Safari ya Jahazi Kuelekea Nungwi (Voyage to Nungwi)',
      author: 'Asaa Hamadi',
      category: 'Riwaya',
      language: 'Bilingual',
      level: 'Intermediate',
      summary: 'A coastal novella following two language learners travelling by traditional dhow along Zanzibar’s northern shore.',
      coverImage: '/src/assets/images/zanzibar_beach_shore_1797373160657.jpg',
      createdAt: now,
      chapters: [
        {
          title: 'Sura ya 1: Asubuhi Bandari ya Forodhani',
          swahiliText:
            'Jua lilianza kuchomoza juu ya majengo meupe ya Stone Town. Tariq na Elena walibeba madaftari yao madogo ya Kiswahili walipokuwa wakielekea ufukweni. Nahodha Bakari aliwapungia mkono kutoka kwenye jahazi lake la mbao.\n\n"Karibuni ndani!" alisema kwa tabasamu pana. "Leo tutasafiri hadi Nungwi, na njiani mtajifunza majina ya pepo za bahari."',
          englishNotes:
            'Chapter 1 introduces past-tense narrative markers (-li-, e.g., "lilianza" = began, "walibeba" = they carried) and future markers (-ta-, "tutasafiri" = we will travel).',
        },
      ],
    },
    {
      id: 'book-stories-1',
      title: 'Hadithi Fupi za Jioni (Evening Short Stories)',
      author: 'Zanzibar Language Collective',
      category: 'Short stories',
      language: 'Bilingual',
      level: 'Beginner',
      summary: 'Accessible bilingual short stories pairing everyday Swahili narratives with English comprehension questions.',
      createdAt: now,
      chapters: [
        {
          title: 'Chai ya Tangawizi na Marafiki',
          swahiliText:
            'Kila Ijumaa jioni, wanafunzi kutoka nchi mbalimbali hukutana katika ukumbi wa Stone Town. Wanapenda kunywa chai ya tangawizi na kuzungumza kwa Kiswahili na Kiingereza. Leo, Maria kutoka Brazil alieleza kuhusu mji wake, na Yusuf kutoka Oman alifundisha neno jipya la Kiswahili.',
          englishNotes:
            'Habitual tense "hu-" ("hukutana" = regularly meet). Comprehension prompt: When do the students meet, and what do they drink together?',
        },
      ],
    },
    {
      id: 'book-sw-grammar-1',
      title: 'Misingi ya Sarufi: Ngeli za Kiswahili na Nyakati',
      author: 'Asaa Hamadi',
      category: 'Swahili grammar books',
      language: 'Bilingual',
      level: 'All Levels',
      summary: 'Clear reference guide to Swahili noun classes (M-WA, M-MI, KI-VI, N-N) and subject/tense prefixes.',
      createdAt: now,
      chapters: [
        {
          title: 'Sura 1: Muundo wa Kitenzi (Verb Structure)',
          swahiliText:
            'Katika Kiswahili, kitenzi kimoja hubeba maana ya sentensi nzima:\nKiambishi cha Nafsi + Wakati + Shina la Kitenzi.\n\nMifano:\n- Ni-na-soma (Nina-soma) = I am reading (Present -na-)\n- Ni-li-soma (Nili-soma) = I read / was reading (Past -li-)\n- Ni-ta-soma (Nita-soma) = I will read (Future -ta-)\n- Ni-me-soma (Nime-soma) = I have read (Perfect -me-)',
          englishNotes:
            'Subject prefixes: ni- (I), u- (you sg.), a- (he/she), tu- (we), m- (you pl.), wa- (they). Combine with -na-, -li-, -ta-, or -me- before any verb root.',
        },
      ],
    },
    {
      id: 'book-en-grammar-1',
      title: 'Practical English Grammar for Everyday Fluency',
      author: 'Asaa Teaching Desk',
      category: 'English grammar books',
      language: 'English',
      level: 'All Levels',
      summary: 'Structured guide to English verb tenses, polite questions, prepositions of place, and natural conversation connectors.',
      createdAt: now,
      chapters: [
        {
          title: 'Unit 1: Present Simple vs. Present Continuous',
          swahiliText:
            'Use Present Simple for habits and general truths:\n"I study Swahili every morning." / "Stone Town sits beside the Indian Ocean."\n\nUse Present Continuous for actions happening right now:\n"I am practising pronunciation with my teacher today."\n\nPolite Requests in English:\n- "Could you please repeat that slowly?"\n- "Would you mind explaining the meaning of this word?"',
          englishNotes:
            'Tip for Swahili speakers: Swahili "-na-" covers both present simple and continuous in casual speech, whereas English distinguishes "I speak" (habit) from "I am speaking" (now).',
        },
      ],
    },
    {
      id: 'book-dict-1',
      title: 'Kamusi ya Msingi: Swahili–English Essential Dictionary',
      author: 'Learn Swahili With Asaa Editorial',
      category: 'Swahili and English dictionaries',
      language: 'Bilingual',
      level: 'All Levels',
      summary: 'High-frequency coastal Swahili and English vocabulary grouped by greetings, travel, classroom, and ocean life.',
      createdAt: now,
      chapters: [
        {
          title: 'Sehemu A: Salamu, Darasa na Pwani (Greetings, Classroom & Coast)',
          swahiliText:
            'Bahari — Ocean / Sea\nBaraza — Stone bench / Porch\nChuo / Shule — School\nDaftari — Notebook\nElimu — Education\nFuraha — Joy / Happiness\nHabari — News / How are you?\nJahazi — Traditional Dhow Boat\nKitabu — Book\nLugha — Language\nMwalimu — Teacher\nMwanafunzi — Student\nRafiki — Friend\nSafari — Journey\nUfukwe — Beach / Shore',
          englishNotes:
            'Use the Search feature in the library or copy phrases into your Chat group to practise building sentences with classmates.',
        },
      ],
    },
    {
      id: 'book-proverbs-1',
      title: 'Methali na Nahau: Swahili Proverbs & Traditional Expressions',
      author: 'Zanzibar Heritage Desk',
      category: 'Proverbs and traditional expressions',
      language: 'Bilingual',
      level: 'All Levels',
      summary: 'Timeless Swahili proverbs (Methali) and idioms (Nahau) explaining East African philosophy and everyday speech.',
      createdAt: now,
      chapters: [
        {
          title: 'Methali Kumi za Pwani (Ten Coastal Proverbs)',
          swahiliText:
            '1. Haraka haraka haina baraka. — Haste has no blessing (Slow and steady wins).\n2. Haba na haba hujaza kibaba. — Little by little fills the measure.\n3. Umoja ni nguvu, utengano ni udhaifu. — Unity is strength, division is weakness.\n4. Mgeni njoo, mwenyeji apone. — When a guest comes, the host prospers.\n5. Asiyefunzwa na mamaye hufunzwa na ulimwengu. — Who is not taught by their mother is taught by the world.\n6. Pole pole ndio mwendo. — Gently, gently is the way to travel.',
          englishNotes:
            'You will often see proverbs printed along the borders of traditional Zanzibar Kanga garments — just like "Elimu ni Mwangaza" (Education is Light).',
        },
      ],
    },
  ];

  const videos: VideoLesson[] = [
    {
      id: 'vid-sw-beg-1',
      title: 'Swahili Greetings & Introductions (Beginner Level 1)',
      instructor: 'Asaa Hamadi',
      category: 'Learn Swahili (Beginner to Advanced)',
      language: 'Swahili',
      level: 'Beginner',
      duration: '12:40',
      description: 'Master Hujambo, Habari za asubuhi, Shikamoo, and polite introductions in your first lesson.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/online_video_lesson_1797366970428.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Habari za asubuhi?', translation: 'Good morning / How is your morning?', phonetic: 'ha-BAH-ree zah ah-soo-BOO-hee' },
        { phrase: 'Jina langu ni...', translation: 'My name is...', phonetic: 'JEE-nah LAHN-goo nee' },
        { phrase: 'Nafurahi kukutana nawe.', translation: 'Nice to meet you.', phonetic: 'nah-foo-RAH-hee koo-koo-TAH-nah NAH-weh' },
      ],
      transcript:
        'Karibu katika somo letu la kwanza! Today we learn natural Swahili greetings used across Zanzibar and East Africa. Always start warmly with "Hujambo?" (How are you?) and reply "Sijambo!" (I am well!).',
    },
    {
      id: 'vid-en-beg-1',
      title: 'Everyday Spoken English: Introductions & Confidence',
      instructor: 'Asaa Teaching Desk',
      category: 'Learn English (Beginner to Advanced)',
      language: 'English',
      level: 'Beginner',
      duration: '14:15',
      description: 'Build clear, natural English sentences for introducing your country, work, and study goals.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/english_swahili_classroom_1797373161744.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'I am learning English to connect globally.', translation: 'Ninajifunza Kiingereza kuunganisha na dunia.', phonetic: 'ai am LUR-ning ING-glish...' },
        { phrase: 'Could you speak a little slower, please?', translation: 'Unaweza kusema taratibu kidogo, tafadhali?', phonetic: 'kood yoo speek uh LI-tuhl SLOH-er' },
      ],
      transcript:
        'Welcome to English Level 1! Focus on clear sentence rhythm and polite follow-up questions so every conversation flows smoothly.',
    },
    {
      id: 'vid-sw-pron-1',
      title: 'Mastering Swahili Vowels & NG / NY / DH Sounds',
      instructor: 'Asaa Hamadi',
      category: 'Swahili Pronunciation',
      language: 'Swahili',
      level: 'Beginner',
      duration: '09:50',
      description: 'Focused vocal drills on pure Swahili vowels (A, E, I, O, U) and distinctive coastal consonant clusters.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/hero_zanzibar_study_1797366970029.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Ng’ombe / Ngano', translation: 'Cow / Wheat (velar nasal ng’ vs ng)', phonetic: 'ng-OH-mbeh' },
        { phrase: 'Nyumba / Nyota', translation: 'House / Star', phonetic: 'NYOOM-bah' },
        { phrase: 'Dhahabu / Fedha', translation: 'Gold / Silver or Money', phonetic: 'thah-HAH-boo' },
      ],
      transcript:
        'Swahili is wonderfully phonetic: every syllable is pronounced cleanly! Keep vowels short and crisp: A (ah), E (eh), I (ee), O (oh), U (oo).',
    },
    {
      id: 'vid-en-pron-1',
      title: 'English Pronunciation: TH, R/L & Natural Word Stress',
      instructor: 'Asaa Teaching Desk',
      category: 'English Pronunciation',
      language: 'English',
      level: 'Intermediate',
      duration: '11:20',
      description: 'Practical mouth-placement exercises for clear English consonants and sentence stress.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/online_video_lesson_1797366970428.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Thank you for thinking thoroughly.', translation: 'Asante kwa kufikiria kwa kina.', phonetic: 'thangk yoo for THING-king THUR-uh-lee' },
        { phrase: 'Present (noun) vs. Pre-SENT (verb)', translation: 'Zawadi vs. Kuwasilisha', phonetic: 'PREZ-uhnt / pri-ZENT' },
      ],
      transcript:
        'Notice how shifting stress changes meaning in English two-syllable words. Practise placing your tongue gently between your teeth for unvoiced and voiced TH.',
    },
    {
      id: 'vid-conv-1',
      title: 'Ordering Coffee & Spices in Stone Town',
      instructor: 'Asaa Hamadi',
      category: 'Everyday Conversations',
      language: 'Swahili',
      level: 'Intermediate',
      duration: '15:05',
      description: 'Real-world dialogue at Forodhani and Darajani for ordering meals, asking prices, and thanking hosts.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/zanzibar_stonetown_architecture_1797373160691.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Naomba kahawa ya tangawizi.', translation: 'May I have ginger coffee, please.', phonetic: 'nah-OHM-bah kah-HAH-wah yah tahn-gah-WEE-zee' },
        { phrase: 'Chakula ni kitamu sana!', translation: 'The food is delicious!', phonetic: 'chah-KOO-lah nee kee-TAH-moo SAH-nah' },
      ],
      transcript:
        'Walk through Stone Town conversations step by step, practising polite requests with "Naomba..." (I kindly request).',
    },
    {
      id: 'vid-grammar-1',
      title: 'Swahili Noun Classes (Ngeli) Made Visual',
      instructor: 'Asaa Hamadi',
      category: 'Grammar Lessons',
      language: 'Swahili',
      level: 'Intermediate',
      duration: '18:30',
      description: 'Understand M-WA, KI-VI, and M-MI agreement patterns without memorizing dry tables.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/zanzibar_library_heritage_1797373161834.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Kitabu kizuri / Vitabu vizuri', translation: 'A good book / Good books', phonetic: 'kee-TAH-boo kee-ZOO-ree' },
        { phrase: 'Mti mrefu / Miti mirefu', translation: 'A tall tree / Tall trees', phonetic: 'm-tee m-REH-foo' },
      ],
      transcript:
        'Look at the prefix echo in Swahili: Ki-tabu ki-zuri ki-moja. Once you hear the rhythm of the prefix echo, grammar becomes musical.',
    },
    {
      id: 'vid-vocab-1',
      title: 'Ocean, Weather & Travel Vocabulary in Zanzibar',
      instructor: 'Asaa Hamadi',
      category: 'Vocabulary Lessons',
      language: 'Swahili',
      level: 'Beginner',
      duration: '10:45',
      description: 'Essential coastal vocabulary for dhows, beaches, monsoon seasons, and island travel.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/zanzibar_beach_shore_1797373160657.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Mawimbi ya bahari', translation: 'Ocean waves', phonetic: 'mah-WEEM-bee yah bah-HAH-ree' },
        { phrase: 'Upepo mwanana', translation: 'Gentle sea breeze', phonetic: 'oo-PEH-poh mwah-NAH-nah' },
      ],
      transcript:
        'From "jahazi" to "ufukwe", learn 25 everyday coastal words while exploring Zanzibar’s shoreline.',
    },
    {
      id: 'vid-listen-1',
      title: 'Bilingual Listening & Shadowing Drill: Travel Dialogue',
      instructor: 'Asaa Teaching Desk',
      category: 'Listening & Speaking Exercises',
      language: 'English',
      level: 'Intermediate',
      duration: '13:10',
      description: 'Listen at natural speed, shadow each line aloud, and check your comprehension.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/zanzibar_courtyard_class_1797366970389.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Where does the morning boat depart from?', translation: 'Boti ya asubuhi inaondokea wapi?', phonetic: 'wair duhz thuh MOR-ning boht...' },
        { phrase: 'It leaves from the main harbour at nine.', translation: 'Inaondoka bandari kuu saa tatu asubuhi.', phonetic: 'it leevz frum thuh mayn HAR-ber...' },
      ],
      transcript:
        'Shadowing builds speaking fluency fast: repeat each sentence immediately after the speaker while matching intonation.',
    },
    {
      id: 'vid-culture-1',
      title: 'Dhows, Carved Doors & Swahili Heritage of Zanzibar',
      instructor: 'Asaa Hamadi',
      category: 'Swahili Culture & Traditions',
      language: 'Swahili',
      level: 'Advanced',
      duration: '16:25',
      description: 'Explore Stone Town craftsmanship, Kanga proverbs, and traditional wooden dhow building.',
      videoUrl: '',
      thumbnailUrl: '/src/assets/images/zanzibar_dhow_ocean_1797373160094.jpg',
      createdAt: now,
      keyPhrases: [
        { phrase: 'Milango ya nakshi', translation: 'Carved wooden doors', phonetic: 'mee-LAHN-goh yah NAHK-shee' },
        { phrase: 'Ukarimu wa Kizanzibari', translation: 'Zanzibari hospitality', phonetic: 'oo-kah-REE-moo wah kee-zahn-zee-BAH-ree' },
      ],
      transcript:
        'Zanzibar’s Stone Town doors tell family stories through carved lotus, chain, and date-palm motifs. Learning Swahili opens the door to living coastal history.',
    },
  ];

  const chatRooms: ChatRoom[] = [
    {
      id: 'room-swahili-circle',
      name: 'Swahili Beginners Circle',
      type: 'group',
      description: 'Practise daily greetings, introduce your country, and share voice notes in Swahili.',
      languageFocus: 'Swahili',
      memberIds: ['usr-asaa', 'usr-sofia', 'usr-kenji', 'usr-amara'],
      createdBy: 'usr-asaa',
      createdAt: now,
    },
    {
      id: 'room-english-club',
      name: 'English Conversation Club',
      type: 'group',
      description: 'International group for everyday spoken English, pronunciation tips, and Q&A.',
      languageFocus: 'English',
      memberIds: ['usr-asaa', 'usr-kenji', 'usr-sofia'],
      createdBy: 'usr-asaa',
      createdAt: now,
    },
    {
      id: 'room-zanzibar-culture',
      name: 'Zanzibar Culture & Proverbs',
      type: 'group',
      description: 'Discuss Stone Town architecture, Ngonjera poetry, and coastal proverbs together.',
      languageFocus: 'Bilingual',
      memberIds: ['usr-asaa', 'usr-amara', 'usr-sofia'],
      createdBy: 'usr-asaa',
      createdAt: now,
    },
  ];

  const messages: ChatMessage[] = [
    {
      id: 'msg-welcome-1',
      roomId: 'room-swahili-circle',
      senderId: 'usr-asaa',
      senderName: 'Asaa Hamadi',
      senderCountry: 'Zanzibar, Tanzania',
      senderAvatar: '/src/assets/images/online_video_lesson_1797366970428.jpg',
      kind: 'text',
      text: 'Karibuni sana! Welcome to the Swahili Beginners Circle. Share your country and say "Habari zenu!"',
      createdAt: now,
    },
    {
      id: 'msg-welcome-2',
      roomId: 'room-english-club',
      senderId: 'usr-asaa',
      senderName: 'Asaa Hamadi',
      senderCountry: 'Zanzibar, Tanzania',
      senderAvatar: '/src/assets/images/online_video_lesson_1797366970428.jpg',
      kind: 'text',
      text: 'Welcome to the English Conversation Club! Feel free to post voice notes or start a voice call to practise speaking.',
      createdAt: now,
    },
  ];

  const onlineClasses: OnlineClassSession[] = [
    {
      id: 'cls-1',
      title: 'Swahili Foundations: Greetings & Market Dialogues',
      teacherName: 'Asaa Hamadi',
      language: 'Swahili',
      level: 'Beginner',
      scheduleLabel: 'Mon & Wed · 17:00 EAT',
      topic: 'Real-time pronunciation practice and polite Zanzibar greetings.',
      status: 'live',
      roomCode: 'asaa-swahili-101',
      createdAt: now,
    },
    {
      id: 'cls-2',
      title: 'English Fluency & Pronunciation Workshop',
      teacherName: 'Asaa Hamadi',
      language: 'English',
      level: 'Intermediate',
      scheduleLabel: 'Tue & Thu · 18:30 EAT',
      topic: 'Conversational confidence, listening drills, and vocabulary building.',
      status: 'scheduled',
      roomCode: 'asaa-english-201',
      createdAt: now,
    },
    {
      id: 'cls-3',
      title: 'Zanzibar Poetry (Ngonjera & Mashairi) Reading Seminar',
      teacherName: 'Asaa Hamadi',
      language: 'Swahili',
      level: 'Advanced',
      scheduleLabel: 'Sat · 16:00 EAT',
      topic: 'Reading poetic dialogue aloud and exploring coastal proverbs.',
      status: 'scheduled',
      roomCode: 'asaa-culture-301',
      createdAt: now,
    },
  ];

  const announcements: PlatformAnnouncement[] = [
    {
      id: 'ann-1',
      title: 'Welcome to the Global Zanzibar Language Community',
      body: 'Connect with learners from around the world in Chat, practise speaking through platform Voice and Video Calls without sharing private phone numbers, and earn course certificates in Learn Swahili and Learn English.',
      audience: 'All Students',
      createdAt: now,
    },
    {
      id: 'ann-2',
      title: 'New Digital Library Editions: Ngonjera & Tamthilia',
      body: 'Explore new bilingual poetic dialogues and Stone Town plays in the Digital Library, complete with English study notes.',
      audience: 'Swahili Track',
      createdAt: now,
    },
  ];

  const enquiries: StudentEnquiry[] = [];

  return {
    users,
    books,
    videos,
    chatRooms,
    messages,
    onlineClasses,
    enquiries,
    announcements,
    adminPasscodeHash: null,
  };
}
