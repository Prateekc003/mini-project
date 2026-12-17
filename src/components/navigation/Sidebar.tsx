import React, { useEffect, useRef, useState } from 'react';
import { UserProfile } from '../../types';
import {
  LayoutDashboard,
  Radio,
  Flame,
  Building2,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  UserCog,
  X,
  Bell,
} from 'lucide-react';

export type DashboardView =
  | 'map'
  | 'live_hotspots'
  | 'incidents'
  | 'alerts'
  | 'facilities'
  | 'analytics'
  | 'reports'
  | 'settings';

interface SidebarProps {
  currentView: DashboardView;
  onSelectView: (view: DashboardView) => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
  onLogout: () => void;
  incidentCount: number;
  alertCount?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  currentUser,
  onOpenAuth,
  onLogout,
  incidentCount,
  alertCount = 0,
  isCollapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [accountExpanded, setAccountExpanded] = useState<boolean>(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setAccountExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: {
    id: DashboardView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'map', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live_hotspots', label: 'Live Hotspots', icon: Radio },
    { id: 'incidents', label: 'Incidents', icon: Flame, badge: incidentCount },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alertCount },
    { id: 'facilities', label: 'Industrial Facilities', icon: Building2 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'reports', label: 'Reports', icon: FileText },
  ];

  const handleNavClick = (view: DashboardView) => {
    onSelectView(view);
    setAccountExpanded(false);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (isMobileDrawer: boolean) => {
    const showFull = isMobileDrawer || !isCollapsed;

    return (
      <aside
        className={`relative bg-[#111216] text-[#9CA3AF] flex flex-col justify-between h-full shrink-0 border-r border-[#292C32] transition-all duration-200 overflow-hidden ${
          showFull ? 'w-64' : 'w-[74px]'
        }`}
      >
        {/* Subtle bottom-left warm crimson ambient glow matching reference */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 12% 78%, rgba(165, 40, 50, 0.16) 0%, rgba(165, 40, 50, 0.04) 38%, transparent 70%)',
          }}
          aria-hidden="true"
        />

        {/* Top Brand & Primary Navigation */}
        <div className="relative z-10">
          <div className="px-4 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#EF4444] to-[#A52832] flex items-center justify-center text-[#F5F5F5] shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              {showFull && (
                <div className="min-w-0">
                  <div className="font-semibold text-base text-[#F5F5F5] tracking-tight leading-tight truncate">
                    FireGuard
                  </div>
                  <div className="text-[11px] text-[#9CA3AF] leading-tight truncate mt-0.5">
                    Industrial Fire Intelligence
                  </div>
                </div>
              )}
            </div>

            {isMobileDrawer ? (
              <button
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#191B20] transition"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              onToggleCollapse && (
                <button
                  onClick={onToggleCollapse}
                  className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#191B20] transition"
                  title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                  aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                >
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4" />
                  ) : (
                    <ChevronLeft className="w-4 h-4" />
                  )}
                </button>
              )
            )}
          </div>

          <nav className="px-3 py-2 space-y-1.5" aria-label="Primary Navigation">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={!showFull ? item.label : undefined}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-gradient-to-r from-[#A52832] to-[#7A1D25] text-[#F5F5F5] border border-[#C23B46]/40'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#191B20] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#F5F5F5]' : 'text-[#9CA3AF]'
                      }`}
                    />
                    {showFull && <span className="truncate">{item.label}</span>}
                  </div>

                  {showFull && item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums shrink-0 ${
                        isActive
                          ? 'bg-black/30 text-[#F5F5F5]'
                          : 'bg-[#A52832] text-[#F5F5F5]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Fixed Bottom Profile + Settings + Logout Card */}
        <div ref={profileRef} className="relative z-10 p-3">
          {accountExpanded && (
            <div
              className={`absolute bottom-full mb-2 bg-[#191B20] border border-[#292C32] rounded-xl p-3 z-50 shadow-xl space-y-2.5 ${
                !showFull ? 'left-3 w-64' : 'left-3 right-3'
              }`}
            >
              <div className="space-y-0.5 border-b border-[#292C32] pb-2">
                <p className="text-xs font-medium text-[#F5F5F5] truncate">{currentUser.email}</p>
                <p className="text-[11px] text-[#9CA3AF] truncate">{currentUser.agency}</p>
                <p className="text-[11px] text-[#9CA3AF] truncate">
                  Jurisdiction: {currentUser.assignedDistrict}
                </p>
              </div>
              <button
                onClick={() => {
                  setAccountExpanded(false);
                  onOpenAuth();
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#F5F5F5] bg-[#101114] hover:bg-[#23262E] border border-[#292C32] transition"
              >
                <UserCog className="w-3.5 h-3.5 text-[#A52832]" />
                <span>Switch Operator Role</span>
              </button>
            </div>
          )}

          <div className="bg-[#16181D] border border-[#292C32] rounded-xl p-2 space-y-1">
            {/* Logged-in User Row */}
            <button
              onClick={() => setAccountExpanded(prev => !prev)}
              className="w-full flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-[#1F2229] transition text-left"
              aria-expanded={accountExpanded}
              title="Account Details & Role Switcher"
            >
              <div className="relative shrink-0">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#292C32]"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] border-2 border-[#16181D] absolute -top-0.5 -right-0.5" />
              </div>

              {showFull && (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#F5F5F5] truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[10px] text-[#9CA3AF] uppercase tracking-wide truncate">
                      {currentUser.role.replace('_', ' ')}
                    </div>
                  </div>
                  <ChevronUp
                    className={`w-4 h-4 text-[#9CA3AF] shrink-0 transition-transform ${
                      accountExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </>
              )}
            </button>

            <div className="border-t border-[#292C32] my-1" />

            {/* Settings Row */}
            <button
              onClick={() => handleNavClick('settings')}
              title={!showFull ? 'Settings' : undefined}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition ${
                currentView === 'settings'
                  ? 'bg-[#A52832] text-[#F5F5F5]'
                  : 'text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#1F2229]'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              {showFull && <span>Settings</span>}
            </button>

            {/* Logout Row */}
            <button
              onClick={() => {
                setAccountExpanded(false);
                onLogout();
              }}
              title={!showFull ? 'Logout' : undefined}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#1F2229] transition"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {showFull && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    );
  };

  return (
    <>
      <div className="hidden md:flex h-full z-30">{sidebarContent(false)}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
};
