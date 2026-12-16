export type AttractionCategory =
  | 'Lagoons & Sandbanks'
  | 'Dhows & Sailing'
  | 'Stone Town & Markets'
  | 'Overwater & Coastal'
  | 'Marine & Artisan'
  | 'Tanzania Safari Extensions';

export interface ZanzibarAttraction {
  id: string;
  title: string;
  location: string;
  category: AttractionCategory;
  imageSrc: string;
  imageAlt: string;
  description: string;
  swahiliPhrase: string;
  englishTranslation: string;
  featured?: boolean;
}

export const ATTRACTION_CATEGORIES: AttractionCategory[] = [
  'Lagoons & Sandbanks',
  'Dhows & Sailing',
  'Stone Town & Markets',
  'Overwater & Coastal',
  'Marine & Artisan',
  'Tanzania Safari Extensions',
];

export const ZANZIBAR_ATTRACTIONS: ZanzibarAttraction[] = [
  {
    id: 'mnemba-reef-snorkeling',
    title: 'Mnemba Atoll Turquoise Lagoon',
    location: 'Northeast Coast, Zanzibar',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/8bbbd229e6fbfb3d18bd068ccacec6ef_dda98098.webp',
    imageAlt: 'Swimmers snorkeling across luminous turquoise waters of Mnemba reef with excursion boats in the distance',
    description:
      'Glide above living coral gardens in crystal-clear Indian Ocean shallows where tropical reef fish dart through sunlit turquoise water. After a morning swim, practice ordering fresh coconut water and chatting with boat captains in fluent Swahili.',
    swahiliPhrase: 'Maji ni safi sana leo!',
    englishTranslation: 'The water is very clear today!',
    featured: true,
  },
  {
    id: 'nakupenda-sandbank-stroll',
    title: 'Nakupenda Disappearing Sandbank',
    location: 'Off Stone Town, Zanzibar',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/045e9f811a92120e69c214b9ec9d78d8_7b96f11e.webp',
    imageAlt: 'Traveler walking along powdery white sands of a tidal sandbank with a boat moored in pale blue ocean',
    description:
      'Emerging from the ocean at low tide, this ribbon of coral-white sand feels like your own private island. Visitors come for quiet morning walks, freshly grilled seafood picnics, and breathtaking views back toward Stone Town.',
    swahiliPhrase: 'Nakupenda Zanzibar!',
    englishTranslation: 'I love you, Zanzibar!',
    featured: true,
  },
  {
    id: 'reef-shelf-aerial',
    title: 'Emerald Shallows & Deep Blue Drop-Off',
    location: 'Indian Ocean Reef Shelf',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/38c18e43f6ab61053f66cf2dc7596b5d_94e5d54e.webp',
    imageAlt: 'Aerial panorama showing a glowing turquoise coral sandbar meeting deep cobalt Indian Ocean waters',
    description:
      'Witness the dramatic meeting point between shallow aquamarine sandbars and the deep indigo channel of the Indian Ocean. This natural reef shelf shields Zanzibar lagoons with calm, warm swimming waters all year long.',
    swahiliPhrase: 'Bahari ina rangi ya kupendeza.',
    englishTranslation: 'The ocean has stunning colours.',
  },
  {
    id: 'forodhani-stone-town-promenade',
    title: 'Stone Town Waterfront Heritage',
    location: 'Mizingani Road, Stone Town',
    category: 'Stone Town & Markets',
    imageSrc: '/assets/aistudio/0e6a794fd5ceda6762cfbba691d6ae14_330952b1.webp',
    imageAlt: 'Whitewashed crenellated heritage buildings and historic verandahs along Stone Town waterfront lined with palms',
    description:
      'Stroll beneath centuries-old limestone palaces, carved wooden balconies, and swaying coconut palms along Stone Town’s UNESCO World Heritage seafront—the beating cultural heart where Swahili language and coastal hospitality flourish.',
    swahiliPhrase: 'Karibu Mji Mkongwe!',
    englishTranslation: 'Welcome to Stone Town!',
    featured: true,
  },
  {
    id: 'old-fort-ngome-kongwe',
    title: 'Ngome Kongwe (The Old Fort)',
    location: 'Forodhani Gardens, Stone Town',
    category: 'Stone Town & Markets',
    imageSrc: '/assets/aistudio/004467ae67b0553cb799d377e22c49ec_0e5e7011.webp',
    imageAlt: 'Coral-stone battlements and round corner tower of Ngome Kongwe Old Fort beneath blue coastal skies',
    description:
      'Built from coral rag stone in the late seventeenth century, Ngome Kongwe stands beside Forodhani Gardens as Stone Town’s oldest monument. Today its open-air amphitheatre hosts live taarab music, artisan workshops, and cultural festivals.',
    swahiliPhrase: 'Hii ni Ngome Kongwe ya kihistoria.',
    englishTranslation: 'This is the historic Old Fort.',
    featured: true,
  },
  {
    id: 'stone-town-archway-street',
    title: 'Stone Town Archway & Coral Walls',
    location: 'Historic Quarter, Stone Town',
    category: 'Stone Town & Markets',
    imageSrc: '/assets/aistudio/29eed5107a69b1e6c12daa79c535adca_56451208.webp',
    imageAlt: 'Sunlit coastal boulevard flanked by golden coral-stone fort walls leading toward a white heritage archway',
    description:
      'Follow lively stone-paved streets past historic archways, buzzing bajaji three-wheelers, and shaded harbour benches. Every corner offers an everyday opportunity to greet locals with warm coastal Swahili.',
    swahiliPhrase: 'Habari za asubuhi, rafiki?',
    englishTranslation: 'Good morning, friend?',
  },
  {
    id: 'the-rock-coral-outcrop',
    title: 'The Rock Coastal Outcrop',
    location: 'Michamvi Pingwe, East Coast',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/9e1661d4ebf2a29dd21787819f241271_557d5fda.webp',
    imageAlt: 'Thatched pavilion perched atop an ancient coral rock above turquoise tides with rope-lined timber steps',
    description:
      'One of Zanzibar’s most photographed landmarks rises straight from the sea on a fossilized coral boulder. Walk out across low-tide flats—or arrive by wooden boat at high tide—for panoramic views of Michamvi Bay.',
    swahiliPhrase: 'Tazama mandhari ya bahari!',
    englishTranslation: 'Look at that ocean view!',
    featured: true,
  },
  {
    id: 'twin-wooden-dhows-harbour',
    title: 'Handcrafted Zanzibar Dhows at Anchor',
    location: 'Northern Coast Harbour',
    category: 'Dhows & Sailing',
    imageSrc: '/assets/aistudio/2567041538394bf1bf7e4506db8a8359_ce7ffb03.webp',
    imageAlt: 'Two richly painted wooden Swahili dhows gently floating beside a white lattice waterfront terrace',
    description:
      'Built by master shipwrights in Nungwi using centuries-old timber techniques, traditional dhows carry spices, travelers, and late-afternoon sunset sails across shimmering turquoise waters.',
    swahiliPhrase: 'Jahazi linaondoka saa kumi.',
    englishTranslation: 'The dhow departs at four o’clock.',
    featured: true,
  },
  {
    id: 'makuti-overwater-pavilion',
    title: 'Overwater Makuti Sanctuary',
    location: 'Nungwi & Kendwa Reef',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/f286f501d548bd7512f7d0f181334aba_fa3d2078.webp',
    imageAlt: 'Woven palm-thatch makuti pavilions resting on mangrove stilts over crystalline pale-blue waves',
    description:
      'Constructed with woven makuti palm thatch and mangrove timber stilts, these open-air coastal pavilions let gentle ocean breezes cool every Swahili conversation above the gentle tide.',
    swahiliPhrase: 'Upepo wa bahari ni mtulivu.',
    englishTranslation: 'The ocean breeze is calm.',
  },
  {
    id: 'wooden-canopy-reef-boat',
    title: 'White Sands & Reef Excursion Boat',
    location: 'Kendwa Beach, North Coast',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/9dd50d7667e6b5590a3988ad5ab94930_47ab358e.webp',
    imageAlt: 'Shaded green-and-white striped excursion boat resting on bright white sand beside mint-turquoise water',
    description:
      'Step aboard straight from soft coral sand into translucent reef waters. Local skippers guide full-day marine safaris to secluded snorkeling spots, tropical fruit tastings, and coastal sandbars.',
    swahiliPhrase: 'Twende baharini pamoja!',
    englishTranslation: 'Let us go to the sea together!',
  },
  {
    id: 'red-knobbed-starfish',
    title: 'Red-Knobbed Indian Ocean Starfish',
    location: 'Low-Tide Reef Lagoon',
    category: 'Marine & Artisan',
    imageSrc: '/assets/aistudio/a7f99604a4cf84a99131429603744a8a_4759f010.webp',
    imageAlt: 'Vibrant crimson-patterned sea star cradled gently above clear sunlit reef water',
    description:
      'Low tide reveals an extraordinary living tapestry along Zanzibar’s sheltered seagrass beds, where crimson-spotted starfish shimmer beneath inches of sunlit water. Guides remind visitors to observe respectfully and return marine life safely to the sea.',
    swahiliPhrase: 'Hii ni nyota ya bahari.',
    englishTranslation: 'This is a starfish.',
  },
  {
    id: 'soko-la-jumbi-market',
    title: 'Soko la Jumbi Cultural Market',
    location: 'Jumbi, Zanzibar Central',
    category: 'Stone Town & Markets',
    imageSrc: '/assets/aistudio/e63ebf8a77546be80082e3d27d9c8194_0d5a1dcf.webp',
    imageAlt: 'Bright golden arched facade of Soko la Jumbi market courtyard under clear island skies',
    description:
      'Visit Zanzibar’s vibrant modern trading hall where island farmers gather with baskets of fragrant cloves, cardamom, cinnamon, ripe mangoes, and spices—the finest classroom for practicing real-world Swahili bargaining.',
    swahiliPhrase: 'Bei gani kilo moja ya embe?',
    englishTranslation: 'How much is one kilogram of mangoes?',
  },
  {
    id: 'endless-indian-ocean-ripples',
    title: 'Sunlit Coral Lagoon Horizon',
    location: 'Paje & Jambiani Lagoon',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/6464dd417d3da590a9ddc89886ebea7b_17080497.webp',
    imageAlt: 'Sunlight dancing in silver ripples across crystalline teal shallows stretching to a deep blue horizon',
    description:
      'Where reef and horizon meet in pure turquoise brilliance, Zanzibar’s lagoons glow like liquid glass under tropical sunshine—inviting swimmers, kitesurfers, and reflective afternoon Swahili study.',
    swahiliPhrase: 'Jua linang’aa juu ya bahari.',
    englishTranslation: 'The sun is shining over the ocean.',
  },
  {
    id: 'kilimanjaro-double-deck-boat',
    title: 'Wooden Excursion Vessel "Kilimanjaro"',
    location: 'Safari Blue Route, Fumba',
    category: 'Dhows & Sailing',
    imageSrc: '/assets/aistudio/d7e5d955d25ada70439025b59a83e3eb_b10bebc9.webp',
    imageAlt: 'Two-deck traditional timber boat named Kilimanjaro gliding across shimmering aquamarine reef water',
    description:
      'Sail south across Menai Bay Conservation Area aboard classic double-decked wooden vessels shaded by canvas awnings. Watch playful dolphins surface near mangrove islets along the way.',
    swahiliPhrase: 'Safari njema baharini!',
    englishTranslation: 'Have a wonderful voyage at sea!',
  },
  {
    id: 'dusk-coastal-cottage-balcony',
    title: 'Twilight Palms & Swahili Rooftops',
    location: 'Coastal Village Retreat',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/6aad17c758848c47fb696643b0602f34_92f15c82.webp',
    imageAlt: 'Warm golden-hour veranda overlooking terracotta tile roofs, louvered wooden windows, and tall coconut palms',
    description:
      'As evening dusk softens across the island, wooden shutters open to trade winds and warm veranda lanterns illuminate tropical gardens—an inspiring setting for evening reading and Swahili poetry.',
    swahiliPhrase: 'Usiku mwema kutoka kisiwani.',
    englishTranslation: 'Good evening from the island.',
  },
  {
    id: 'elephant-black-white-safari',
    title: 'Tanzanian Savannah Giant in Monochrome',
    location: 'Mikumi / Tarangire Extension',
    category: 'Tanzania Safari Extensions',
    imageSrc: '/assets/aistudio/9b918b586c6f358179027c8a863c61fe_55b65a46.webp',
    imageAlt: 'Classic monochrome wildlife photograph of a wild African elephant standing near a safari 4x4 on the plains',
    description:
      'Only a short flight from Zanzibar lies mainland Tanzania’s iconic wildlife circuits. Encounter majestic wild elephants crossing acacia plains and put your Swahili wildlife vocabulary into action with local park rangers.',
    swahiliPhrase: 'Tembo mkubwa anatembea mbugani.',
    englishTranslation: 'A large elephant is walking on the savannah.',
  },
  {
    id: 'open-air-tinga-tinga-gallery',
    title: 'Open-Air Tinga Tinga Art & Crafts',
    location: 'Beachside Artisan Market',
    category: 'Marine & Artisan',
    imageSrc: '/assets/aistudio/c64ac3bd2eaf0d026e87316949a6fc62_759e73d9.webp',
    imageAlt: 'Colorful roadside display of hand-painted African wildlife, Maasai village, and wooden dhow canvases',
    description:
      'Discover bold East African Tinga Tinga paintings, billowing sail canvases, and hand-carved souvenirs curated under shaded palm roofs. Talking with local painters brings Swahili art, colour names, and storytelling alive.',
    swahiliPhrase: 'Picha hii imechorwa vizuri sana.',
    englishTranslation: 'This painting is beautifully drawn.',
  },
  {
    id: 'zanzibar-emerald-sandbar-boat',
    title: 'Pure White Coral Sandbar Escape',
    location: 'Menai Bay Sandbank',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/9a75e496e9c9fbaf79c72c23e24186c1_1aeec6ad.webp',
    imageAlt: 'Shaded wooden excursion boat moored beside a pristine bright-white sandbank surrounded by emerald shallows',
    description:
      'Walk barefoot on cool tidal sandbanks bordered on every side by calm jade and turquoise waters. Ideal for travelers combining island relaxation with immersive weekend coastal Swahili classes.',
    swahiliPhrase: 'Pwani hii ina mchanga mweupe.',
    englishTranslation: 'This coast has pure white sand.',
  },
  {
    id: 'wooden-jetty-low-tide-pavilion',
    title: 'Oceanfront Timber Pier Walkway',
    location: 'East Coast Reef Lagoon',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/a44a93431da9e15d6f03b66d7dd1b84b_98715493.webp',
    imageAlt: 'Long weathered wooden boardwalk framed with maritime rope leading to an overwater thatched pavilion',
    description:
      'Follow the rope-lined timber pier across tidal reef flats toward shaded lounge beds suspended directly above gentle coastal waves—perfect for enjoying spiced Swahili coffee while listening to the Indian Ocean.',
    swahiliPhrase: 'Tukutane kwenye gati la mbao.',
    englishTranslation: 'Let us meet on the wooden pier.',
  },
  {
    id: 'savannah-lion-pride-safari',
    title: 'Pride of Lions on the Savannah Track',
    location: 'Mainland Tanzania Safari Park',
    category: 'Tanzania Safari Extensions',
    imageSrc: '/assets/aistudio/4d7bf2170d763919db85e1255296cd71_2bb225a0.webp',
    imageAlt: 'Three lions pacing unhurriedly down a dusty bush trail beside an open-top safari vehicle',
    description:
      'Pair your Zanzibar beach immersion with a mainland safari adventure across Tanzania’s golden grasslands, where prides of lions roam freely beside acacia silhouettes and seasoned Swahili-speaking guides.',
    swahiliPhrase: 'Simba watatu wanatembea njiani!',
    englishTranslation: 'Three lions are walking along the path!',
  },
  {
    id: 'sunlit-coastal-veranda-palms',
    title: 'Sunlit Terracotta Villas & Palm Breeze',
    location: 'East Coast Garden Retreat',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/eef27fa7d6a183d09face54d482ec88c_4a567ba3.webp',
    imageAlt: 'Bright afternoon coastal balcony framed with flowering bougainvillea looking toward palms and the blue sea',
    description:
      'Wake up to crimson bougainvillea, birdsong, and the blue shimmer of the ocean visible between towering palm fronds—an unhurried coastal neighborhood welcoming visitors and international Swahili students.',
    swahiliPhrase: 'Hali ya hewa ni nzuri leo.',
    englishTranslation: 'The weather is wonderful today.',
  },
  {
    id: 'dhow-bow-tropical-crossing',
    title: 'Under White Canvas Sail on the Reef',
    location: 'Kwale Island Crossing',
    category: 'Dhows & Sailing',
    imageSrc: '/assets/aistudio/95b2d53da83a23d156e5caacd27805ad_67d336bb.webp',
    imageAlt: 'View from beneath a taut white lateen canvas sail overlooking another boat crossing neon-turquoise water',
    description:
      'Catch the monsoons just as Swahili sailors have for centuries. Sitting on the wooden gunwale beneath billowing white cotton sails reveals why Zanzibar’s maritime heritage shaped the entire Swahili language.',
    swahiliPhrase: 'Tunasafiri kwa tanga jeupe.',
    englishTranslation: 'We are sailing by white canvas sail.',
  },
  {
    id: 'striped-triton-sea-shells',
    title: 'Indo-Pacific Triton Shells & Coral',
    location: 'Coastal Artisans Table',
    category: 'Marine & Artisan',
    imageSrc: '/assets/aistudio/933baa652a63e23584a70469cb3c35b2_4e39193c.webp',
    imageAlt: 'Ornate brown-and-cream striped spiral sea shells and bleached reef coral arranged on warm beach sand',
    description:
      'Along coastal paths, local craftspeople showcase naturally gathered spiral seashells and polished coastal curiosities—a reminder of the island’s rich marine ecology and historic Indian Ocean trade routes.',
    swahiliPhrase: 'Hizi ni kauri na konokono wa bahari.',
    englishTranslation: 'These are coastal cowries and sea shells.',
  },
  {
    id: 'anchor-bow-palm-coastline',
    title: 'Approaching Palm-Lined Coral Shores',
    location: 'Nungwi Peninsula',
    category: 'Dhows & Sailing',
    imageSrc: '/assets/aistudio/28d8850b71ce84294357e8476de05fb9_2bab2865.webp',
    imageAlt: 'View past a coiled green anchor rope at a boat bow toward a white-sand horizon fringed with dark green palms',
    description:
      'Watching emerald palm groves rise behind a ribbon of bright white beach from the bow of an approaching boat is an unforgettable Zanzibar arrival moment.',
    swahiliPhrase: 'Tunakaribia ufukwe wa mitende.',
    englishTranslation: 'We are approaching the palm-lined beach.',
  },
  {
    id: 'nungwi-palm-shadows-aerial',
    title: 'Palm Shadows Across Powder Sands',
    location: 'Nungwi & Kendwa Coastline',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/499789ad6347dd76c1a4e644bd566650_78cdaabd.webp',
    imageAlt: 'Bird’s-eye drone photograph of long coconut palm shadows reaching across powdery beach sand into teal coral flats',
    description:
      'From directly overhead, long afternoon shadows of coconut palms trace gentle patterns across pure white sand before melting into coral-dotted aqua water.',
    swahiliPhrase: 'Kivuli cha mnazi ni kizuri ufukweni.',
    englishTranslation: 'The palm tree shade is lovely on the beach.',
  },
  {
    id: 'amber-sunset-jetty-silhouette',
    title: 'Amber Indian Ocean Sunset Pier',
    location: 'West Coast Sunset Point',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/3be2288a6205d1fb3fbc276a5d03cac5_c7e6c641.webp',
    imageAlt: 'Glowing apricot sunset reflected on glassy calm sea behind the silhouette of a thatched timber ocean pier',
    description:
      'Zanzibar’s west-facing beaches burst into deep apricot and copper hues every evening as stillness settles across the ocean—the magical hour known across coastal East Africa as magharibi.',
    swahiliPhrase: 'Jua linazama vizuri sana.',
    englishTranslation: 'The sun is setting so beautifully.',
    featured: true,
  },
  {
    id: 'elephant-jeep-golden-savannah',
    title: 'Tusker Crossing the Golden Plains',
    location: 'Tanzanian National Reserve',
    category: 'Tanzania Safari Extensions',
    imageSrc: '/assets/aistudio/918414ec018077bcf0ea3f346ab4a142_38147778.webp',
    imageAlt: 'View from inside an open-roof Land Cruiser watching a long-tusked elephant cross a sandy bush trail',
    description:
      'Step outside Stone Town’s narrow alleys for a thrilling mainland game drive where calm, long-tusked bull elephants stride across sun-warmed red earth just yards from your open-roof safari cruiser.',
    swahiliPhrase: 'Tuko kwenye safari ya mbugani!',
    englishTranslation: 'We are on a wildlife safari!',
  },
  {
    id: 'aerial-pier-over-coral-reef',
    title: 'Reef Walk & Aerial Pier Geometry',
    location: 'Matemwe / Kiwengwa Coast',
    category: 'Overwater & Coastal',
    imageSrc: '/assets/aistudio/2461bb47c18b35a0b7c2b29f6751e986_144beab5.webp',
    imageAlt: 'Vertical drone perspective of a narrow wooden jetty stretching from palm gardens out over marbled coral reef',
    description:
      'When the Indian Ocean recedes along Zanzibar’s eastern shores, a natural mosaic of seagrass meadows and coral pools emerges right beneath coastal timber walkways.',
    swahiliPhrase: 'Maji yamekupwa sasa asubuhi.',
    englishTranslation: 'The tide has gone out this morning.',
  },
  {
    id: 'teardrop-emerald-island-aerial',
    title: 'Emerald Casuarina Isle & Sand Spit',
    location: 'Changuu / Pungume Reef Area',
    category: 'Lagoons & Sandbanks',
    imageSrc: '/assets/aistudio/589f169a5a6bbc922c5692744e282b3d_e5854443.webp',
    imageAlt: 'Aerial view of a teardrop green island encircled by sculpted white sand spits and radiant turquoise water',
    description:
      'Encircled by sweeping ivory sandbars and forested by casuarina pines, Zanzibar’s outer sanctuary islets preserve giant Aldabra tortoises, quiet nature trails, and untouched reef coves.',
    swahiliPhrase: 'Kisiwa kidogo kimezungukwa na bahari.',
    englishTranslation: 'The small island is surrounded by the sea.',
    featured: true,
  },
  {
    id: 'aerial-ngalawa-outrigger-beach',
    title: 'Traditional Ngalawa Canoe & Beach Cabanas',
    location: 'Bwejuu & Paje Shoreline',
    category: 'Dhows & Sailing',
    imageSrc: '/assets/aistudio/d9de595946ef4db63432a45891f8e68f_f511659e.webp',
    imageAlt: 'Top-down drone view showing a carved ngalawa outrigger canoe resting on white beach sand near sun cabanas',
    description:
      'Spot the narrow carved hull and twin outriggers of a traditional ngalawa canoe resting between morning fishing tides along Paje’s wide sand flats.',
    swahiliPhrase: 'Ngalawa imepakiwa ufukweni.',
    englishTranslation: 'The outrigger canoe is parked on the shore.',
  },
  {
    id: 'stone-town-palm-promenade-walk',
    title: 'Morning Walk Along Forodhani Seafront',
    location: 'Stone Town Harbour Walk',
    category: 'Stone Town & Markets',
    imageSrc: '/assets/aistudio/132dd84ff1f43be062b4060babb5c63e_b7bcbacb.webp',
    imageAlt: 'Morning promenade under tall coconut palms facing historic white stone facades and carved wooden balconies',
    description:
      'Begin the morning along Stone Town’s breezy harbour walkway before joining your in-person Swahili teacher nearby. Friendly greetings pass naturally between students, elders, and fishermen.',
    swahiliPhrase: 'Shikamoo! Marahaba!',
    englishTranslation: 'Respectful greeting & warm reply!',
  },
  {
    id: 'stone-town-carved-balconies-view',
    title: 'Carved Timber Balconies of Old Town',
    location: 'Kelele & Shangani Waterfront',
    category: 'Stone Town & Markets',
    imageSrc: '/assets/aistudio/636d93cd02e3ef6891a22038be9b88f5_4242e8f4.webp',
    imageAlt: 'Closer street-level perspective of intricate dark teak fretwork balconies and louvered shutters beside coconut palms',
    description:
      'Look up to admire Zanzibar’s celebrated multi-storey teak balconies adorned with intricate fretwork and cool sea-facing shutters—monuments to centuries of Swahili architectural artistry.',
    swahiliPhrase: 'Majengo haya yana nakshi za asili.',
    englishTranslation: 'These buildings have traditional carvings.',
  },
];

export function filterAttractionsByCategory(
  category: AttractionCategory | 'All',
  items: ZanzibarAttraction[] = ZANZIBAR_ATTRACTIONS
): ZanzibarAttraction[] {
  if (category === 'All') return items;
  return items.filter((item) => item.category === category);
}
