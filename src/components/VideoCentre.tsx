import { BookOpenCheck, CheckCircle2, Circle, ExternalLink, Play, Volume2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  VIDEO_CATEGORIES,
  VIDEO_LESSONS,
  VideoCategory,
  VideoLesson,
} from '../data/academyAndVideos';
import { fetchPublishedVideos } from '../services/firebaseDb';
import { speakSwahiliPhrase } from './ZanzibarAttractions';

interface VideoCentreProps {
  refreshVersion?: number;
  watchedVideoIds?: string[];
  onToggleVideoWatched?: (videoId: string) => void;
}

type ExtendedVideoLesson = VideoLesson & { externalVideoUrl?: string };

export function VideoCentre({
  refreshVersion = 0,
  watchedVideoIds = [],
  onToggleVideoWatched,
}: VideoCentreProps) {
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory | 'All'>('All');
  const [activeLesson, setActiveLesson] = useState<ExtendedVideoLesson | null>(null);
  const [remoteVideos, setRemoteVideos] = useState<ExtendedVideoLesson[]>([]);

  useEffect(() => {
    fetchPublishedVideos()
      .then((docs) => {
        const mapped: ExtendedVideoLesson[] = docs.map((d) => ({
          id: `remote-vid-${d.id}`,
          title: d.title,
          category: (VIDEO_CATEGORIES.includes(d.category as VideoCategory)
            ? d.category
            : 'Everyday Conversations') as VideoCategory,
          language: d.language,
          level: d.level,
          duration: d.duration,
          instructor: d.instructor,
          thumbnailSrc: '/assets/aistudio/0e6a794fd5ceda6762cfbba691d6ae14_330952b1.webp',
          videoSrc: '/assets/videos/stone-town-greetings.mp4',
          summary: d.summary,
          speakingExercise: d.speakingExercise,
          externalVideoUrl: d.videoUrl || undefined,
          keyPhrases: [
            {
              target: 'Karibu tena darasani!',
              meaning: 'Welcome back to the lesson! Practice repeating aloud.',
            },
          ],
        }));
        setRemoteVideos(mapped);
      })
      .catch(() => {});
  }, [refreshVersion]);

  const allLessons = useMemo<ExtendedVideoLesson[]>(
    () => [...remoteVideos, ...VIDEO_LESSONS],
    [remoteVideos]
  );

  const visibleLessons =
    selectedCategory === 'All'
      ? allLessons
      : allLessons.filter((lesson) => lesson.category === selectedCategory);

  const featuredLesson = allLessons[0] || VIDEO_LESSONS[0];
  const watchedCount = allLessons.filter((l) => watchedVideoIds.includes(l.id)).length;
  const videoPct = allLessons.length > 0 ? Math.round((watchedCount / allLessons.length) * 100) : 0;

  return (
    <section
      id="video-centre"
      className="scroll-mt-20 border-t border-[#D4E8EC] bg-[#F4FAFB] py-14 lg:py-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Educational Video Centre · Watch &amp; Practice
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.45rem)] font-semibold tracking-tight text-[#0F242B]">
              Guided Swahili &amp; English Video Lessons Across Every Skill
            </h2>
            <p className="mt-2.5 text-base text-[#3A545D] leading-relaxed">
              Watch clean Zanzibar video lessons from beginner to advanced level covering
              pronunciation, everyday dialogues, grammar, vocabulary, listening practice, and
              coastal traditions.
            </p>
          </div>
          {onToggleVideoWatched && (
            <div className="bg-white border border-[#D4E8EC] rounded-xl px-4 py-3 min-w-[210px]">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#3A545D]">Videos Watched</span>
                <span className="font-mono text-[#0369A1] tabular-nums">{videoPct}%</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-[#E6F2F4] overflow-hidden">
                <div
                  className="h-full bg-[#0369A1] transition-all duration-300"
                  style={{ width: `${videoPct}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] font-mono text-[#4D6973] tabular-nums">
                {watchedCount} / {allLessons.length} lessons completed
              </p>
            </div>
          )}
        </div>

        {/* Featured Playable Video Reel */}
        {featuredLesson && (
          <div className="mt-8 bg-white border border-[#D4E8EC] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 bg-[#071D26] relative overflow-hidden aspect-[16/9]">
              <video
                controls
                playsInline
                poster={featuredLesson.thumbnailSrc}
                src={featuredLesson.videoSrc || '/assets/videos/stone-town-greetings.mp4'}
                className="absolute inset-0 w-full h-full object-cover"
              >
                Your browser does not support HTML5 video playback.
              </video>
            </div>
            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0D9488]">
                  Featured Lesson Video · {featuredLesson.duration}
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#0F242B] leading-snug">
                  {featuredLesson.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#3A545D] leading-relaxed">
                  {featuredLesson.summary}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E6F2F4]">
                <button
                  type="button"
                  onClick={() => setActiveLesson(featuredLesson)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Full Script &amp; Audio</span>
                </button>
                {onToggleVideoWatched && (
                  <button
                    type="button"
                    onClick={() => onToggleVideoWatched(featuredLesson.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                      watchedVideoIds.includes(featuredLesson.id)
                        ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                        : 'bg-[#F4FAFB] border-[#B8DCE6] text-[#0369A1] hover:bg-[#ECFEFF]'
                    }`}
                  >
                    {watchedVideoIds.includes(featuredLesson.id) ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {watchedVideoIds.includes(featuredLesson.id) ? 'Watched' : 'Mark Watched'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Video Category Filter */}
        <div
          role="tablist"
          aria-label="Educational video categories"
          className="mt-8 flex flex-wrap gap-2 border-b border-[#D4E8EC] pb-4"
        >
          {(['All', ...VIDEO_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-white text-[#3A545D] border border-[#D4E8EC] hover:border-[#0891B2] hover:text-[#0369A1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Video Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleLessons.map((lesson) => {
            const isWatched = watchedVideoIds.includes(lesson.id);
            return (
              <article
                key={lesson.id}
                className="bg-white border border-[#D4E8EC] rounded-xl overflow-hidden flex flex-col hover:border-[#0891B2] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setActiveLesson(lesson)}
                  aria-label={`Open lesson: ${lesson.title}`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F242B] cursor-pointer text-left group"
                >
                  <img
                    src={lesson.thumbnailSrc}
                    alt={lesson.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-[#0A2530]/35 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-white/95 text-[#0369A1] flex items-center justify-center shadow-sm">
                      <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[11px] font-mono font-medium bg-[#0A2530]/85 text-white rounded">
                    {lesson.duration}
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0D9488]">
                      {lesson.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#0F242B] leading-snug">
                      {lesson.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#3A545D] leading-relaxed">{lesson.summary}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E6F2F4] flex items-center justify-between gap-2 text-xs text-[#4D6973]">
                    <span>
                      {lesson.language} · {lesson.level}
                    </span>
                    <div className="flex items-center gap-2">
                      {onToggleVideoWatched && (
                        <button
                          type="button"
                          onClick={() => onToggleVideoWatched(lesson.id)}
                          aria-label={isWatched ? `Unmark ${lesson.title} watched` : `Mark ${lesson.title} watched`}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border font-medium cursor-pointer ${
                            isWatched
                              ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                              : 'border-[#D4E8EC] bg-[#F4FAFB] text-[#4D6973] hover:text-[#0369A1]'
                          }`}
                        >
                          {isWatched ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{isWatched ? 'Watched' : 'Done?'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveLesson(lesson)}
                        className="font-semibold text-[#0369A1] hover:underline cursor-pointer"
                      >
                        Play →
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Interactive Video Lesson Studio Modal */}
      {activeLesson && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-lesson-title"
          className="fixed inset-0 z-50 bg-[#071D26]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveLesson(null)}
        >
          <div
            className="bg-white border border-[#D4E8EC] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#D4E8EC]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0D9488]">
                  {activeLesson.category} · {activeLesson.duration}
                </p>
                <h3
                  id="video-lesson-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#0F242B]"
                >
                  {activeLesson.title}
                </h3>
                <p className="text-xs text-[#4D6973] mt-0.5">
                  Instructor: {activeLesson.instructor} · Level: {activeLesson.level}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLesson(null)}
                aria-label="Close lesson player"
                className="w-9 h-9 rounded-lg border border-[#D4E8EC] text-[#3A545D] hover:bg-[#F4FAFB] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 aspect-[16/9] rounded-xl overflow-hidden border border-[#D4E8EC] relative bg-[#071D26]">
              {activeLesson.externalVideoUrl &&
              /\.(mp4|webm|ogg)(\?.*)?$/i.test(activeLesson.externalVideoUrl) ? (
                <video
                  controls
                  autoPlay
                  playsInline
                  poster={activeLesson.thumbnailSrc}
                  src={activeLesson.externalVideoUrl}
                  className="w-full h-full object-cover"
                />
              ) : activeLesson.videoSrc ? (
                <video
                  controls
                  autoPlay
                  playsInline
                  poster={activeLesson.thumbnailSrc}
                  src={activeLesson.videoSrc}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={activeLesson.thumbnailSrc}
                  alt={activeLesson.title}
                  className="w-full h-full object-cover"
                />
              )}
              {activeLesson.externalVideoUrl &&
                !/\.(mp4|webm|ogg)(\?.*)?$/i.test(activeLesson.externalVideoUrl) && (
                  <a
                    href={activeLesson.externalVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#0369A1] rounded-lg shadow"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open External Video</span>
                  </a>
                )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#3A545D] flex-1">{activeLesson.summary}</p>
              {onToggleVideoWatched && (
                <button
                  type="button"
                  onClick={() => onToggleVideoWatched(activeLesson.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border shrink-0 cursor-pointer ${
                    watchedVideoIds.includes(activeLesson.id)
                      ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F766E]'
                      : 'bg-[#0369A1] border-[#0369A1] text-white hover:bg-[#075985]'
                  }`}
                >
                  {watchedVideoIds.includes(activeLesson.id) ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {watchedVideoIds.includes(activeLesson.id)
                      ? 'Completed in Dashboard'
                      : 'Mark Lesson Watched'}
                  </span>
                </button>
              )}
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h4 className="text-sm font-semibold text-[#0F242B]">
                  Key Phrases — Click Audio to Practice Pronunciation
                </h4>
                <div className="mt-3 space-y-2.5">
                  {activeLesson.keyPhrases.map((phrase) => (
                    <div
                      key={phrase.target}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#F4FAFB] border border-[#D4E8EC]"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0369A1]">{phrase.target}</p>
                        <p className="text-xs text-[#4D6973]">{phrase.meaning}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakSwahiliPhrase(phrase.target)}
                        aria-label={`Play pronunciation: ${phrase.target}`}
                        className="w-9 h-9 rounded-lg border border-[#D4E8EC] bg-white text-[#0369A1] hover:bg-[#ECFEFF] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#ECFEFF] border border-[#B8DCE6]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1]">
                  <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Speaking &amp; Voice-Note Exercise</span>
                </div>
                <p className="mt-1.5 text-sm text-[#0F242B]">{activeLesson.speakingExercise}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
