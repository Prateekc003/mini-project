import React, { useState } from 'react';
import { EmergencyContact, SystemSettings, UserProfile, AuditLogItem } from '../../types';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { Settings, Key, Sliders, Shield, Bell, Check, Save, UserCheck, Activity, Smartphone, Radio, PhoneCall } from 'lucide-react';

interface AdminSettingsProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
  currentUser: UserProfile;
  contacts: EmergencyContact[];
  onAddContact: (contact: EmergencyContact) => void;
  onUpdateContact: (contact: EmergencyContact) => void;
  onDeleteContact: (id: string) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  onUpdateSettings,
  currentUser,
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
    <div className="flex-1 bg-[#0B0F17] p-6 overflow-y-auto text-slate-100 font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#1E293B] text-slate-300 rounded-lg border border-slate-700">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">System Admin & Telecommunications Settings</h1>
              <p className="text-xs text-slate-400">
                Configure satellite API keys, Emergency Contacts directory, and SMS / WhatsApp / Email gateways
              </p>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-md text-xs transition shadow-xs"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Settings Saved!' : 'Save Settings'}</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-2 border-b border-[#1E293B]">
          <button
            onClick={() => setActiveTab('system')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'system'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            System Parameters & Satellite Keys
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'contacts'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Emergency Contacts Directory ({contacts.length})
          </button>
          <button
            onClick={() => setActiveTab('telecom')}
            className={`px-4 py-2 text-xs font-bold border-b-2 transition ${
              activeTab === 'telecom'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Telecommunications Gateway (SMS / WhatsApp / Email)
          </button>
        </div>

        {activeTab === 'system' && (
          <div className="space-y-6">
            {/* NASA FIRMS API Key Configuration */}
            <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl space-y-3 shadow-2xs">
              <div className="flex items-center space-x-2 border-b border-[#1E293B] pb-2">
                <Key className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-xs text-white uppercase tracking-wide">NASA FIRMS API Key Configuration</h3>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-medium block">
                  NASA FIRMS MAP_KEY (24-character hexadecimal key)
                </label>
                <input
                  type="text"
                  value={formSettings.firmsApiKey}
                  onChange={e => setFormSettings({ ...formSettings, firmsApiKey: e.target.value })}
                  placeholder="e.g. 8a9f3b21c4e7d90e2f1a654c or MOCK_KEY"
                  className="w-full bg-[#0B0F17] border border-[#1E293B] focus:border-blue-500 rounded-md p-2.5 text-xs font-mono text-slate-100 outline-none"
                />
                <p className="text-[11px] text-slate-400">
                  Set to <code>MOCK_KEY</code> to automatically use simulated Indian satellite telemetry feeds.
                </p>
              </div>
            </div>

            {/* OSM Radius Buffer */}
            <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl space-y-3 shadow-2xs">
              <div className="flex items-center space-x-2 border-b border-[#1E293B] pb-2">
                <Sliders className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-xs text-white uppercase tracking-wide">OSM Spatial Search Buffer</h3>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">Overpass Buffer Radius:</span>
                  <span className="font-bold font-mono text-blue-400">{formSettings.osmRadiusKm} km</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.5}
                  value={formSettings.osmRadiusKm}
                  onChange={e => setFormSettings({ ...formSettings, osmRadiusKm: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl shadow-2xs">
            <EmergencyContactsManager
              contacts={contacts}
              onAddContact={onAddContact}
              onUpdateContact={onUpdateContact}
              onDeleteContact={onDeleteContact}
            />
          </div>
        )}

        {activeTab === 'telecom' && (
          <div className="space-y-6">
            {/* Automatic Emergency Dispatch Configuration */}
            <div className="bg-[#111827] border-2 border-blue-500/40 p-5 rounded-xl space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-2.5">
                <div className="flex items-center space-x-2">
                  <Radio className="w-5 h-5 text-blue-400 animate-pulse" />
                  <h3 className="font-bold text-xs text-white uppercase tracking-wide">
                    Automatic Emergency SMS Dispatch Controls
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-blue-950/80 border border-blue-800/60 text-blue-300 text-[10px] font-bold">
                  ZERO-OPERATOR DISPATCH
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Auto Dispatch Toggle */}
                <div className="bg-[#0B0F17] p-3 rounded-lg border border-[#1E293B] space-y-1">
                  <label className="font-bold text-white block">Auto Emergency SMS Dispatch</label>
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
                    className="w-full bg-[#111827] border border-[#1E293B] rounded p-1.5 font-bold outline-none text-slate-100"
                  >
                    <option value="ON">ENABLED (ON)</option>
                    <option value="OFF">DISABLED (OFF)</option>
                  </select>
                </div>

                {/* Operating Mode */}
                <div className="bg-[#0B0F17] p-3 rounded-lg border border-[#1E293B] space-y-1">
                  <label className="font-bold text-white block">Operating Mode</label>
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
                    className="w-full bg-[#111827] border border-[#1E293B] rounded p-1.5 font-bold outline-none text-slate-100"
                  >
                    <option value="DEMO">DEMO MODE (Simulated SMS)</option>
                    <option value="LIVE">LIVE MODE (Carrier Gateway)</option>
                  </select>
                </div>

                {/* Min Severity Threshold */}
                <div className="bg-[#0B0F17] p-3 rounded-lg border border-[#1E293B] space-y-1">
                  <label className="font-bold text-white block">Minimum Severity Threshold</label>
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
                    className="w-full bg-[#111827] border border-[#1E293B] rounded p-1.5 font-bold outline-none text-slate-100"
                  >
                    <option value="Critical">CRITICAL ONLY</option>
                    <option value="High">HIGH & CRITICAL</option>
                    <option value="Medium">ALL ANOMALIES</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Min Confidence Cutoff (%)</label>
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
                    className="w-full bg-[#0B0F17] border border-[#1E293B] text-slate-100 rounded p-1.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Max Dispatch Radius (km)</label>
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
                    className="w-full bg-[#0B0F17] border border-[#1E293B] text-slate-100 rounded p-1.5 font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Cooldown Window (mins)</label>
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
                    className="w-full bg-[#0B0F17] border border-[#1E293B] text-slate-100 rounded p-1.5 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Normal SMS Gateway Config */}
            <div className="bg-[#111827] border border-[#1E293B] p-5 rounded-xl space-y-4 shadow-2xs">
              <div className="flex items-center space-x-2 border-b border-[#1E293B] pb-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-xs text-white uppercase tracking-wide">
                  Normal SMS Gateway (Offline / Data-Independent Fallback)
                </h3>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Configure server-side SMS Provider API parameters (`SMS_PROVIDER`, `SMS_API_KEY`, `SMS_FROM_NUMBER`).
                If empty, the system runs in zero-dependency <strong>DEMO MODE</strong> labeled <code>"DEMO — SMS SIMULATED"</code>.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">SMS Gateway Provider</label>
                  <input
                    type="text"
                    value={formSettings.telecomConfig?.smsProvider || 'Twilio / SMSIndia / Mock'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        telecomConfig: { ...prev.telecomConfig, smsProvider: e.target.value } as any,
                      }))
                    }
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-md p-2 text-slate-100 outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">SMS Sender Number / ID</label>
                  <input
                    type="text"
                    value={formSettings.telecomConfig?.smsFromNumber || '+91 1800 00 101'}
                    onChange={e =>
                      setFormSettings(prev => ({
                        ...prev,
                        telecomConfig: { ...prev.telecomConfig, smsFromNumber: e.target.value } as any,
                      }))
                    }
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-md p-2 text-slate-100 outline-none font-mono"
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
