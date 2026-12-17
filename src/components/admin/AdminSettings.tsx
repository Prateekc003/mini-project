import React, { useState } from 'react';
import { EmergencyContact, SystemSettings, UserProfile, AuditLogItem } from '../../types';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { Settings, Key, Sliders, Shield, Bell, Check, Save, UserCheck, Activity, Smartphone, Radio, PhoneCall } from 'lucide-react';

interface AdminSettingsProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
  currentUser: UserProfile;
  onOpenAuth?: () => void;
  contacts: EmergencyContact[];
  onAddContact: (contact: EmergencyContact) => void;
  onUpdateContact: (contact: EmergencyContact) => void;
  onDeleteContact: (id: string) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  onUpdateSettings,
  currentUser,
  onOpenAuth,
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
}) => {
  const [formSettings, setFormSettings] = useState<SystemSettings>(settings);
  const [activeTab, setActiveTab] = useState<'system' | 'contacts' | 'telecom'>('system');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSave = () => {
    onUpdateSettings(formSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292C32] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#191B20] text-[#9CA3AF] rounded-lg border border-[#292C32]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[#F5F5F5]">System &amp; Telecommunications Settings</h1>
              <p className="text-xs text-[#9CA3AF]">
                Configure satellite API keys, operator role, emergency contacts, and SMS gateways
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 bg-[#191B20] hover:bg-[#23262E] border border-[#292C32] text-[#F5F5F5] font-medium px-3 py-2 rounded-lg text-xs transition"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#A52832]" />
                <span>{currentUser.name} ({currentUser.role.replace('_', ' ')})</span>
              </button>
            )}
            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium px-4 py-2 rounded-lg text-xs transition"
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{isSaved ? 'Settings Saved' : 'Save Settings'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-[#292C32]">
          <button
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === 'system'
                ? 'border-[#A52832] text-[#F5F5F5]'
                : 'border-transparent text-[#9CA3AF] hover:text-[#F5F5F5]'
            }`}
          >
            System Parameters &amp; Satellite Keys
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === 'contacts'
                ? 'border-[#A52832] text-[#F5F5F5]'
                : 'border-transparent text-[#9CA3AF] hover:text-[#F5F5F5]'
            }`}
          >
            Emergency Contacts Directory ({contacts.length})
          </button>
          <button
            onClick={() => setActiveTab('telecom')}
            className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === 'telecom'
                ? 'border-[#A52832] text-[#F5F5F5]'
                : 'border-transparent text-[#9CA3AF] hover:text-[#F5F5F5]'
            }`}
          >
            Telecommunications Gateway
          </button>
        </div>

        {activeTab === 'system' && (
          <div className="space-y-5">
            {/* NASA FIRMS API Key Configuration */}
            <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
              <div className="flex items-center space-x-2 border-b border-[#292C32] pb-2.5">
                <Key className="w-4 h-4 text-[#A52832]" />
                <h3 className="font-semibold text-xs text-[#F5F5F5] uppercase tracking-wide">NASA FIRMS API Key Configuration</h3>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[#9CA3AF] font-medium block">
                  NASA FIRMS MAP_KEY (24-character hexadecimal key)
                </label>
                <input
                  type="text"
                  value={formSettings.firmsApiKey}
                  onChange={e => setFormSettings({ ...formSettings, firmsApiKey: e.target.value })}
                  placeholder="e.g. 8a9f3b21c4e7d90e2f1a654c or MOCK_KEY"
                  className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg p-2.5 text-xs font-mono text-[#F5F5F5] outline-none"
                />
                <p className="text-[11px] text-[#9CA3AF]">
                  Set to <code>MOCK_KEY</code> to use simulated satellite telemetry feeds.
                </p>
              </div>
            </div>

            {/* OSM Radius Buffer */}
            <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-3">
              <div className="flex items-center space-x-2 border-b border-[#292C32] pb-2.5">
                <Sliders className="w-4 h-4 text-[#A52832]" />
                <h3 className="font-semibold text-xs text-[#F5F5F5] uppercase tracking-wide">OSM Spatial Search Buffer</h3>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#9CA3AF]">Overpass Buffer Radius</span>
                  <span className="font-semibold font-mono text-[#F5F5F5]">{formSettings.osmRadiusKm} km</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.5}
                  value={formSettings.osmRadiusKm}
                  onChange={e => setFormSettings({ ...formSettings, osmRadiusKm: parseFloat(e.target.value) })}
                  className="w-full accent-[#A52832] cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl">
            <EmergencyContactsManager
              contacts={contacts}
              onAddContact={onAddContact}
              onUpdateContact={onUpdateContact}
              onDeleteContact={onDeleteContact}
            />
          </div>
        )}

        {activeTab === 'telecom' && (
          <div className="space-y-5">
            {/* Automatic Emergency Dispatch Configuration */}
            <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#292C32] pb-2.5">
                <div className="flex items-center space-x-2">
                  <Radio className="w-4 h-4 text-[#A52832]" />
                  <h3 className="font-semibold text-xs text-[#F5F5F5] uppercase tracking-wide">
                    Automatic Emergency SMS Dispatch Controls
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-[#101114] border border-[#292C32] text-[#9CA3AF] text-[10px] font-medium">
                  AUTO DISPATCH
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-[#101114] p-3 rounded-lg border border-[#292C32] space-y-1.5">
                  <label className="font-medium text-[#F5F5F5] block">Auto Emergency SMS Dispatch</label>
                  <select
                    value={formSettings.autoDispatchSettings?.autoDispatchEnabled ? 'ON' : 'OFF'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        autoDispatchSettings: {
                          ...(prev.autoDispatchSettings || ({} as any)),
                          autoDispatchEnabled: e.target.value === 'ON',
                        },
                      }))
                    }
                    className="w-full bg-[#191B20] border border-[#292C32] rounded-md p-1.5 font-medium outline-none text-[#F5F5F5]"
                  >
                    <option value="ON">ENABLED (ON)</option>
                    <option value="OFF">DISABLED (OFF)</option>
                  </select>
                </div>

                <div className="bg-[#101114] p-3 rounded-lg border border-[#292C32] space-y-1.5">
                  <label className="font-medium text-[#F5F5F5] block">Operating Mode</label>
                  <select
                    value={formSettings.autoDispatchSettings?.operatingMode || 'DEMO'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        autoDispatchSettings: {
                          ...(prev.autoDispatchSettings || ({} as any)),
                          operatingMode: e.target.value as any,
                        },
                      }))
                    }
                    className="w-full bg-[#191B20] border border-[#292C32] rounded-md p-1.5 font-medium outline-none text-[#F5F5F5]"
                  >
                    <option value="DEMO">DEMO MODE (Simulated SMS)</option>
                    <option value="LIVE">LIVE MODE (Carrier Gateway)</option>
                  </select>
                </div>

                <div className="bg-[#101114] p-3 rounded-lg border border-[#292C32] space-y-1.5">
                  <label className="font-medium text-[#F5F5F5] block">Minimum Severity Threshold</label>
                  <select
                    value={formSettings.autoDispatchSettings?.minRiskLevel || 'Critical'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        autoDispatchSettings: {
                          ...(prev.autoDispatchSettings || ({} as any)),
                          minRiskLevel: e.target.value as any,
                        },
                      }))
                    }
                    className="w-full bg-[#191B20] border border-[#292C32] rounded-md p-1.5 font-medium outline-none text-[#F5F5F5]"
                  >
                    <option value="Critical">CRITICAL ONLY</option>
                    <option value="High">HIGH &amp; CRITICAL</option>
                    <option value="Medium">ALL ANOMALIES</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
                <div>
                  <label className="font-medium text-[#9CA3AF] block mb-1">Min Confidence Cutoff (%)</label>
                  <input
                    type="number"
                    value={formSettings.autoDispatchSettings?.minConfidencePct ?? 80}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        autoDispatchSettings: {
                          ...(prev.autoDispatchSettings || ({} as any)),
                          minConfidencePct: parseInt(e.target.value, 10),
                        },
                      }))
                    }
                    className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] text-[#F5F5F5] rounded-lg p-2 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="font-medium text-[#9CA3AF] block mb-1">Max Dispatch Radius (km)</label>
                  <input
                    type="number"
                    value={formSettings.autoDispatchSettings?.maxRadiusKm ?? 50}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        autoDispatchSettings: {
                          ...(prev.autoDispatchSettings || ({} as any)),
                          maxRadiusKm: parseFloat(e.target.value),
                        },
                      }))
                    }
                    className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] text-[#F5F5F5] rounded-lg p-2 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="font-medium text-[#9CA3AF] block mb-1">Cooldown Window (mins)</label>
                  <input
                    type="number"
                    value={formSettings.autoDispatchSettings?.cooldownMinutes ?? 60}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        autoDispatchSettings: {
                          ...(prev.autoDispatchSettings || ({} as any)),
                          cooldownMinutes: parseInt(e.target.value, 10),
                        },
                      }))
                    }
                    className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] text-[#F5F5F5] rounded-lg p-2 font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Normal SMS Gateway Config */}
            <div className="bg-[#191B20] border border-[#292C32] p-5 rounded-xl space-y-4">
              <div className="flex items-center space-x-2 border-b border-[#292C32] pb-2.5">
                <Smartphone className="w-4 h-4 text-[#22C55E]" />
                <h3 className="font-semibold text-xs text-[#F5F5F5] uppercase tracking-wide">
                  Normal SMS Gateway
                </h3>
              </div>

              <p className="text-xs text-[#9CA3AF] leading-relaxed">
                Configure server-side SMS Provider API parameters (<code>SMS_PROVIDER</code>, <code>SMS_API_KEY</code>, <code>SMS_FROM_NUMBER</code>).
                If empty, the system runs in <strong>DEMO MODE</strong> labeled <code>&quot;DEMO — SMS SIMULATED&quot;</code>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-medium text-[#9CA3AF] block mb-1">SMS Gateway Provider</label>
                  <input
                    type="text"
                    value={formSettings.telecomConfig?.smsProvider || 'Twilio / SMSIndia / Mock'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        telecomConfig: { ...prev.telecomConfig, smsProvider: e.target.value } as any,
                      }))
                    }
                    className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg p-2 text-[#F5F5F5] outline-none"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#9CA3AF] block mb-1">SMS Sender Number / ID</label>
                  <input
                    type="text"
                    value={formSettings.telecomConfig?.smsFromNumber || '+91 1800 00 101'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        telecomConfig: { ...prev.telecomConfig, smsFromNumber: e.target.value } as any,
                      }))
                    }
                    className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg p-2 text-[#F5F5F5] outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
