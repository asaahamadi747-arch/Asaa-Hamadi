export type LibraryGenre =
  | 'Ngonjera'
  | 'Tamthilia'
  | 'Mashairi'
  | 'Riwaya'
  | 'Short Stories'
  | 'Swahili Grammar'
  | 'English Grammar'
  | 'Dictionaries'
  | 'Proverbs & Expressions';

export interface LibraryBook {
  id: string;
  title: string;
  subtitle: string;
  genre: LibraryGenre;
  language: 'Swahili' | 'English' | 'Bilingual';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  author: string;
  readTimeMinutes: number;
  summary: string;
  chapters: Array<{
    heading: string;
    paragraphs: string[];
  }>;
}

export interface DictionaryEntry {
  swahili: string;
  english: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'expression' | 'greeting';
  nounClass?: string;
  exampleSw: string;
  exampleEn: string;
}

export interface ProverbEntry {
  swahili: string;
  literalTranslation: string;
  meaningEnglish: string;
  usageContext: string;
}

export const LIBRARY_GENRES: LibraryGenre[] = [
  'Ngonjera',
  'Tamthilia',
  'Mashairi',
  'Riwaya',
  'Short Stories',
  'Swahili Grammar',
  'English Grammar',
  'Dictionaries',
  'Proverbs & Expressions',
];

export const LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: 'ngonjera-lugha-yetu',
    title: 'Ngonjera ya Lugha na Pwani',
    subtitle: 'Poetic Dialogue Between Two Travelers at Forodhani',
    genre: 'Ngonjera',
    language: 'Bilingual',
    level: 'Intermediate',
    author: 'Ustadh Asaa Hamadi',
    readTimeMinutes: 8,
    summary:
      'A classic call-and-response Swahili poetic dialogue contrasting quick travel phrases with deep cultural fluency and polite coastal greetings.',
    chapters: [
      {
        heading: 'Ubeti wa Kwanza — Salimu ya Asubuhi',
        paragraphs: [
          'AMINA: Hodi hodi ufukweni, mgeni nakusalimu,\nNimefika visiwani, Kiswahili ni muhimu,\nNiambie kwa makini, lugha hii ni adhimu,\nJe, nitaweza vipi, kuongea kwa nidhamu?',
          'BAKARI: Karibu sana mgeni, kaa kitako chini,\nKiswahili si kigeni, kimejaa shani,\nAnza leo darasani, na sauti za pwani,\nUtazungumza safi, mbele ya walimwengu.',
          'English Reflection: Amina asks how to speak Swahili gracefully upon arriving on the coast; Bakari welcomes her warmly and explains that daily voice practice and coastal etiquette unlock natural fluency.',
        ],
      },
      {
        heading: 'Ubeti wa Pili — Umuhimu wa Methali',
        paragraphs: [
          'AMINA: Maneno mengi ninayo, ila moyo una hofu,\nNikienda sokoni leo, naogopa upungufu,\nNipe neno la kileo, liwe mwanga mkamilifu,\nIli nijenge mazoea, bila kuwa mdhaifu.',
          'BAKARI: Usiogope kusema, kosa ni daraja jema,\nHata ngalawa za zama, zilifunzwa na mawimbi,\nKila siku tuma sauti, mwalimu atasikiliza,\nPolepole kwa yakini, utafika kileleni.',
        ],
      },
    ],
  },
  {
    id: 'tamthilia-mgeni-forodhani',
    title: 'Mgeni wa Forodhani',
    subtitle: 'One-Act Swahili Drama Set in Stone Town',
    genre: 'Tamthilia',
    language: 'Swahili',
    level: 'Intermediate',
    author: 'Asaa Cultural Ensemble',
    readTimeMinutes: 12,
    summary:
      'An interactive dramatic script featuring market bargaining, hospitality etiquette, and respectful elder greetings in historic Stone Town.',
    chapters: [
      {
        heading: 'Onyesho la Kwanza — Soko la Darajani',
        paragraphs: [
          '(Saa mbili asubuhi. Sauti za wachuuzi na harufu ya karafuu zinasikika sokoni. SOPHIA, mwanafunzi kutoka Uingereza, anamsogelea BI. FATUMA.)',
          'SOPHIA: Shikamoo Bi. Fatuma! Hali yako asubuhi hii?',
          'BI. FATUMA: Marahaba mwanangu! Sijambo kabisa. Karibu sana kwenye meza yangu ya viungo. Unatafuta nini leo?',
          'SOPHIA: Asante mama. Ninajifunza Kiswahili na pia ninataka kununua mdalasini na chai ya karafuu. Bei gani kifurushi kimoja?',
          'BI. FATUMA: Kwa kuwa unazungumza Kiswahili kwa heshima, nitakuuzia kwa shilingi elfu tatu tu!',
        ],
      },
    ],
  },
  {
    id: 'mashairi-mwambao-wa-zanzibar',
    title: 'Diwani ya Mawimbi ya Zanzibari',
    subtitle: 'Traditional Coastal Metered Poetry Collection',
    genre: 'Mashairi',
    language: 'Swahili',
    level: 'Advanced',
    author: 'Mkusanyiko wa Pwani',
    readTimeMinutes: 10,
    summary:
      'Selected four-line tarbia stanzas celebrating Indian Ocean monsoons, carved wooden doors, and lifelong scholarship.',
    chapters: [
      {
        heading: 'Shairi: Jahazi la Elimu',
        paragraphs: [
          'Kaskazi inapovuma, bahari ikitulia,\nMabaharia husimama, tanga wakilinyanyua,\nElimu ni kama mema, popote unatambua,\nKiswahili kikisemwa, mataifa hupatana.',
          'Kusi nayo ikirudi, mavuno tunapokea,\nMgeni akijitahidi, maneno tunamlea,\nLugha hujenga uledi, heshima kuongezea,\nZanzibar ni mwongozo, wa maarifa ya kweli.',
        ],
      },
    ],
  },
  {
    id: 'riwaya-upepo-wa-kusini',
    title: 'Upepo wa Kusini (Chapter I & II)',
    subtitle: 'Modern Swahili-English Bilingual Novella',
    genre: 'Riwaya',
    language: 'Bilingual',
    level: 'Intermediate',
    author: 'Asaa Hamadi',
    readTimeMinutes: 16,
    summary:
      'Follow Yusuf, a young boatbuilder’s apprentice in Nungwi who befriends international ocean researchers and discovers the bridge between Swahili and English.',
    chapters: [
      {
        heading: 'Sura ya Kwanza — Asubuhi Kwenye Gati',
        paragraphs: [
          'Kila alfajiri, kabla jua halijatoka nyuma ya Kisiwa cha Mnemba, Yusuf alikuwa akisikia mlio wa nyundo za mbao ufukweni. Baba yake alikuwa fundi mkuu wa majahazi, na harufu ya mafuta ya papa na mbao za mkoko ilikuwa sehemu ya maisha yake.',
          'Bilingual Bridge: Every dawn before sunrise behind Mnemba Island, Yusuf heard timber mallets along the shoreline. Studying alongside visiting marine biologists taught him how naming winds and tides in both Swahili and English turned strangers into lifelong collaborators.',
        ],
      },
    ],
  },
  {
    id: 'hadithi-fupi-pwani',
    title: 'Hadithi Fupi za Mwezi Mwandamo',
    subtitle: 'Short Coastal Stories for Graded Reading',
    genre: 'Short Stories',
    language: 'Bilingual',
    level: 'Beginner',
    author: 'Learn Swahili With Asaa',
    readTimeMinutes: 7,
    summary:
      'Three accessible short stories with parallel English support covering welcoming guests, morning tea, and taking a boat to a sandbank.',
    chapters: [
      {
        heading: 'Hadithi 1: Kikombe cha Chai ya Tangawizi',
        paragraphs: [
          'Leo ni Jumamosi asubuhi. Amani anaamka mapema na kuangalia bahari kutoka dirishani. Anakunywa chai yenye harufu nzuri ya tangawizi na hiliki kabla ya kuelekea darasani.',
          'English Parallel: Today is Saturday morning. Amani wakes up early and looks at the ocean from the window. He drinks fragrant tea brewed with ginger and cardamom before heading to class.',
        ],
      },
    ],
  },
  {
    id: 'sarufi-ya-kiswahili',
    title: 'Sarufi Rahisi ya Kiswahili',
    subtitle: 'Foundational Noun Classes (Ngeli) & Verb Tenses',
    genre: 'Swahili Grammar',
    language: 'Bilingual',
    level: 'Beginner',
    author: 'Learn Swahili With Asaa',
    readTimeMinutes: 15,
    summary:
      'Master the building blocks of Swahili sentences: subject prefixes, tense markers (na-, li-, ta-, me-), and essential M-WA and KI-VI noun classes.',
    chapters: [
      {
        heading: 'Lesson 1: Tense Markers (Nyakati za Vitenzi)',
        paragraphs: [
          'Every Swahili verb combines four parts: Subject Prefix + Tense Marker + Verb Root (+ Suffix).',
          '• -na- (Present): Ninajifunza Kiswahili. (I am learning Swahili.)\n• -li- (Past): Nilitembelea Ngome Kongwe. (I visited the Old Fort.)\n• -ta- (Future): Tutasafiri kwenda Zanzibar. (We will travel to Zanzibar.)\n• -me- (Present Perfect): Nimesoma kitabu hiki. (I have read this book.)',
        ],
      },
      {
        heading: 'Lesson 2: Key Noun Classes (M-WA & KI-VI)',
        paragraphs: [
          'M-WA Class (People & Living Beings): mwanafunzi -> wanafunzi (student -> students), mwalimu -> walimu (teacher -> teachers).',
          'KI-VI Class (Objects & Languages): kitabu -> vitabu (book -> books), kisiwa -> visiwa (island -> islands).',
        ],
      },
    ],
  },
  {
    id: 'english-grammar-handbook',
    title: 'Practical English Grammar for East African & Global Learners',
    subtitle: 'Clear Tense Timelines, Prepositions & Spoken Fluency',
    genre: 'English Grammar',
    language: 'English',
    level: 'Beginner',
    author: 'Asaa Bilingual Department',
    readTimeMinutes: 14,
    summary:
      'Structured lessons helping Swahili speakers and international students speak clear, natural English across workplaces, hospitality, and daily conversations.',
    chapters: [
      {
        heading: 'Unit 1: Present Simple vs. Present Continuous',
        paragraphs: [
          'Use Present Simple for daily habits and general truths: "I teach Swahili and English every morning."',
          'Use Present Continuous for actions happening right now: "We are practicing pronunciation together today."',
        ],
      },
      {
        heading: 'Unit 2: Polite Requests in Hospitality & Travel',
        paragraphs: [
          'Instead of direct imperatives, sound welcoming and natural with modal frames:\n• "Could you please repeat that slowly?"\n• "Would you like to join our live video session?"\n• "May I help you plan your stay in Stone Town?"',
        ],
      },
    ],
  },
  {
    id: 'hadithi-safari-ya-jahazi',
    title: 'Safari ya Jahazi Kisiwani Mnemba',
    subtitle: 'Bilingual Short Story on Coastal Sailing & Marine Care',
    genre: 'Short Stories',
    language: 'Bilingual',
    level: 'Intermediate',
    author: 'Ustadh Asaa Hamadi',
    readTimeMinutes: 9,
    summary:
      'Join two language exchange partners sailing toward Mnemba Atoll while practicing directional phrases, sea life vocabulary, and respectful boat etiquette.',
    chapters: [
      {
        heading: 'Sura Fupi — Kufika Katika Miamba ya Matumbawe',
        paragraphs: [
          'Nahodha Juma alishusha tanga kwa utulivu huku maji ya rangi ya feruzi yaking’aa chini ya jua la asubuhi. Wanafunzi walivaa miwani ya kuogelea na kuhesabu samaki wa rangi mbalimbali.',
          'English Note: Captain Juma lowered the sail calmly as turquoise water shimmered under the morning sun. Students put on snorkel masks and counted colorful reef fish.',
        ],
      },
    ],
  },
  {
    id: 'english-speaking-fluency-guide',
    title: 'Conversational English for Global Travelers & Mentors',
    subtitle: 'Active Listening, Follow-Up Questions & Storytelling Fluency',
    genre: 'English Grammar',
    language: 'English',
    level: 'Intermediate',
    author: 'Asaa Bilingual Department',
    readTimeMinutes: 11,
    summary:
      'Build natural conversational rhythm by linking ideas smoothly with “because”, “although”, and thoughtful follow-up questions during cross-cultural calls.',
    chapters: [
      {
        heading: 'Unit 1: Turning Short Answers into Warm Conversations',
        paragraphs: [
          'Compare "Yes, I live in Zanzibar." with "Yes, I live in Stone Town, Zanzibar, where I enjoy practicing Swahili with travelers from around the world!"',
          'Prompt: Try adding one detail about place, time, or reason whenever you answer a friend’s question.',
        ],
      },
    ],
  },
];

export const BILINGUAL_DICTIONARY: DictionaryEntry[] = [
  {
    swahili: 'Karibu',
    english: 'Welcome / Come in',
    partOfSpeech: 'greeting',
    exampleSw: 'Karibu sana katika kisiwa cha Zanzibar.',
    exampleEn: 'You are very welcome to the island of Zanzibar.',
  },
  {
    swahili: 'Bahari',
    english: 'Ocean / Sea',
    partOfSpeech: 'noun',
    nounClass: 'N / N',
    exampleSw: 'Bahari ina rangi ya buluu na feruzi.',
    exampleEn: 'The ocean is blue and turquoise.',
  },
  {
    swahili: 'Jahazi',
    english: 'Traditional wooden dhow sailing boat',
    partOfSpeech: 'noun',
    nounClass: 'JI / MA',
    exampleSw: 'Tunaona jahazi zuri karibu na ufukwe.',
    exampleEn: 'We see a lovely wooden dhow near the beach.',
  },
  {
    swahili: 'Kuzungumza',
    english: 'To speak / To converse',
    partOfSpeech: 'verb',
    exampleSw: 'Ninapenda kuzungumza Kiswahili na Kiingereza.',
    exampleEn: 'I love speaking Swahili and English.',
  },
  {
    swahili: 'Mwalimu / Walimu',
    english: 'Teacher / Teachers',
    partOfSpeech: 'noun',
    nounClass: 'M / WA',
    exampleSw: 'Mwalimu wetu anafundisha kwa subira kubwa.',
    exampleEn: 'Our teacher teaches with great patience.',
  },
  {
    swahili: 'Mwanafunzi / Wanafunzi',
    english: 'Student / Students',
    partOfSpeech: 'noun',
    nounClass: 'M / WA',
    exampleSw: 'Wanafunzi kutoka nchi mbalimbali wanasoma pamoja.',
    exampleEn: 'Students from different countries study together.',
  },
  {
    swahili: 'Kitabu / Vitabu',
    english: 'Book / Books',
    partOfSpeech: 'noun',
    nounClass: 'KI / VI',
    exampleSw: 'Ninasoma kitabu cha mashairi mtandaoni.',
    exampleEn: 'I am reading a poetry book online.',
  },
  {
    swahili: 'Ufukwe / Fukwe',
    english: 'Beach / Shore',
    partOfSpeech: 'noun',
    nounClass: 'U / N',
    exampleSw: 'Ufukwe wa Nakupenda una mchanga mweupe.',
    exampleEn: 'Nakupenda beach has bright white sand.',
  },
  {
    swahili: 'Asante sana',
    english: 'Thank you very much',
    partOfSpeech: 'expression',
    exampleSw: 'Asante sana kwa msaada wako leo!',
    exampleEn: 'Thank you very much for your help today!',
  },
  {
    swahili: 'Polepole',
    english: 'Slowly / Gently',
    partOfSpeech: 'expression',
    exampleSw: 'Tafadhali sema polepole ili nielewe.',
    exampleEn: 'Please speak slowly so I can understand.',
  },
  {
    swahili: 'Nzuri',
    english: 'Good / Fine / Beautiful',
    partOfSpeech: 'adjective',
    exampleSw: 'Hii ni fursa nzuri ya kujifunza lugha mbili.',
    exampleEn: 'This is a wonderful opportunity to learn two languages.',
  },
  {
    swahili: 'Kisiwa / Visiwa',
    english: 'Island / Islands',
    partOfSpeech: 'noun',
    nounClass: 'KI / VI',
    exampleSw: 'Zanzibar ni kisiwa chenye historia tajiri.',
    exampleEn: 'Zanzibar is an island with a rich history.',
  },
];

export const SWAHILI_PROVERBS: ProverbEntry[] = [
  {
    swahili: 'Haraka haraka haina baraka.',
    literalTranslation: 'Hurry, hurry has no blessing.',
    meaningEnglish: 'Patience and steady practice yield lasting mastery.',
    usageContext: 'Used to encourage language learners not to rush pronunciation.',
  },
  {
    swahili: 'Haba na haba hujaza kibaba.',
    literalTranslation: 'Little by little fills the measure.',
    meaningEnglish: 'Consistent daily study—just 15 minutes a day—builds fluency.',
    usageContext: 'Motivating students practicing vocabulary and voice notes daily.',
  },
  {
    swahili: 'Mgeni njoo, mwenyeji apone.',
    literalTranslation: 'Come visitor, so the host may prosper.',
    meaningEnglish: 'Warm hospitality enriches both guest and host.',
    usageContext: 'Classic expression of Zanzibar coastal welcome.',
  },
  {
    swahili: 'Umoja ni nguvu, utengano ni udhaifu.',
    literalTranslation: 'Unity is strength, division is weakness.',
    meaningEnglish: 'Learning together across borders strengthens every student.',
    usageContext: 'Ideal motto for international group practice circles.',
  },
  {
    swahili: 'Mvumilivu hula mbivu.',
    literalTranslation: 'The patient person eats ripe fruit.',
    meaningEnglish: 'Perseverance always brings sweet rewards.',
    usageContext: 'Celebrated when completing advanced grammar and speaking exams.',
  },
];

export function filterDictionary(query: string): DictionaryEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return BILINGUAL_DICTIONARY;
  return BILINGUAL_DICTIONARY.filter(
    (entry) =>
      entry.swahili.toLowerCase().includes(q) ||
      entry.english.toLowerCase().includes(q) ||
      entry.exampleSw.toLowerCase().includes(q)
  );
}
