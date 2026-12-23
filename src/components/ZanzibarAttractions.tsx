import { Compass, MapPin, Sparkles, Volume2, X } from 'lucide-react';
import { useState } from 'react';
import {
  ATTRACTION_CATEGORIES,
  AttractionCategory,
  filterAttractionsByCategory,
  ZANZIBAR_ATTRACTIONS,
  ZanzibarAttraction,
} from '../data/zanzibarAttractions';

interface ZanzibarAttractionsProps {
  onBookZanzibarClass: () => void;
  compactPreview?: boolean;
  onExploreAllAttractions?: () => void;
  studiedAttractionIds?: string[];
  onMarkAttractionStudied?: (attractionId: string) => void;
}

export function speakSwahiliPhrase(phrase: string) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.lang = 'sw-TZ';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech synthesis availability errors
  }
}

export function ZanzibarAttractions({
  onBookZanzibarClass,
  compactPreview = false,
  onExploreAllAttractions,
  studiedAttractionIds = [],
  onMarkAttractionStudied,
}: ZanzibarAttractionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<AttractionCategory | 'All'>('All');
  const [activeLightbox, setActiveLightbox] = useState<ZanzibarAttraction | null>(null);

  const filtered = filterAttractionsByCategory(selectedCategory, ZANZIBAR_ATTRACTIONS);
  const displayedItems = compactPreview && selectedCategory === 'All' ? filtered.slice(0, 6) : filtered;

  return (
    <section
      id="zanzibar-attractions"
      className="scroll-mt-20 border-t border-[#D4E8EC] bg-[#F4FAFB] py-14 lg:py-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Explore Zanzibar &amp; Tanzania
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3.2vw,2.65rem)] font-semibold tracking-tight text-[#0F242B] [text-wrap:balance]">
              Where Turquoise Lagoons Meet Living Swahili Heritage
            </h2>
            <p className="mt-3 text-base text-[#3A545D] leading-relaxed">
              From UNESCO coral-stone alleys in Stone Town and handcrafted wooden dhows to powder-white
              sandbanks and mainland wildlife safaris, every destination below invites you to visit
              Zanzibar—and speak Swahili naturally along the way.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {compactPreview && onExploreAllAttractions && (
              <button
                type="button"
                onClick={onExploreAllAttractions}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>View All {ZANZIBAR_ATTRACTIONS.length} Attractions</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBookZanzibarClass}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Book Zanzibar Immersion</span>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Zanzibar attraction categories"
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#D4E8EC] pb-4"
        >
          {(['All', ...ATTRACTION_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === 'All'
                ? ZANZIBAR_ATTRACTIONS.length
                : filterAttractionsByCategory(cat).length;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-white text-[#3A545D] border border-[#D4E8EC] hover:border-[#0891B2] hover:text-[#0369A1]'
                }`}
              >
                {cat} <span className="opacity-75 font-mono text-[11px]">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Editorial Tourist Attraction Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedItems.map((attraction) => (
            <article
              key={attraction.id}
              data-testid={`attraction-card-${attraction.id}`}
              className="group bg-white border border-[#D4E8EC] rounded-xl overflow-hidden flex flex-col hover:border-[#0891B2] transition-colors"
            >
              <button
                type="button"
                onClick={() => setActiveLightbox(attraction)}
                aria-label={`Inspect ${attraction.title}`}
                className="relative aspect-[4/5] w-full overflow-hidden bg-[#E0F2FE] cursor-pointer text-left"
              >
                <img
                  src={attraction.imageSrc}
                  alt={attraction.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A2530]/75 via-[#0A2530]/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <span className="inline-flex items-center gap-1 text-xs font-medium drop-shadow">
                    <MapPin className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                    {attraction.location}
                  </span>
                </div>
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                    {attraction.category}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#0F242B] leading-snug">
                    {attraction.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3A545D] leading-relaxed">
                    {attraction.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E6F2F4] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#5A7680]">
                      Useful Swahili Phrase
                    </p>
                    <p className="text-sm font-semibold text-[#0369A1] truncate">
                      “{attraction.swahiliPhrase}”
                    </p>
                    <p className="text-xs text-[#4D6973] truncate">
                      {attraction.englishTranslation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      speakSwahiliPhrase(attraction.swahiliPhrase);
                      onMarkAttractionStudied?.(attraction.id);
                    }}
                    aria-label={`Pronounce Swahili phrase: ${attraction.swahiliPhrase}`}
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                      studiedAttractionIds.includes(attraction.id)
                        ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                        : 'border-[#D4E8EC] bg-[#F4FAFB] text-[#0369A1] hover:bg-[#ECFEFF]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {compactPreview && selectedCategory === 'All' && filtered.length > displayedItems.length && onExploreAllAttractions && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={onExploreAllAttractions}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg transition-colors cursor-pointer"
            >
              <span>Explore All {ZANZIBAR_ATTRACTIONS.length} Zanzibar &amp; Tanzania Attractions</span>
              <Compass className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="attraction-lightbox-title"
          className="fixed inset-0 z-50 bg-[#071D26]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveLightbox(null)}
        >
          <div
            className="bg-white border border-[#D4E8EC] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 bg-[#0F242B] flex items-center justify-center max-h-[65vh] md:max-h-[85vh]">
              <img
                src={activeLightbox.imageSrc}
                alt={activeLightbox.imageAlt}
                className="w-full h-full object-contain max-h-[65vh] md:max-h-[85vh]"
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                      {activeLightbox.category} · {activeLightbox.location}
                    </p>
                    <h3
                      id="attraction-lightbox-title"
                      className="mt-1.5 font-display text-2xl font-semibold text-[#0F242B]"
                    >
                      {activeLightbox.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveLightbox(null)}
                    aria-label="Close attraction details"
                    className="w-9 h-9 rounded-lg border border-[#D4E8EC] text-[#3A545D] hover:bg-[#F4FAFB] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-4 text-sm sm:text-base text-[#3A545D] leading-relaxed">
                  {activeLightbox.description}
                </p>

                <div className="mt-6 p-4 rounded-xl bg-[#F4FAFB] border border-[#D4E8EC]">
                  <p className="text-xs font-semibold text-[#0D9488]">
                    Speak Like a Local in Zanzibar
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-[#0F242B]">
                    “{activeLightbox.swahiliPhrase}”
                  </p>
                  <p className="mt-0.5 text-sm text-[#3A545D]">
                    {activeLightbox.englishTranslation}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      speakSwahiliPhrase(activeLightbox.swahiliPhrase);
                      onMarkAttractionStudied?.(activeLightbox.id);
                    }}
                    className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-[#0369A1] bg-white border border-[#B8DCE6] hover:bg-[#ECFEFF] rounded-lg cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Listen to Pronunciation</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E6F2F4]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveLightbox(null);
                    onBookZanzibarClass();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer min-h-[42px]"
                >
                  Book Face-to-Face Class in Zanzibar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
