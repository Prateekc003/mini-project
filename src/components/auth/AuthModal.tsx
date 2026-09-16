import React, { useState } from 'react';
import { UserProfile, UserRole } from '../../types';
import { DEMO_USERS } from '../../data/seed-hotspots';
import { ShieldCheck, User, Key, Building2, Check, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentUser.role);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#1C2541] border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-red-600/20 text-red-400 rounded-xl border border-red-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Authentication & Roles</h2>
            <p className="text-xs text-slate-400">Select demo persona or switch role</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            Select Role Persona
          </label>

          <div className="space-y-3">
            {DEMO_USERS.map(user => {
              const isActive = currentUser.id === user.id;
              return (
                <button
                  key={user.id}
                  onClick={() => {
                    onSelectUser(user);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition text-left ${
                    isActive
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/10'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-700"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-white">{user.name}</span>
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            user.role === 'admin'
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : user.role === 'analyst'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {user.role.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{user.agency}</p>
                      <p className="text-[11px] text-amber-400 font-medium mt-0.5">
                        District: {user.assignedDistrict}
                      </p>
                    </div>
                  </div>

                  {isActive && <Check className="w-5 h-5 text-amber-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
          <div className="font-semibold text-slate-200 flex items-center space-x-1.5">
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>Role Permissions Breakdown</span>
          </div>
          <p>• <strong>Admin:</strong> Full system access, API keys, risk weights, persistence rules, user management.</p>
          <p>• <strong>Analyst:</strong> Hotspot inspection, XAI verification, manual overrides, incident creation, PDF report download.</p>
          <p>• <strong>Field Officer:</strong> Assigned incident investigation, photo evidence upload, ground status updates.</p>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-xl transition text-sm"
        >
          Close Window
        </button>
      </div>
    </div>
  );
};
