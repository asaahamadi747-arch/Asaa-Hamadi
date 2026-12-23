import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type ActiveView = 'portal' | 'dashboard' | 'ai' | 'community' | 'calls' | 'admin' | 'forms';

interface HeaderProps {
  activeView: ActiveView;
  isAdmin: boolean;
  overallProgressPct?: number;
  onNavigateSection: (sectionId: string) => void;
  onSwitchView: (view: ActiveView) => void;
  onStartRegistration: () => void;
}

export function Header({
  activeView,
  isAdmin,
  overallProgressPct,
  onNavigateSection,
  onSwitchView,
  onStartRegistration,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4FAFB]/95 backdrop-blur-sm border-b border-[#D4E8EC]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick(() => onNavigateSection('top'));
          }}
          className="font-display text-lg font-semibold tracking-tight text-[#0F242B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0369A1] focus-visible:outline-offset-4 rounded-sm"
        >
          Learn Swahili With Asaa
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3.5 text-[13px] font-medium text-[#3A545D]"
        >
          <button
            type="button"
            onClick={() => onSwitchView('dashboard')}
            aria-current={activeView === 'dashboard' ? 'page' : undefined}
            className={`hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
              activeView === 'dashboard' ? 'text-[#0369A1] font-semibold underline' : ''
            }`}
          >
            Dashboard{typeof overallProgressPct === 'number' && overallProgressPct > 0 ? ` (${overallProgressPct}%)` : ''}
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('ai')}
            aria-current={activeView === 'ai' ? 'page' : undefined}
            className={`hover:text-[#0D9488] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 font-semibold ${
              activeView === 'ai' ? 'text-[#0D9488] underline' : 'text-[#0369A1]'
            }`}
          >
            AI Tutor
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('zanzibar-attractions')}
            className="hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Attractions
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('digital-library')}
            className="hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Library
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('video-centre')}
            className="hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Videos
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('community')}
            aria-current={activeView === 'community' ? 'page' : undefined}
            className={`hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
              activeView === 'community' ? 'text-[#0369A1] font-semibold underline' : ''
            }`}
          >
            Chat &amp; Profile
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('calls')}
            aria-current={activeView === 'calls' ? 'page' : undefined}
            className={`hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
              activeView === 'calls' ? 'text-[#0369A1] font-semibold underline' : ''
            }`}
          >
            Calls
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('forms')}
            aria-current={activeView === 'forms' ? 'page' : undefined}
            className={`hover:text-[#0369A1] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
              activeView === 'forms' ? 'text-[#0369A1] font-semibold underline' : ''
            }`}
          >
            Forms
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onSwitchView('admin')}
              aria-current={activeView === 'admin' ? 'page' : undefined}
              className={`hover:text-[#0D9488] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 font-semibold ${
                activeView === 'admin' ? 'text-[#0D9488] underline' : 'text-[#0369A1]'
              }`}
            >
              Admin
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick(onStartRegistration)}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            Register Now
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#B8DCE6] bg-white text-[#0F242B] hover:bg-[#ECFEFF] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#D4E8EC] bg-white px-4 py-4 flex flex-col gap-1.5"
        >
          <button
            type="button"
            onClick={() => handleLinkClick(() => onSwitchView('dashboard'))}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#0369A1] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            My Dashboard &amp; Progress
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onSwitchView('ai'))}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#0D9488] hover:bg-[#F0FDFA] rounded-lg cursor-pointer"
          >
            AI Tutor (Kiswahili &amp; English)
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('zanzibar-attractions'))}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0F242B] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Zanzibar Attractions
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('language-academy'))}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0F242B] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Swahili &amp; English Academy
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('digital-library'))}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0F242B] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Digital Library
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onNavigateSection('video-centre'))}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0F242B] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Educational Video Centre
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onSwitchView('community'))}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#0369A1] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Community, Profiles &amp; Chat
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onSwitchView('calls'))}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#0369A1] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Voice &amp; Video Calls
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(() => onSwitchView('forms'))}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0F242B] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
          >
            Google Forms
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleLinkClick(() => onSwitchView('admin'))}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#0D9488] hover:bg-[#F4FAFB] rounded-lg cursor-pointer"
            >
              Owner Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => handleLinkClick(onStartRegistration)}
            className="mt-1 w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg cursor-pointer"
          >
            Register Now
          </button>
        </nav>
      )}
    </header>
  );
}
