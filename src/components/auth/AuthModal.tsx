import React from 'react';
import { UserProfile } from '../../types';
import { DEMO_USERS } from '../../data/seed-hotspots';
import { ShieldCheck, Key, Check, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  requireAuth?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  requireAuth = false,
}) => {
  if (!isOpen && !requireAuth) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101114]/85 p-4">
      <div className="bg-[#191B20] border border-[#292C32] rounded-xl w-full max-w-md p-6 relative text-[#F5F5F5]">
        {!requireAuth && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-[#9CA3AF] hover:text-[#F5F5F5] p-1.5 rounded-lg hover:bg-[#23262E] transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-[#2B171A] text-[#EF4444] rounded-lg border border-[#A52832]/40">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              {requireAuth ? 'Sign In to FireGuard' : 'Switch Operator Account'}
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              Select an operator persona to continue
            </p>
          </div>
        </div>

        <div className="space-y-3 mb-5">
          {DEMO_USERS.map(user => {
            const isActive = !requireAuth && currentUser.id === user.id;
            return (
              <button
                key={user.id}
                onClick={() => {
                  onSelectUser(user);
                  onClose();
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition text-left ${
                  isActive
                    ? 'bg-[#2B171A]/60 border-[#A52832]'
                    : 'bg-[#101114] border-[#292C32] hover:border-[#3D424B]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-9 h-9 rounded-full object-cover border border-[#292C32] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#F5F5F5] truncate">{user.name}</span>
                      <span className="text-[10px] uppercase font-medium px-2 py-0.5 rounded bg-[#191B20] text-[#9CA3AF] border border-[#292C32] shrink-0">
                        {user.role.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] mt-0.5 truncate">{user.agency}</p>
                    <p className="text-[11px] text-[#9CA3AF] truncate">{user.assignedDistrict}</p>
                  </div>
                </div>

                {isActive && <Check className="w-4 h-4 text-[#A52832] shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>

        <div className="bg-[#101114] p-3.5 rounded-lg border border-[#292C32] text-xs text-[#9CA3AF] space-y-1">
          <div className="font-medium text-[#F5F5F5] flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-[#A52832]" />
            <span>Role Access Summary</span>
          </div>
          <p><strong className="text-[#F5F5F5]">Admin:</strong> Full system settings, API keys, and emergency contacts.</p>
          <p><strong className="text-[#F5F5F5]">Analyst:</strong> Hotspot inspection, risk verification, and reports.</p>
          <p><strong className="text-[#F5F5F5]">Field Officer:</strong> Incident updates and field logs.</p>
        </div>

        {!requireAuth && (
          <button
            onClick={onClose}
            className="w-full mt-4 bg-[#23262E] hover:bg-[#2C303A] text-[#F5F5F5] font-medium py-2.5 rounded-lg transition text-xs"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
};
