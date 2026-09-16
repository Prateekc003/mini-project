import React, { useState } from 'react';
import { SystemSettings, UserProfile, AuditLogItem } from '../../types';
import { Settings, Key, Sliders, Shield, Bell, Check, Save, UserCheck, Activity } from 'lucide-react';

interface AdminSettingsProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
  currentUser: UserProfile;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  onUpdateSettings,
  currentUser,
}) => {
  const [formSettings, setFormSettings] = useState<SystemSettings>(settings);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const mockAuditLogs: AuditLogItem[] = [
    { id: 'log-1', timestamp: '2026-09-05 08:24 IST', user: 'Dr. Rajesh Verma', action: 'API Key Update', details: 'Configured NASA FIRMS VIIRS MAP_KEY' },
    { id: 'log-2', timestamp: '2026-09-05 07:15 IST', user: 'Priya Sundaram', action: 'Status Change', details: 'Escalated HOT-GJ-002 to Active Fire' },
    { id: 'log-3', timestamp: '2026-09-05 06:40 IST', user: 'System Sentinel', action: 'FIRMS Ingestion Sync', details: 'Ingested 50 satellite passes from VIIRS' },
  ];

  const handleSave = () => {
    onUpdateSettings(formSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] p-6 overflow-y-auto text-slate-900 font-sans space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-slate-100 text-slate-700 rounded-lg border border-slate-200">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">System Admin & Settings</h1>
              <p className="text-xs text-slate-500">
                Configure satellite API keys, OSM search radii, and risk algorithm criteria
              </p>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md text-xs transition shadow-xs"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Settings Saved!' : 'Save Settings'}</span>
          </button>
        </div>

        {/* NASA FIRMS API Key Configuration */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 shadow-2xs">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Key className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">NASA FIRMS API Key Configuration</h3>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-700 font-medium block">
              NASA FIRMS MAP_KEY (24-character hexadecimal key)
            </label>
            <input
              type="text"
              value={formSettings.firmsApiKey}
              onChange={e => setFormSettings({ ...formSettings, firmsApiKey: e.target.value })}
              placeholder="e.g. 8a9f3b21c4e7d90e2f1a654c or MOCK_KEY"
              className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-md p-2.5 text-xs font-mono text-slate-900 outline-none"
            />
            <p className="text-[11px] text-slate-500">
              Set to <code>MOCK_KEY</code> to automatically use simulated Indian satellite telemetry feeds.
            </p>
          </div>
        </div>

        {/* OSM Radius Buffer */}
        <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 shadow-2xs">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <Sliders className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">OSM Spatial Search Buffer</h3>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-medium">Overpass Buffer Radius:</span>
              <span className="font-bold font-mono text-blue-600">{formSettings.osmRadiusKm} km</span>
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
    </div>
  );
};
