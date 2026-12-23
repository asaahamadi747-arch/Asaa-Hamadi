import { ArrowRight, Check, Compass, Copy, Globe, Landmark, MapPin, MessageSquare, Video } from 'lucide-react';
import { useState } from 'react';
import {
  COURSE_PACKAGES,
  LIVE_VIDEO_BENEFITS,
  OFFICIAL_NMB_BANK_ACCOUNT,
  ONLINE_PLATFORMS,
} from '../utils/formSchema';

interface HeroAndShowcaseProps {
  selectedPackage: string;
  onSelectPackage: (packageChoiceValue: string) => void;
  onStartRegistration: () => void;
  onExploreAttractions: () => void;
}

interface EditorialPhotoProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

function EditorialPhoto({ src, alt, fallbackTitle, className = '' }: EditorialPhotoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#E0F2FE] to-[#CCFBF1] text-[#0369A1] ${className}`}
      >
        <Globe className="w-8 h-8 mb-2 opacity-70" aria-hidden="true" />
        <p className="text-sm font-medium text-center">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export function HeroAndShowcase({
  selectedPackage,
  onSelectPackage,
  onStartRegistration,
  onExploreAttractions,
}: HeroAndShowcaseProps) {
  const [copiedAccount, setCopiedAccount] = useState(false);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_NMB_BANK_ACCOUNT.accountNumber);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      // ignore clipboard restriction inside embedded iframes
    }
  };

  return (
    <div id="top">
      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Zanzibar &amp; Global Campus · Swahili &amp; English Academy
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-[#0F242B] [text-wrap:balance]">
              Learn Swahili. Speak Confidently. Discover Zanzibar.
            </h1>
            <p className="mt-5 text-base sm:text-[17px] leading-[1.65] text-[#3A545D] max-w-[58ch]">
              Join international students learning Swahili and English through live one-on-one
              video lessons, face-to-face classes in Zanzibar, WhatsApp voice-note pronunciation
              coaching, our Digital Library, and curated island excursions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartRegistration}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#0369A1] focus-visible:outline-offset-2"
              >
                <span>Start Registration</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onExploreAttractions}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#0D9488] bg-white border border-[#B8DCE6] hover:bg-[#F0FDFA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#0369A1]"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Explore Zanzibar Attractions</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-12 gap-3 h-[340px] sm:h-[380px] lg:h-[420px]">
            <div className="col-span-7 relative h-full overflow-hidden rounded-xl border border-[#D4E8EC] bg-white">
              <EditorialPhoto
                src="/assets/aistudio/0e6a794fd5ceda6762cfbba691d6ae14_330952b1.webp"
                alt="Historic Stone Town seafront palaces and palm promenade overlooking Zanzibar waters"
                fallbackTitle="Stone Town, Zanzibar Seafront"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
            <div className="col-span-5 h-full grid grid-rows-2 gap-3">
              <div className="relative h-full overflow-hidden rounded-xl border border-[#D4E8EC] bg-white">
                <EditorialPhoto
                  src="/assets/aistudio/2567041538394bf1bf7e4506db8a8359_ce7ffb03.webp"
                  alt="Traditional wooden Zanzibar dhows anchored over turquoise Indian Ocean shallows"
                  fallbackTitle="Zanzibar Wooden Dhows"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="relative h-full overflow-hidden rounded-xl border border-[#D4E8EC] bg-white">
                <EditorialPhoto
                  src="/assets/aistudio/045e9f811a92120e69c214b9ec9d78d8_7b96f11e.webp"
                  alt="White coral sandbank beach bathed in clear aquamarine Indian Ocean surf"
                  fallbackTitle="Nakupenda Sandbank, Zanzibar"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Feature Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#D4E8EC] rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#D4E8EC]">
          <div className="p-5">
            <p className="text-xs font-semibold text-[#0D9488]">01. Live Online Video</p>
            <p className="mt-1.5 text-sm font-semibold text-[#0F242B]">
              Google Meet, Zoom &amp; WhatsApp
            </p>
            <p className="mt-1 text-xs text-[#4D6973] leading-relaxed">
              Real-time conversation and immediate pronunciation feedback from anywhere.
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-[#0D9488]">02. Zanzibar In-Person</p>
            <p className="mt-1.5 text-sm font-semibold text-[#0F242B]">
              Face-to-Face Immersion
            </p>
            <p className="mt-1 text-xs text-[#4D6973] leading-relaxed">
              Practice Swahili directly amid Stone Town’s heritage, markets, and coastal waters.
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-[#0D9488]">03. Digital Library &amp; Videos</p>
            <p className="mt-1.5 text-sm font-semibold text-[#0F242B]">
              Swahili &amp; English Resources
            </p>
            <p className="mt-1 text-xs text-[#4D6973] leading-relaxed">
              Ngonjera, Tamthilia, Mashairi, Riwaya, grammar guides, dictionaries, and lessons.
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-[#0D9488]">04. Flexible Pricing</p>
            <p className="mt-1.5 text-sm font-semibold text-[#0F242B] font-mono tabular-nums">
              From $15 / TZS 38,000
            </p>
            <p className="mt-1 text-xs text-[#4D6973] leading-relaxed">
              Start with a free 15-minute introductory session before choosing a package.
            </p>
          </div>
        </div>
      </section>

      {/* Class Formats & Voice Note Learning System */}
      <section
        id="classes"
        className="scroll-mt-20 border-t border-[#D4E8EC] bg-white py-14 lg:py-20"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
              Class Formats &amp; Methodology
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight text-[#0F242B] [text-wrap:balance]">
              Built around active speaking, clear pronunciation, and everyday confidence
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Live Video Interaction */}
            <article className="lg:col-span-7 border border-[#D4E8EC] rounded-xl overflow-hidden bg-[#F4FAFB] flex flex-col">
              <div className="aspect-[16/9] sm:aspect-[2/1] w-full overflow-hidden border-b border-[#D4E8EC]">
                <EditorialPhoto
                  src="/src/assets/images/online_video_lesson_1797366970428.jpg"
                  alt="East African Swahili teacher leading a live online video lesson from a bright studio desk"
                  fallbackTitle="Live Online Swahili Video Class"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#4D6973]">
                    <Video className="w-4 h-4 text-[#0369A1]" aria-hidden="true" />
                    <span>Live Video Interaction</span>
                    <span aria-hidden="true">·</span>
                    <span>{ONLINE_PLATFORMS.join(' / ')}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#0F242B]">
                    Real-Time Face-to-Face Online Lessons
                  </h3>
                  <p className="mt-2 text-sm text-[#3A545D] leading-relaxed">
                    Our online classes provide real-time face-to-face interaction between the
                    teacher and the student. Students can:
                  </p>
                  <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#0F242B]">
                    {LIVE_VIDEO_BENEFITS.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>

            {/* Zanzibar Face-to-Face + Voice Note System */}
            <div className="lg:col-span-5 flex flex-col gap-8">
              <article className="border border-[#D4E8EC] rounded-xl overflow-hidden bg-[#F4FAFB]">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#D4E8EC]">
                  <EditorialPhoto
                    src="/src/assets/images/zanzibar_courtyard_class_1797366970389.jpg"
                    alt="Shaded coral-stone courtyard in Zanzibar prepared for an in-person Swahili conversation lesson"
                    fallbackTitle="In-Person Zanzibar Courtyard Classes"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-[#4D6973]">
                    <MapPin className="w-4 h-4 text-[#0369A1]" aria-hidden="true" />
                    <span>Zanzibar · In-Person or Hybrid</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#0F242B]">
                    Face-to-Face Classes in Zanzibar
                  </h3>
                  <p className="mt-2 text-sm text-[#3A545D] leading-relaxed">
                    Prefer learning in person? Attend face-to-face lessons in Zanzibar or combine
                    both online and in-person classes around your travel and work schedule.
                  </p>
                </div>
              </article>

              <article className="border border-[#0369A1] rounded-xl p-6 bg-[#0369A1] text-white flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#CCFBF1]">
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>Voice Note Learning System · WhatsApp</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold">
                    Daily Speaking Feedback via WhatsApp
                  </h3>
                  <p className="mt-2 text-sm text-white/90 leading-relaxed">
                    We also offer voice-note practice through WhatsApp. Students can send voice
                    recordings to practise speaking Swahili. The teacher will listen and provide
                    feedback to help improve pronunciation, vocabulary, and sentence construction.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Course Packages and Prices */}
      <section
        id="packages"
        className="scroll-mt-20 border-t border-[#D4E8EC] bg-[#F4FAFB] py-14 lg:py-20"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
                Course Packages and Prices
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight text-[#0F242B]">
                Transparent packages in USD and Tanzanian Shillings
              </h2>
            </div>
            <p className="text-sm text-[#3A545D] max-w-md">
              Select a package below to pre-fill your registration form, or start with a free
              15-minute introductory call.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COURSE_PACKAGES.map((pkg) => {
              const isSelected = selectedPackage === pkg.choiceValue;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-xl p-6 flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-white border-2 border-[#0369A1]'
                      : pkg.featured
                      ? 'bg-white border border-[#0891B2]'
                      : 'bg-white border border-[#D4E8EC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4D6973]">
                      <span>{pkg.durationLabel}</span>
                      {pkg.featured && (
                        <span className="font-semibold text-[#0D9488]">Most Popular</span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-[#0F242B]">
                      {pkg.name}
                    </h3>
                    <div className="mt-4 pb-4 border-b border-[#E6F2F4]">
                      <p className="font-mono text-2xl font-semibold text-[#0F242B] tabular-nums">
                        {pkg.usdPrice}
                      </p>
                      <p className="mt-0.5 font-mono text-sm text-[#4D6973] tabular-nums">
                        {pkg.tzsPrice}
                      </p>
                    </div>
                    <p className="mt-4 text-sm text-[#3A545D] leading-relaxed">{pkg.summary}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg.choiceValue)}
                    className={`mt-6 w-full px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] focus-visible:outline-2 focus-visible:outline-[#0369A1] ${
                      isSelected
                        ? 'bg-[#0369A1] text-white'
                        : 'bg-[#F4FAFB] text-[#0F242B] border border-[#D4E8EC] hover:bg-[#0369A1] hover:text-white hover:border-[#0369A1]'
                    }`}
                  >
                    {isSelected ? 'Selected in Form' : `Choose ${pkg.name}`}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Official NMB Bank Payment Details */}
          <div
            data-testid="official-bank-card"
            className="mt-8 rounded-xl border border-[#B8DCE6] bg-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#ECFEFF] border border-[#A5F3FC] text-[#0369A1] flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0D9488]">
                  Official Bank Transfer · {OFFICIAL_NMB_BANK_ACCOUNT.bankName}
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#0F242B]">
                  {OFFICIAL_NMB_BANK_ACCOUNT.accountName}
                </p>
                <p className="text-xs text-[#4D6973]">
                  Never share your banking PIN or password. Send your payment receipt via Ask Asaa
                  chat or WhatsApp after transfer.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 md:pl-4 md:border-l md:border-[#E6F2F4]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#4D6973]">
                  Account Number
                </p>
                <p className="font-mono text-lg font-semibold text-[#0F242B] tracking-wide tabular-nums select-all">
                  {OFFICIAL_NMB_BANK_ACCOUNT.accountNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyAccount()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#B8DCE6] bg-[#F4FAFB] hover:bg-[#ECFEFF] text-xs font-semibold text-[#0369A1] cursor-pointer min-h-[38px]"
              >
                {copiedAccount ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
