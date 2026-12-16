import React from 'react';
import { UserProfile } from '../../types';
import {
  LayoutDashboard,
  Map,
  Radio,
  Flame,
  ShieldAlert,
  Bell,
  Building2,
  FileText,
  History,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Database,
  Satellite
} from 'lucide-react';

export type DashboardView =
  | 'map'
  | 'live_hotspots'
  | 'incidents'
  | 'facilities'
  | 'risk_analysis'
  | 'historical'
  | 'reports'
  | 'analytics'
  | 'alerts'
  | 'settings';

interface SidebarProps {
  currentView: DashboardView;
  onSelectView: (view: DashboardView) => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
  alertCount: number;
  incidentCount: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  currentUser,
  onOpenAuth,
  alertCount,
  incidentCount,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const navItems: { id: DashboardView; label: string; icon: any; badge?: number; adminOnly?: boolean }[] = [
    { id: 'map', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live_hotspots', label: 'Live Hotspots', icon: Radio },
    { id: 'incidents', label: 'Incidents', icon: Flame, badge: incidentCount },
    { id: 'facilities', label: 'Industrial Facilities', icon: Building2 },
    { id: 'risk_analysis', label: 'Risk Analysis', icon: ShieldAlert },
    { id: 'historical', label: 'Historical Data', icon: History },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alertCount },
    { id: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
  ];

  return (
    <aside
      className={`bg-[#0D1322] text-slate-300 flex flex-col justify-between transition-all duration-300 z-30 shrink-0 border-r border-[#1E293B] ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Branding Section */}
      <div>
        <div className="p-4 border-b border-[#1E293B] flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-blue-900/40">
              <Flame className="w-5 h-5 fill-white" />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <div className="font-extrabold text-sm text-white tracking-tight leading-snug">
                  FireGuard AI
                </div>
                <div className="text-[10px] text-blue-400 font-semibold tracking-wide uppercase truncate">
                  India Disaster Intelligence
                </div>
              </div>
            )}
          </div>

          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1E293B] transition"
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Navigation Items List */}
        <nav className="p-3 space-y-1">
          {navItems.map(item => {
            if (item.adminOnly && currentUser.role !== 'admin') return null;

            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-slate-400 hover:text-white hover:bg-[#1E293B]/70'
                }`}
              >
                <div className="flex items-center space-x-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      isActive ? 'bg-white text-blue-700' : 'bg-red-500 text-white'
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

      {/* Bottom Data Sources & Persona Section */}
      <div className="p-3 border-t border-[#1E293B] space-y-3">
        {!isCollapsed && (
          <div className="bg-[#111827] p-2.5 rounded-xl border border-[#1E293B] space-y-1.5 text-[11px]">
            <div className="text-[10px] text-slate-400 font-bold uppercase flex items-center space-x-1.5">
              <Database className="w-3 h-3 text-blue-400" />
              <span>Data Pipeline Engine</span>
            </div>
            <div className="flex flex-wrap gap-1 text-[9px] font-mono text-slate-300">
              <span className="bg-[#1E293B] px-1.5 py-0.5 rounded border border-slate-700">NASA FIRMS</span>
              <span className="bg-[#1E293B] px-1.5 py-0.5 rounded border border-slate-700">VIIRS NOAA-21</span>
              <span className="bg-[#1E293B] px-1.5 py-0.5 rounded border border-slate-700">OSM GIS</span>
            </div>
          </div>
        )}

        {/* User Persona Card */}
        <button
          onClick={onOpenAuth}
          className="w-full flex items-center space-x-2.5 p-2 rounded-xl bg-[#111827] hover:bg-[#1E293B] transition border border-[#1E293B] text-left"
          title="Switch User Role"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
          />
          {!isCollapsed && (
            <div className="truncate flex-1">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[10px] text-blue-400 font-medium truncate uppercase">
                {currentUser.role.replace('_', ' ')}
              </div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
