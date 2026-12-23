import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarClock,
  CreditCard,
  FolderOpen,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  PhoneCall,
  Settings,
  TrendingUp,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type AdminNavId =
  | 'overview'
  | 'students'
  | 'teachers'
  | 'courses'
  | 'online_classes'
  | 'physical_classes'
  | 'materials'
  | 'books'
  | 'videos'
  | 'chat'
  | 'calls'
  | 'payments'
  | 'progress'
  | 'certificates'
  | 'notifications'
  | 'reports'
  | 'website'
  | 'settings'
  | 'logout';

export interface AdminNavItem {
  id: AdminNavId;
  label: string;
  shortLabel: string;
  group: 'Core' | 'Academics' | 'Resources' | 'Communication' | 'Finance & Insights' | 'System';
  icon: LucideIcon;
  danger?: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { id: 'overview', label: 'Dashboard Overview', shortLabel: 'Overview', group: 'Core', icon: LayoutDashboard },
  { id: 'students', label: 'Students Management', shortLabel: 'Students', group: 'Core', icon: Users },
  { id: 'teachers', label: 'Teachers Management', shortLabel: 'Teachers', group: 'Core', icon: UserCheck },

  { id: 'courses', label: 'Course Management', shortLabel: 'Courses', group: 'Academics', icon: GraduationCap },
  { id: 'online_classes', label: 'Online Classes', shortLabel: 'Online Classes', group: 'Academics', icon: CalendarClock },
  { id: 'physical_classes', label: 'Physical Classes', shortLabel: 'Physical Classes', group: 'Academics', icon: MapPin },

  { id: 'materials', label: 'Learning Materials', shortLabel: 'Materials', group: 'Resources', icon: FolderOpen },
  { id: 'books', label: 'Books Library', shortLabel: 'Books', group: 'Resources', icon: BookOpen },
  { id: 'videos', label: 'Video Library', shortLabel: 'Videos', group: 'Resources', icon: Video },

  { id: 'chat', label: 'Chat & Communication', shortLabel: 'Chat', group: 'Communication', icon: MessageSquare },
  { id: 'calls', label: 'Voice and Video Calls', shortLabel: 'Calls', group: 'Communication', icon: PhoneCall },

  { id: 'payments', label: 'Payments & Transactions', shortLabel: 'Payments', group: 'Finance & Insights', icon: CreditCard },
  { id: 'progress', label: 'Student Progress', shortLabel: 'Progress', group: 'Finance & Insights', icon: TrendingUp },
  { id: 'certificates', label: 'Certificates', shortLabel: 'Certificates', group: 'Finance & Insights', icon: Award },
  { id: 'notifications', label: 'Notifications', shortLabel: 'Notifications', group: 'Finance & Insights', icon: Bell },
  { id: 'reports', label: 'Reports & Analytics', shortLabel: 'Reports', group: 'Finance & Insights', icon: BarChart3 },

  { id: 'website', label: 'Website Management', shortLabel: 'Website', group: 'System', icon: Globe },
  { id: 'settings', label: 'Admin Settings', shortLabel: 'Settings', group: 'System', icon: Settings },
  { id: 'logout', label: 'Logout', shortLabel: 'Logout', group: 'System', icon: LogOut, danger: true },
];

export type AdminThemeMode = 'dark' | 'light';

export interface AdminThemeTokens {
  isDark: boolean;
  shell: string;
  topbar: string;
  card: string;
  subCard: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  input: string;
  select: string;
  tableHead: string;
  tableRowHover: string;
  chartGrid: string;
  chartTick: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
}

export function getAdminThemeTokens(mode: AdminThemeMode): AdminThemeTokens {
  const isDark = mode === 'dark';
  if (isDark) {
    return {
      isDark: true,
      shell: 'bg-[#07111F] text-[#E6F1F8]',
      topbar: 'bg-[#0B1628]/95 border-[#1B2F4A] text-[#E6F1F8]',
      card: 'bg-[#0E1B2E] border border-[#1E3350]',
      subCard: 'bg-[#12233A] border border-[#223B5C]',
      border: 'border-[#1E3350]',
      textPrimary: 'text-[#F1F7FC]',
      textSecondary: 'text-[#A9C2D8]',
      textMuted: 'text-[#7A97B2]',
      input:
        'bg-[#0A1626] border border-[#243E5E] text-[#F1F7FC] placeholder:text-[#66839E] focus:outline-none focus:border-[#22D3EE]',
      select:
        'bg-[#0A1626] border border-[#243E5E] text-[#F1F7FC] focus:outline-none focus:border-[#22D3EE]',
      tableHead: 'text-[#89A5BF] border-b border-[#1E3350]',
      tableRowHover: 'hover:bg-[#13253D]',
      chartGrid: '#1E3350',
      chartTick: '#8FAAC4',
      tooltipBg: '#0B1628',
      tooltipBorder: '#243E5E',
      tooltipText: '#F1F7FC',
    };
  }
  return {
    isDark: false,
    shell: 'bg-[#F0F7FC] text-[#0F242B]',
    topbar: 'bg-white/95 border-[#D4E6F1] text-[#0F242B]',
    card: 'bg-white border border-[#D4E6F1]',
    subCard: 'bg-[#F4F9FD] border border-[#D8E9F3]',
    border: 'border-[#D4E6F1]',
    textPrimary: 'text-[#0F242B]',
    textSecondary: 'text-[#365363]',
    textMuted: 'text-[#5A7787]',
    input:
      'bg-white border border-[#BBD6E6] text-[#0F242B] placeholder:text-[#6B8797] focus:outline-none focus:border-[#0369A1]',
    select:
      'bg-white border border-[#BBD6E6] text-[#0F242B] focus:outline-none focus:border-[#0369A1]',
    tableHead: 'text-[#4D6C7D] border-b border-[#D4E6F1]',
    tableRowHover: 'hover:bg-[#F2F8FC]',
    chartGrid: '#DCEAF2',
    chartTick: '#4D6C7D',
    tooltipBg: '#FFFFFF',
    tooltipBorder: '#BBD6E6',
    tooltipText: '#0F242B',
  };
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
