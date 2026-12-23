import { BookOpen, CheckCircle2, Circle, Search, Volume2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  filterDictionary,
  LIBRARY_BOOKS,
  LIBRARY_GENRES,
  LibraryBook,
  LibraryGenre,
  SWAHILI_PROVERBS,
} from '../data/digitalLibrary';
import { fetchPublishedBooks } from '../services/firebaseDb';
import { speakSwahiliPhrase } from './ZanzibarAttractions';

interface DigitalLibraryProps {
  refreshVersion?: number;
  readBookIds?: string[];
  onToggleBookRead?: (bookId: string) => void;
}

export function DigitalLibrary({
  refreshVersion = 0,
  readBookIds = [],
  onToggleBookRead,
}: DigitalLibraryProps) {
  const [selectedGenre, setSelectedGenre] = useState<LibraryGenre | 'All'>('All');
  const [dictQuery, setDictQuery] = useState('');
  const [activeBook, setActiveBook] = useState<LibraryBook | null>(null);
  const [remoteBooks, setRemoteBooks] = useState<LibraryBook[]>([]);

  useEffect(() => {
    fetchPublishedBooks()
      .then((docs) => {
        const mapped: LibraryBook[] = docs.map((d) => ({
          id: `remote-${d.id}`,
          title: d.title,
          subtitle: d.subtitle,
          genre: (LIBRARY_GENRES.includes(d.genre as LibraryGenre)
            ? d.genre
            : 'Short Stories') as LibraryGenre,
          language: d.language,
          level: d.level,
          author: d.author,
          summary: d.summary,
          readTimeMinutes: Math.max(3, Math.ceil(d.bodyText.split(/\s+/).length / 180)),
          chapters: [
            {
              heading: 'Full Text',
              paragraphs: d.bodyText.split(/\n{2,}/).filter(Boolean),
            },
          ],
        }));
        setRemoteBooks(mapped);
      })
      .catch(() => {
        // gracefully fall back to built-in library catalog
      });
  }, [refreshVersion]);

  const allBooks = useMemo(() => [...remoteBooks, ...LIBRARY_BOOKS], [remoteBooks]);

  const visibleBooks =
    selectedGenre === 'All'
      ? allBooks
      : allBooks.filter((b) => b.genre === selectedGenre);

  const showDictionary = selectedGenre === 'All' || selectedGenre === 'Dictionaries';
  const showProverbs = selectedGenre === 'All' || selectedGenre === 'Proverbs & Expressions';
  const dictionaryMatches = filterDictionary(dictQuery);

  return (
    <section
      id="digital-library"
      className="scroll-mt-20 border-t border-[#D4E8EC] bg-white py-14 lg:py-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Digital Library · Maktaba ya Mtandaoni
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.45rem)] font-semibold tracking-tight text-[#0F242B]">
              Read Swahili Literature, Grammar Books, Dictionaries &amp; Proverbs Online
            </h2>
            <p className="mt-2.5 text-base text-[#3A545D] leading-relaxed">
              Browse Ngonjera poetic dialogues, Tamthilia plays, classic Mashairi, Riwaya novels,
              short stories, Swahili and English grammar guides, and our searchable bilingual
              dictionary.
            </p>
          </div>
          {onToggleBookRead && (
            <div className="bg-[#F4FAFB] border border-[#D4E8EC] rounded-xl px-4 py-3 min-w-[210px]">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#3A545D]">Reading Progress</span>
                <span className="font-mono text-[#0D9488] tabular-nums">
                  {allBooks.length > 0
                    ? Math.round(
                        (allBooks.filter((b) => readBookIds.includes(b.id)).length / allBooks.length) *
                          100
                      )
                    : 0}
                  %
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-[#E6F2F4] overflow-hidden">
                <div
                  className="h-full bg-[#0D9488] transition-all duration-300"
                  style={{
                    width: `${
                      allBooks.length > 0
                        ? Math.round(
                            (allBooks.filter((b) => readBookIds.includes(b.id)).length /
                              allBooks.length) *
                              100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
              <p className="mt-1 text-[11px] font-mono text-[#4D6973] tabular-nums">
                {allBooks.filter((b) => readBookIds.includes(b.id)).length} / {allBooks.length} books read
              </p>
            </div>
          )}
        </div>

        {/* Genre Filter Tabs */}
        <div
          role="tablist"
          aria-label="Digital library genres"
          className="mt-8 flex flex-wrap gap-2 border-b border-[#D4E8EC] pb-4"
        >
          {(['All', ...LIBRARY_GENRES] as const).map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-[#F4FAFB] text-[#3A545D] border border-[#D4E8EC] hover:border-[#0891B2] hover:text-[#0369A1]'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>

        {/* Books Grid */}
        {visibleBooks.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleBooks.map((book) => (
              <article
                key={book.id}
                className="border border-[#D4E8EC] bg-[#F4FAFB] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#0891B2] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#0D9488] font-semibold">
                    <span>{book.genre}</span>
                    <span className="font-mono text-[#4D6973]">
                      {book.level} · {book.readTimeMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#0F242B]">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#0369A1]">{book.subtitle}</p>
                  <p className="mt-3 text-sm text-[#3A545D] leading-relaxed">{book.summary}</p>
                </div>

                <div className="pt-4 border-t border-[#D4E8EC] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#4D6973] truncate">By {book.author}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {onToggleBookRead && (
                      <button
                        type="button"
                        onClick={() => onToggleBookRead(book.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                          readBookIds.includes(book.id)
                            ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                            : 'bg-white border-[#D4E8EC] text-[#4D6973] hover:text-[#0369A1]'
                        }`}
                      >
                        {readBookIds.includes(book.id) ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{readBookIds.includes(book.id) ? 'Read' : 'Done?'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveBook(book)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Read</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Interactive Swahili-English Dictionary */}
        {showDictionary && (
          <div className="mt-12 border border-[#D4E8EC] bg-[#F4FAFB] rounded-xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                  Bilingual Lexicon
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#0F242B]">
                  Swahili &amp; English Dictionary
                </h3>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-[#4D6973] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={dictQuery}
                  onChange={(e) => setDictQuery(e.target.value)}
                  placeholder="Search Swahili or English..."
                  aria-label="Search Swahili and English dictionary"
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-[#B8DCE6] rounded-lg focus:outline-2 focus:outline-[#0369A1]"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {dictionaryMatches.map((entry) => (
                <div
                  key={entry.swahili}
                  className="bg-white border border-[#D4E8EC] rounded-lg p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-display text-lg font-semibold text-[#0369A1]">
                        {entry.swahili}
                      </span>
                      <span className="text-xs font-mono text-[#0D9488]">
                        {entry.partOfSpeech}
                        {entry.nounClass ? ` · ${entry.nounClass}` : ''}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[#0F242B]">{entry.english}</p>
                    <p className="mt-2 text-xs text-[#3A545D]">
                      <span className="font-semibold">Sw:</span> {entry.exampleSw}
                    </p>
                    <p className="text-xs text-[#4D6973]">
                      <span className="font-semibold">En:</span> {entry.exampleEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakSwahiliPhrase(entry.exampleSw)}
                    aria-label={`Hear pronunciation for ${entry.swahili}`}
                    className="w-8 h-8 rounded-lg border border-[#D4E8EC] bg-[#F4FAFB] text-[#0369A1] hover:bg-[#ECFEFF] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {dictionaryMatches.length === 0 && (
                <p className="text-sm text-[#4D6973] col-span-2">
                  No dictionary entries matched “{dictQuery}”. Try searching “Bahari”, “Jahazi”,
                  or “Karibu”.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Proverbs & Traditional Expressions */}
        {showProverbs && (
          <div className="mt-12">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
              Methali na Misemo
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#0F242B]">
              Swahili Proverbs &amp; Traditional Expressions
            </h3>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {SWAHILI_PROVERBS.map((proverb) => (
                <article
                  key={proverb.swahili}
                  className="border border-[#D4E8EC] bg-[#F4FAFB] rounded-xl p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="font-display text-lg font-semibold text-[#0369A1]">
                      “{proverb.swahili}”
                    </p>
                    <p className="mt-1 text-xs italic text-[#4D6973]">
                      Literal: {proverb.literalTranslation}
                    </p>
                    <p className="mt-2.5 text-sm text-[#0F242B] leading-relaxed">
                      {proverb.meaningEnglish}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#D4E8EC] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#3A545D]">{proverb.usageContext}</span>
                    <button
                      type="button"
                      onClick={() => speakSwahiliPhrase(proverb.swahili)}
                      aria-label={`Hear proverb: ${proverb.swahili}`}
                      className="w-8 h-8 rounded-lg border border-[#D4E8EC] bg-white text-[#0369A1] hover:bg-[#ECFEFF] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Online Book Reader Modal */}
      {activeBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-reader-title"
          className="fixed inset-0 z-50 bg-[#071D26]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveBook(null)}
        >
          <div
            className="bg-white border border-[#D4E8EC] rounded-2xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D4E8EC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                  {activeBook.genre} · {activeBook.language} · {activeBook.level}
                </p>
                <h3
                  id="book-reader-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#0F242B]"
                >
                  {activeBook.title}
                </h3>
                <p className="text-sm text-[#4D6973]">
                  {activeBook.subtitle} · By {activeBook.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label="Close book reader"
                className="w-9 h-9 rounded-lg border border-[#D4E8EC] text-[#3A545D] hover:bg-[#F4FAFB] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {activeBook.chapters.map((chapter) => (
                <div key={chapter.heading} className="space-y-3">
                  <h4 className="font-display text-lg font-semibold text-[#0369A1]">
                    {chapter.heading}
                  </h4>
                  {chapter.paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="text-sm sm:text-base text-[#0F242B] leading-relaxed whitespace-pre-line bg-[#F4FAFB] border border-[#E6F2F4] rounded-lg p-4"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            {onToggleBookRead && (
              <div className="mt-6 pt-5 border-t border-[#D4E8EC] flex justify-end">
                <button
                  type="button"
                  onClick={() => onToggleBookRead(activeBook.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border cursor-pointer ${
                    readBookIds.includes(activeBook.id)
                      ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                      : 'bg-[#0369A1] border-[#0369A1] text-white hover:bg-[#075985]'
                  }`}
                >
                  {readBookIds.includes(activeBook.id) ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {readBookIds.includes(activeBook.id)
                      ? 'Completed in Dashboard'
                      : 'Mark Book as Read'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
