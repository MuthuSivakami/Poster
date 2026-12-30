import React from 'react';
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Home,
  Inbox,
  LayoutGrid,
  Moon,
  PenSquare,
  Radar,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { NavView, TeamMember } from '../types/hootsuite';
import { HootsuiteOwlMark, SafeImage } from './NetworkIcon';

interface SidebarNavProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  onOpenComposer: () => void;
  unreadInboxCount: number;
  pendingApprovalCount: number;
  expanded: boolean;
  onToggleExpand: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  currentUser: TeamMember;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'planner', label: 'Planner', icon: CalendarDays },
  { id: 'streams', label: 'Streams', icon: LayoutGrid },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'listening', label: 'Listening', icon: Radar },
  { id: 'library', label: 'Library', icon: FolderKanban },
  { id: 'team', label: 'Team', icon: Users },
];

export function SidebarNav({
  activeView,
  onSelectView,
  onOpenComposer,
  unreadInboxCount,
  pendingApprovalCount,
  expanded,
  onToggleExpand,
  mobileOpen,
  onCloseMobile,
  theme,
  onToggleTheme,
  currentUser,
}: SidebarNavProps) {
  const handleSelect = (id: NavView) => {
    onSelectView(id);
    onCloseMobile();
  };

  const renderNavBody = (showLabels: boolean) => (
    <div className="flex flex-col h-full bg-[#0B1F3A] text-white select-none">
      {/* Brand */}
      <div
        className={`flex items-center h-16 px-4 shrink-0 border-b border-white/10 ${
          showLabels ? 'justify-between' : 'justify-center'
        }`}
      >
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4C46] rounded-lg"
          aria-label="Go to Hootsuite Home"
        >
          <HootsuiteOwlMark className="w-8 h-8 shrink-0" />
          {showLabels && (
            <span className="font-display text-[17px] font-bold tracking-tight text-white whitespace-nowrap">
              Hootsuite
            </span>
          )}
        </button>

        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Create Action */}
      <div className="px-3 pt-4 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenComposer();
            onCloseMobile();
          }}
          className={`w-full flex items-center justify-center gap-2 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            showLabels ? 'py-2.5 px-4 text-sm' : 'h-10 w-10 mx-auto'
          }`}
          title="Create new post (N)"
        >
          <PenSquare className="w-4 h-4 shrink-0" />
          {showLabels && <span className="whitespace-nowrap">Create</span>}
        </button>
      </div>

      {/* Primary Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-1" aria-label="Workspace navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          const badge =
            id === 'inbox'
              ? unreadInboxCount
              : id === 'team'
              ? pendingApprovalCount
              : 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              title={!showLabels ? label : undefined}
              className={`relative w-full flex items-center gap-3 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4C46] ${
                showLabels ? 'px-3 py-2.5 justify-start' : 'h-10 justify-center px-0'
              } ${
                isActive
                  ? 'bg-white/14 text-white font-semibold'
                  : 'text-white/72 hover:text-white hover:bg-white/8 font-medium'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {showLabels && (
                <span className="text-[13.5px] whitespace-nowrap truncate flex-1 text-left">
                  {label}
                </span>
              )}
              {badge > 0 && showLabels && (
                <span className="font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-[#FF4C46] text-white leading-none">
                  {badge}
                </span>
              )}
              {badge > 0 && !showLabels && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#FF4C46] text-[10px] font-mono-num font-bold text-white leading-none">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="border-t border-white/10 p-2.5 space-y-1 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={`w-full flex items-center gap-3 rounded-lg text-white/72 hover:text-white hover:bg-white/8 transition-colors cursor-pointer ${
            showLabels ? 'px-3 py-2 justify-start' : 'h-10 justify-center'
          }`}
        >
          {theme === 'dark' ? (
            <Sun className="w-[18px] h-[18px] shrink-0" />
          ) : (
            <Moon className="w-[18px] h-[18px] shrink-0" />
          )}
          {showLabels && (
            <span className="text-[13px] whitespace-nowrap">
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSelect('settings')}
          title={!showLabels ? 'Settings' : undefined}
          className={`w-full flex items-center gap-3 rounded-lg transition-colors cursor-pointer ${
            showLabels ? 'px-3 py-2 justify-start' : 'h-10 justify-center'
          } ${
            activeView === 'settings'
              ? 'bg-white/14 text-white font-semibold'
              : 'text-white/72 hover:text-white hover:bg-white/8 font-medium'
          }`}
        >
          <Settings className="w-[18px] h-[18px] shrink-0" />
          {showLabels && <span className="text-[13px] whitespace-nowrap">Settings</span>}
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          className={`hidden lg:flex w-full items-center gap-3 rounded-lg text-white/60 hover:text-white hover:bg-white/8 transition-colors cursor-pointer ${
            showLabels ? 'px-3 py-2 justify-start' : 'h-9 justify-center'
          }`}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {expanded ? (
            <>
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="text-[12px] whitespace-nowrap">Collapse</span>
            </>
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" />
          )}
        </button>

        {/* Current User */}
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className={`w-full flex items-center gap-2.5 pt-2 mt-1 border-t border-white/10 text-left cursor-pointer hover:opacity-90 transition-opacity ${
            showLabels ? 'px-2 pb-1' : 'justify-center pb-1'
          }`}
        >
          <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-[#1E3A5F] flex items-center justify-center text-xs font-semibold text-white">
            {currentUser.avatarUrl ? (
              <SafeImage src={currentUser.avatarUrl} alt={currentUser.name} />
            ) : (
              currentUser.initials
            )}
          </div>
          {showLabels && (
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-white truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-white/60 truncate">{currentUser.role}</p>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block h-full shrink-0 transition-[width] duration-200 ease-out ${
          expanded ? 'w-[228px]' : 'w-[68px]'
        }`}
      >
        {renderNavBody(expanded)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1F3A]/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[248px] max-w-[82vw] h-full shadow-2xl">
            {renderNavBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
