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
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  LogOut,
  UserCog,
  X,
} from 'lucide-react';

export type DashboardView =
  | 'map'
  | 'live_hotspots'
  | 'incidents'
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
  isCollapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState<boolean>(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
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
    { id: 'facilities', label: 'Industrial Facilities', icon: Building2 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (view: DashboardView) => {
    onSelectView(view);
    setProfileMenuOpen(false);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (isMobileDrawer: boolean) => (
    <aside
      className={`bg-[#111216] text-[#9CA3AF] flex flex-col justify-between h-full shrink-0 border-r border-[#292C32] transition-all duration-200 ${
        !isMobileDrawer && isCollapsed ? 'w-[72px]' : 'w-60'
      }`}
    >
      {/* Top Brand & Primary Navigation */}
      <div>
        <div className="px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-[#A52832] flex items-center justify-center text-[#F5F5F5] shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            {(isMobileDrawer || !isCollapsed) && (
              <span className="font-semibold text-base text-[#F5F5F5] tracking-tight truncate">
                FireGuard
              </span>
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
                {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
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
                title={!isMobileDrawer && isCollapsed ? item.label : undefined}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#A52832] text-[#F5F5F5]'
                    : 'text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#191B20]'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F5F5F5]' : 'text-[#9CA3AF]'}`} />
                  {(isMobileDrawer || !isCollapsed) && <span className="truncate">{item.label}</span>}
                </div>

                {(isMobileDrawer || !isCollapsed) && item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded font-medium tabular-nums ${
                      isActive ? 'bg-black/25 text-[#F5F5F5]' : 'bg-[#191B20] text-[#9CA3AF] border border-[#292C32]'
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

      {/* Fixed Bottom User Profile Section with Dropdown */}
      <div ref={profileRef} className="p-3 border-t border-[#292C32] relative">
        {profileMenuOpen && (
          <div
            className={`absolute bottom-full mb-2 bg-[#191B20] border border-[#292C32] rounded-xl p-2 z-50 shadow-lg space-y-1 ${
              !isMobileDrawer && isCollapsed ? 'left-2 w-60' : 'left-3 right-3'
            }`}
          >
            <div className="px-2.5 py-2 border-b border-[#292C32] space-y-0.5">
              <p className="text-xs font-medium text-[#F5F5F5] truncate">{currentUser.email}</p>
              <p className="text-[11px] text-[#9CA3AF] truncate">{currentUser.agency}</p>
              <p className="text-[11px] text-[#9CA3AF] truncate">
                Jurisdiction: {currentUser.assignedDistrict}
              </p>
            </div>

            <button
              onClick={() => {
                setProfileMenuOpen(false);
                handleNavClick('settings');
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#F5F5F5] hover:bg-[#23262E] transition text-left"
            >
              <Settings className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>Account Settings</span>
            </button>

            <button
              onClick={() => {
                setProfileMenuOpen(false);
                onOpenAuth();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#F5F5F5] hover:bg-[#23262E] transition text-left"
            >
              <UserCog className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>Switch Role / User</span>
            </button>

            <button
              onClick={() => {
                setProfileMenuOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-[#2A181B] transition text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}

        <button
          onClick={() => setProfileMenuOpen(prev => !prev)}
          className="w-full flex items-center gap-3 p-2 rounded-lg bg-[#191B20] hover:bg-[#22252C] border border-[#292C32] transition text-left"
          aria-expanded={profileMenuOpen}
          title="Account & Profile Menu"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-8 h-8 rounded-full object-cover border border-[#292C32] shrink-0"
          />
          {(isMobileDrawer || !isCollapsed) && (
            <>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#F5F5F5] truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-[#9CA3AF] capitalize truncate">
                  {currentUser.role.replace('_', ' ')}
                </div>
              </div>
              <ChevronUp
                className={`w-4 h-4 text-[#9CA3AF] shrink-0 transition-transform ${
                  profileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </>
          )}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full z-30">{sidebarContent(false)}</div>

      {/* Mobile Drawer Overlay */}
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
