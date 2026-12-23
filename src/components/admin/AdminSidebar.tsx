import { ArrowLeft, ShieldCheck, X } from 'lucide-react';
import { ADMIN_NAV_ITEMS, AdminNavId } from './adminTypes';

interface AdminSidebarProps {
  activeNav: AdminNavId;
  onSelectNav: (id: AdminNavId) => void;
  onBackToPortal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openEnquiriesCount: number;
  pendingPaymentsCount: number;
  ownerEmail: string;
}

const GROUPS = [
  'Core',
  'Academics',
  'Resources',
  'Communication',
  'Finance & Insights',
  'System',
] as const;

export function AdminSidebar({
  activeNav,
  onSelectNav,
  onBackToPortal,
  mobileOpen,
  onCloseMobile,
  openEnquiriesCount,
  pendingPaymentsCount,
  ownerEmail,
}: AdminSidebarProps) {
  const renderSidebarBody = () => (
    <div className="flex flex-col h-full bg-[#0B1628] text-[#D7E6F4] border-r border-[#182B46]">
      {/* Brand header */}
      <div className="px-4 py-4 border-b border-[#182B46] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0D9488] flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-white truncate leading-tight">
              Asaa Academy
            </p>
            <p className="text-[11px] text-[#5EEAD4] truncate">Zanzibar Admin Suite</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#9BB4CE] hover:bg-[#152844] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Back to Portal */}
      <div className="px-3 pt-3 pb-1">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onBackToPortal();
          }}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#7DD3FC] bg-[#10223B] hover:bg-[#163052] border border-[#1E3B61] rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Back to Public Portal</span>
        </button>
      </div>

      {/* Grouped 19 Navigation Items */}
      <nav aria-label="Admin Dashboard Navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {GROUPS.map((group) => {
          const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5E7C99]">
                {group}
              </p>
              {items.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                const badge =
                  item.id === 'chat' && openEnquiriesCount > 0
                    ? openEnquiriesCount
                    : item.id === 'payments' && pendingPaymentsCount > 0
                    ? pendingPaymentsCount
                    : item.id === 'notifications' && openEnquiriesCount + pendingPaymentsCount > 0
                    ? openEnquiriesCount + pendingPaymentsCount
                    : 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer text-left ${
                      item.danger
                        ? 'text-[#FDA4AF] hover:bg-[#3B1822] hover:text-white'
                        : active
                        ? 'bg-[#0284C7] text-white shadow-sm'
                        : 'text-[#B5CBE0] hover:bg-[#132642] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          item.danger
                            ? 'text-[#FB7185]'
                            : active
                            ? 'text-white'
                            : 'text-[#64A9D6]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded-md shrink-0 ${
                          active ? 'bg-white/20 text-white' : 'bg-[#0D9488] text-white'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Signed-in Owner Footer */}
      <div className="px-4 py-3 border-t border-[#182B46] bg-[#081120]">
        <p className="text-[11px] font-semibold text-white truncate">Asaa Ali Hamadi</p>
        <p className="text-[10px] text-[#7A97B2] truncate font-mono">{ownerEmail}</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0 z-20">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Dismiss sidebar overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px] cursor-pointer"
          />
          <div className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-2xl">
            {renderSidebarBody()}
          </div>
        </div>
      )}
    </>
  );
}
