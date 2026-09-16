import React from 'react';
import { UserProfile } from '../../types';
import {
  LayoutDashboard,
  Radio,
  Flame,
  ShieldAlert,
  Bell,
  Building2,
  FileText,
  Cpu,
  Settings,
  Presentation,
  User,
  LogOut
} from 'lucide-react';

export type DashboardView =
  | 'map'
  | 'alerts'
  | 'incidents'
  | 'analytics'
  | 'reports'
  | 'ai_model'
  | 'settings'
  | 'pitch';

interface SidebarProps {
  currentView: DashboardView;
  onSelectView: (view: DashboardView) => void;
  currentUser: UserProfile;
  onOpenAuth: () => void;
  onBackToLanding: () => void;
  alertCount: number;
  incidentCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  currentUser,
  onOpenAuth,
  onBackToLanding,
  alertCount,
  incidentCount,
}) => {
  // Navigation links specified in PPT requirements
  const navItems: { id: DashboardView; label: string; icon: any; badge?: number; adminOnly?: boolean }[] = [
    { id: 'map', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Live Monitoring', icon: Radio },
    { id: 'incidents', label: 'Hotspots', icon: Flame, badge: incidentCount },
    { id: 'ai_model', label: 'Risk Analysis', icon: ShieldAlert },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alertCount },
    { id: 'pitch', label: 'Facilities', icon: Building2 },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
  ];

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-2 flex items-center justify-between text-slate-700 z-20 shadow-xs">
      {/* Horizontal Nav Bar */}
      <nav className="flex items-center space-x-1 overflow-x-auto text-xs font-medium">
        {navItems.map(item => {
          if (item.adminOnly && currentUser.role !== 'admin') return null;

          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md transition ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>{item.label}</span>

              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-blue-600 text-white' : 'bg-red-100 text-red-700 border border-red-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Persona Quick Button */}
      <div className="flex items-center space-x-3 text-xs">
        <button
          onClick={onOpenAuth}
          className="flex items-center space-x-2 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-5 h-5 rounded-full object-cover border border-slate-300"
          />
          <span className="font-semibold text-slate-800">{currentUser.name}</span>
          <span className="text-[10px] text-blue-600 font-bold uppercase bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
            {currentUser.role.replace('_', ' ')}
          </span>
        </button>
      </div>
    </div>
  );
};
