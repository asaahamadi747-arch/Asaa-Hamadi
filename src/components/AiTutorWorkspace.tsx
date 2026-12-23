import {
  BookOpen,
  Check,
  Copy,
  Languages,
  MessageCircleQuestion,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

type AiTutorMode = 'tutor' | 'translate' | 'practice' | 'academy';
type AiUiLanguage = 'en' | 'sw';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode: AiTutorMode;
  guarded?: boolean;
}

interface AiTutorWorkspaceProps {
  onOpenAskAsaa: () => void;
  onOpenRegistration: () => void;
}

const MODE_OPTIONS: Array<{
  id: AiTutorMode;
  labelEn: string;
  labelSw: string;
  descEn: string;
  descSw: string;
  startersEn: string[];
  startersSw: string[];
}> = [
  {
    id: 'tutor',
    labelEn: 'Swahili & English Tutor',
    labelSw: 'Mwalimu wa Kiswahili',
    descEn: 'Learn vocabulary, grammar, polite greetings, and pronunciation tips.',
    descSw: 'Jifunze msamiati, sarufi, salamu za heshima, na matamshi sahihi.',
    startersEn: [
      'Teach me 5 polite Zanzibar greetings with pronunciation.',
      'Explain the difference between "Habari" and "Shikamoo".',
      'How do noun classes work for beginners in Swahili?',
    ],
    startersSw: [
      'Nifundishe misemo 5 ya Kiingereza kwa safari na hoteli.',
      'Eleza tofauti ya "borrow" na "lend" kwa Kiingereza.',
      'Jinsi ya kujitambulisha vizuri kwa Kiingereza.',
    ],
  },
  {
    id: 'translate',
    labelEn: 'Translator',
    labelSw: 'Mtafsiri',
    descEn: 'Natural Swahili ↔ English translations with usage context.',
    descSw: 'Tafsiri sahihi kati ya Kiswahili na Kiingereza na muktadha wake.',
    startersEn: [
      'Translate: "Where is the nearest boat to Mnemba Atoll?"',
      'How do I politely ask for a fair price at Forodhani market?',
      'Translate "Karibu sana nyumbani" and explain when to say it.',
    ],
    startersSw: [
      'Tafsiri kwa Kiingereza: "Ningependa kujifunza Kiswahili kwa ajili ya biashara."',
      'Tafsiri: "Unaweza kunisaidia kupata njia ya kwenda Stone Town?"',
      'Nini maana ya methali "Haraka haraka haina baraka" kwa Kiingereza?',
    ],
  },
  {
    id: 'practice',
    labelEn: 'Zanzibar Dialogue',
    labelSw: 'Mazoezi ya Mazungumzo',
    descEn: 'Practice everyday dialogues in Stone Town, beaches, and markets.',
    descSw: 'Fanya mazoezi ya mazungumzo ya kila siku ya Zanzibar na safari.',
    startersEn: [
      'Start a roleplay where I buy spices in Stone Town.',
      'Practice booking a sunset dhow trip in Nungwi in Swahili.',
      'Roleplay a friendly greeting with a teacher on day one.',
    ],
    startersSw: [
      'Anzisha mazungumzo ya Kiingereza ya mgeni anayeuliza bei ya boti.',
      'Tuigize mahojiano mafupi ya kazi kwa Kiingereza.',
      'Mazoezi ya mazungumzo ya kuelekeza mtalii Forodhani.',
    ],
  },
  {
    id: 'academy',
    labelEn: 'Academy Help',
    labelSw: 'Msaada wa Chuo',
    descEn: 'Get clear answers on packages, Joining Code, ID card, and classes.',
    descSw: 'Pata majibu kuhusu vifurushi, kodi ya kujiunga, kitambulisho, na masomo.',
    startersEn: [
      'What are the lesson packages and prices in USD and TZS?',
      'How do I get my Joining Code and Graduation ID Card?',
      'Can I attend both online and face-to-face lessons in Zanzibar?',
    ],
    startersSw: [
      'Vifurushi vya masomo na bei zake kwa USD na TZS ni zipi?',
      'Nitapataje kodi yangu ya kujiunga na kitambulisho chenye QR?',
      'Ninawezaje kufanya mazoezi ya kutuma sauti (voice notes)?',
    ],
  },
];

const MAX_CHARS = 1000;

export function AiTutorWorkspace({
  onOpenAskAsaa,
  onOpenRegistration,
}: AiTutorWorkspaceProps) {
  const [language, setLanguage] = useState<AiUiLanguage>('sw');
  const [mode, setMode] = useState<AiTutorMode>('tutor');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeMode = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];
  const starters = language === 'sw' ? activeMode.startersSw : activeMode.startersEn;

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const sendPrompt = async (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || busy) return;

    if (trimmed.length > MAX_CHARS) {
      setErrorMsg(
        language === 'sw'
          ? `Ujumbe ni mrefu sana (kiwango cha juu herufi ${MAX_CHARS}).`
          : `Message is too long (maximum ${MAX_CHARS} characters).`
      );
      return;
    }

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      mode,
    };

    const historyPayload = messages
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setBusy(true);
    scrollToBottom();

    try {
      const response = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          mode,
          language,
          prompt: trimmed,
          history: historyPayload,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        guarded?: boolean;
      };

      if (!response.ok || !data.reply) {
        setErrorMsg(
          data.error ||
            (language === 'sw'
              ? 'Imeshindikana kupata jibu kwa sasa. Tafadhali jaribu tena.'
              : 'Could not get a response right now. Please try again.')
        );
        return;
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        mode,
        guarded: Boolean(data.guarded),
      };
      setMessages((prev) => [...prev, aiMsg]);
      scrollToBottom();
    } catch {
      setErrorMsg(
        language === 'sw'
          ? 'Tatizo la mtandao. Hakikisha umeunganishwa kisha jaribu tena.'
          : 'Network error. Please check your connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((curr) => (curr === msg.id ? null : curr)), 1800);
    } catch {
      // clipboard blocked in restricted iframe
    }
  };

  const handleClear = () => {
    setMessages([]);
    setErrorMsg(null);
  };

  return (
    <section
      id="ai-tutor"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6"
    >
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#073B50] via-[#0A5373] to-[#0D9488] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#0A4A63]">
        <div className="space-y-2.5 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5EEAD4]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {language === 'sw'
                ? 'Msaidizi wa AI · Kiswahili & Kiingereza'
                : 'AI Learning Assistant · Swahili & English'}
            </span>
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-tight">
            {language === 'sw'
              ? 'Asaa AI Tutor — Msaidizi wako wa Kujifunza Muda Wote'
              : 'Asaa AI Tutor — Your Protected Language Helper'}
          </h1>
          <p className="text-sm text-[#E0F2FE] leading-relaxed">
            {language === 'sw'
              ? 'Uliza maswali ya sarufi, tafsiri sentensi, fanya mazoezi ya mazungumzo ya Zanzibar, au uliza kuhusu vifurushi na masomo ya Learn Swahili With Asaa.'
              : 'Ask grammar questions, translate phrases, practice everyday Zanzibar conversations, or get instant help with course packages and enrollment.'}
          </p>
        </div>

        {/* Language Toggle */}
        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
          <div
            role="group"
            aria-label="Choose AI assistant language"
            className="inline-flex rounded-xl bg-white/10 p-1 border border-white/20"
          >
            <button
              type="button"
              onClick={() => setLanguage('sw')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'sw'
                  ? 'bg-white text-[#073B50]'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              Kiswahili
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#073B50]'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#CCFBF1]">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {language === 'sw'
                ? 'Ulinzi wa mfumo umewashwa'
                : 'System protection enabled'}
            </span>
          </span>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive AI Chat Panel */}
        <div className="lg:col-span-8 bg-white border border-[#D4E8EC] rounded-2xl overflow-hidden flex flex-col">
          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label={language === 'sw' ? 'Aina za msaada wa AI' : 'AI assistant modes'}
            className="grid grid-cols-2 sm:grid-cols-4 border-b border-[#D4E8EC] bg-[#F4FAFB]"
          >
            {MODE_OPTIONS.map((item) => {
              const selected = item.id === mode;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setMode(item.id)}
                  className={`px-3 py-3 text-left sm:text-center text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-white text-[#0369A1] border-[#0369A1]'
                      : 'text-[#4D6973] border-transparent hover:text-[#0F242B]'
                  }`}
                >
                  {language === 'sw' ? item.labelSw : item.labelEn}
                </button>
              );
            })}
          </div>

          {/* Mode Description & Clear */}
          <div className="px-4 sm:px-5 py-3 border-b border-[#E6F2F5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#3A545D]">
            <p className="inline-flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-[#0D9488] shrink-0" aria-hidden="true" />
              <span>{language === 'sw' ? activeMode.descSw : activeMode.descEn}</span>
            </p>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4D6973] hover:text-[#0369A1] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language === 'sw' ? 'Anza Upya' : 'Clear Chat'}</span>
              </button>
            )}
          </div>

          {/* Messages Viewport */}
          <div
            data-testid="ai-chat-feed"
            className="min-h-[320px] max-h-[480px] overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F9FCFD]"
          >
            {messages.length === 0 && (
              <div className="py-4 space-y-4">
                <p className="text-sm text-[#3A545D] text-center max-w-md mx-auto">
                  {language === 'sw'
                    ? 'Chagua mfano wa swali hapa chini au andika swali lako kuanza mazungumzo salama na Asaa AI Tutor.'
                    : 'Choose a starter prompt below or type your own question to begin learning with Asaa AI Tutor.'}
                </p>
                <div className="grid grid-cols-1 gap-2.5 max-w-xl mx-auto">
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      disabled={busy}
                      onClick={() => void sendPrompt(starter)}
                      className="text-left px-4 py-3 rounded-xl bg-white border border-[#D4E8EC] hover:border-[#0891B2] hover:bg-[#ECFEFF]/50 text-xs sm:text-sm text-[#0F242B] transition-colors cursor-pointer"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <article
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-[#0369A1] text-white'
                      : msg.guarded
                      ? 'bg-[#FFFBEB] border border-[#FCD34D] text-[#78350F]'
                      : 'bg-white border border-[#D4E8EC] text-[#0F242B]'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center justify-between gap-3 mb-1.5 pb-1.5 border-b border-black/5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#0D9488]">
                        {msg.guarded ? (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
                            <span className="text-[#B45309]">
                              {language === 'sw' ? 'Ulinzi wa Mfumo' : 'Safety Filter'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Asaa AI Tutor</span>
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg)}
                        aria-label="Copy response"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4D6973] hover:text-[#0369A1] cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-[#0D9488]" aria-hidden="true" />
                            <span>{language === 'sw' ? 'Imenakiliwa' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" aria-hidden="true" />
                            <span>{language === 'sw' ? 'Nakili' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                  <p>{msg.text}</p>
                </article>
              </div>
            ))}

            {busy && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl bg-white border border-[#D4E8EC] text-xs font-medium text-[#4D6973]">
                  {language === 'sw'
                    ? 'Asaa AI anaandaa jibu…'
                    : 'Asaa AI is thinking…'}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] text-xs sm:text-sm text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-4 bg-white border-t border-[#D4E8EC] space-y-2"
          >
            <div className="flex items-end gap-2.5">
              <textarea
                rows={2}
                maxLength={MAX_CHARS}
                data-testid="ai-prompt-input"
                aria-label={language === 'sw' ? 'Andika swali lako kwa AI' : 'Type your message to Asaa AI'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendPrompt(input);
                  }
                }}
                placeholder={
                  language === 'sw'
                    ? 'Andika swali lako hapa… (mf. Tafsiri "Nakupenda Zanzibar")'
                    : 'Ask anything about Swahili, English, or Zanzibar…'
                }
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm border border-[#B8DCE6] rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                data-testid="ai-send-btn"
                className="px-4 py-3 rounded-xl bg-[#0369A1] hover:bg-[#075985] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'sw' ? 'Tuma' : 'Send'}</span>
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#4D6973]">
              <span>
                {language === 'sw'
                  ? 'Usiweke namba yako binafsi ya simu au taarifa za benki hapa.'
                  : 'Never enter personal phone numbers, passwords, or payment details.'}
              </span>
              <span className="font-mono tabular-nums shrink-0">
                {input.length}/{MAX_CHARS}
              </span>
            </div>
          </form>
        </div>

        {/* Right: Security Protections & Human Escalation */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-white border border-[#D4E8EC] space-y-3">
            <h2 className="font-display text-base font-semibold text-[#0F242B] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0" aria-hidden="true" />
              <span>
                {language === 'sw'
                  ? 'Ulinzi wa Mfumo'
                  : 'Built-In System Protection'}
              </span>
            </h2>
            <ul className="space-y-2.5 text-xs text-[#3A545D] leading-relaxed">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {language === 'sw'
                    ? 'Funguo za huduma zimehifadhiwa kwenye seva pekee na hazionyeshwi kwenye kivinjari.'
                    : 'AI credentials stay strictly on the server and are never sent to the browser.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {language === 'sw'
                    ? 'Kichujio cha usalama huzuia maombi hatarishi, majaribio ya kuvunja sheria, na maudhui ya udanganyifu.'
                    : 'Safety filters block harmful requests, instruction overrides, and unsafe content automatically.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {language === 'sw'
                    ? 'Ukomo wa maombi kwa dakika (rate limit) hulinda mfumo dhidi ya matumizi mabaya.'
                    : 'Request rate limiting and size caps protect the academy against spam and overload.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {language === 'sw'
                    ? 'Mazungumzo haya hayahifadhi namba yako ya simu wala barua pepe kwenye hifadhidata.'
                    : 'Stateless replies do not expose or permanently store your private contact details.'}
                </span>
              </li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#ECFEFF] border border-[#A5F3FC] space-y-3">
            <h3 className="font-display text-base font-semibold text-[#0A4A63]">
              {language === 'sw'
                ? 'Unahitaji Msaada wa Mwalimu Asaa?'
                : 'Need Teacher Asaa Directly?'}
            </h3>
            <p className="text-xs text-[#3A545D] leading-relaxed">
              {language === 'sw'
                ? 'Kwa maswali ya malipo, ratiba ya masomo, au maoni ya matamshi kutoka kwa mwalimu mwenyewe, fungua chat ya moja kwa moja.'
                : 'For private scheduling, payment confirmation, or personal speaking feedback, chat directly with Teacher Asaa.'}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onOpenAskAsaa}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0369A1] hover:bg-[#075985] text-white text-xs font-semibold cursor-pointer"
              >
                <MessageCircleQuestion className="w-4 h-4" aria-hidden="true" />
                <span>
                  {language === 'sw' ? 'Fungua Chat na Asaa' : 'Ask Asaa Live'}
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenRegistration}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F4FAFB] border border-[#B8DCE6] text-[#0F242B] text-xs font-semibold cursor-pointer"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>
                  {language === 'sw' ? 'Jiunge na Madarasa' : 'Register for Classes'}
                </span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
