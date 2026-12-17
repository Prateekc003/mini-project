import React, { useState } from 'react';
import { AlertNotification, AutoDispatchRecord, Incident, UserProfile } from '../../types';
import { exportIncidentsCSV } from '../../services/reportExporter';
import { AlertsCenter } from '../alerts/AlertsCenter';
import {
  AlertTriangle,
  FileSpreadsheet,
  MessageSquare,
  Send
} from 'lucide-react';

interface IncidentTrackerProps {
  incidents: Incident[];
  onUpdateIncidentStatus: (id: string, newStatus: Incident['status'], officerName?: string) => void;
  onAddIncidentNote: (id: string, noteText: string, author: string, role: UserProfile['role']) => void;
  currentUser: UserProfile;
  alerts?: AlertNotification[];
  onMarkReadAlert?: (id: string) => void;
  onClearAlerts?: () => void;
  onSelectHotspot?: (hotspotId: string) => void;
  onOpenDispatch?: (hotspotId: string) => void;
  autoDispatchRecords?: AutoDispatchRecord[];
  onOpenTimeline?: (record: AutoDispatchRecord) => void;
}

export const IncidentTracker: React.FC<IncidentTrackerProps> = ({
  incidents,
  onUpdateIncidentStatus,
  onAddIncidentNote,
  currentUser,
  alerts = [],
  onMarkReadAlert,
  onClearAlerts,
  onSelectHotspot,
  onOpenDispatch,
  autoDispatchRecords = [],
  onOpenTimeline,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'tickets' | 'alerts'>('tickets');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(incidents[0]?.id || '');
  const [newNoteText, setNewNoteText] = useState<string>('');

  const activeIncident = incidents.find(i => i.id === selectedIncidentId) || incidents[0];
  const unreadCount = alerts.filter(a => !a.read).length;

  const handleAddNote = () => {
    if (!newNoteText.trim() || !activeIncident) return;
    onAddIncidentNote(activeIncident.id, newNoteText.trim(), currentUser.name, currentUser.role);
    setNewNoteText('');
  };

  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans flex flex-col">
      <div className="max-w-7xl mx-auto w-full space-y-5 flex-1 flex flex-col">
        {/* Header & Sub-Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292C32] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#191B20] text-[#F59E0B] rounded-lg border border-[#292C32]">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[#F5F5F5]">Incidents &amp; Alert Operations</h1>
              <p className="text-xs text-[#9CA3AF]">
                Track emergency dispatches, field officer reports, and automated alert streams
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#191B20] border border-[#292C32] rounded-lg p-1 text-xs">
              <button
                onClick={() => setActiveSubTab('tickets')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  activeSubTab === 'tickets'
                    ? 'bg-[#A52832] text-[#F5F5F5]'
                    : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                }`}
              >
                Incident Tickets ({incidents.length})
              </button>
              <button
                onClick={() => setActiveSubTab('alerts')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  activeSubTab === 'alerts'
                    ? 'bg-[#A52832] text-[#F5F5F5]'
                    : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                }`}
              >
                Alerts &amp; Auto-Dispatch {unreadCount > 0 ? `(${unreadCount})` : ''}
              </button>
            </div>

            {activeSubTab === 'tickets' && (
              <button
                onClick={() => exportIncidentsCSV(incidents)}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#191B20] hover:bg-[#23262E] border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#22C55E]" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            )}
          </div>
        </div>

        {activeSubTab === 'alerts' ? (
          <div className="flex-1 -m-5 sm:-m-6">
            <AlertsCenter
              alerts={alerts}
              onMarkRead={onMarkReadAlert || (() => {})}
              onClearAlerts={onClearAlerts || (() => {})}
              onSelectHotspot={onSelectHotspot || (() => {})}
              onOpenDispatch={onOpenDispatch}
              autoDispatchRecords={autoDispatchRecords}
              onOpenTimeline={onOpenTimeline}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[480px]">
            {/* Incidents List (Left 5 cols) */}
            <div className="lg:col-span-5 bg-[#191B20] border border-[#292C32] rounded-xl p-4 flex flex-col space-y-3">
              <div className="text-xs font-semibold text-[#9CA3AF] px-1">
                Active Incident Tickets ({incidents.length})
              </div>

              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {incidents.map(inc => {
                  const isSelected = inc.id === activeIncident?.id;
                  return (
                    <button
                      key={inc.id}
                      onClick={() => setSelectedIncidentId(inc.id)}
                      className={`w-full p-3.5 rounded-lg border text-left transition ${
                        isSelected
                          ? 'bg-[#101114] border-[#A52832]'
                          : 'bg-[#101114] border-[#292C32] hover:border-[#3D424B]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono font-semibold text-xs text-[#EF4444]">{inc.id}</span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded uppercase ${
                            inc.status === 'New'
                              ? 'bg-[#EF4444]/15 text-[#EF4444]'
                              : inc.status === 'Assigned' || inc.status === 'Investigating'
                              ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                              : 'bg-[#22C55E]/15 text-[#22C55E]'
                          }`}
                        >
                          {inc.status}
                        </span>
                      </div>

                      <h4 className="font-medium text-xs text-[#F5F5F5] line-clamp-1">{inc.title}</h4>
                      <p className="text-[11px] text-[#9CA3AF] mt-1">
                        {inc.district}, {inc.state} | Officer: {inc.assignedOfficerName || 'Unassigned'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Incident Details & Workflow (Right 7 cols) */}
            {activeIncident ? (
              <div className="lg:col-span-7 bg-[#191B20] border border-[#292C32] rounded-xl p-5 flex flex-col space-y-5">
                <div className="flex items-start justify-between border-b border-[#292C32] pb-3.5 gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-semibold text-xs text-[#EF4444]">{activeIncident.id}</span>
                      <span className="text-xs text-[#9CA3AF]">Hotspot ID: {activeIncident.hotspotId}</span>
                    </div>
                    <h2 className="text-base font-semibold text-[#F5F5F5] mt-1">{activeIncident.title}</h2>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">
                      Location: {activeIncident.district}, {activeIncident.state} | Priority: <strong className="text-[#F5F5F5]">{activeIncident.priority}</strong>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-[#9CA3AF]">Assigned Officer</div>
                    <div className="text-xs font-medium text-[#F5F5F5] mt-0.5">
                      {activeIncident.assignedOfficerName || 'Unassigned'}
                    </div>
                  </div>
                </div>

                {/* Workflow Status Switcher Buttons */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-[#9CA3AF] block">
                    Workflow Lifecycle State
                  </label>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {(['New', 'Assigned', 'Investigating', 'Verified', 'Resolved', 'False Positive'] as const).map(st => (
                      <button
                        key={st}
                        onClick={() =>
                          onUpdateIncidentStatus(
                            activeIncident.id,
                            st,
                            activeIncident.assignedOfficerName || 'Inspector Vikram Singh'
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg font-medium transition ${
                          activeIncident.status === st
                            ? 'bg-[#A52832] text-[#F5F5F5]'
                            : 'bg-[#101114] text-[#9CA3AF] border border-[#292C32] hover:text-[#F5F5F5]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timeline Notes Feed */}
                <div className="flex-1 flex flex-col bg-[#101114] border border-[#292C32] rounded-xl p-4 overflow-hidden">
                  <div className="text-xs font-medium text-[#F5F5F5] mb-2.5 flex items-center space-x-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#A52832]" />
                    <span>Field Officer &amp; Analyst Inspection Log</span>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3">
                    {activeIncident.notes.length === 0 ? (
                      <p className="text-xs text-[#9CA3AF] italic">No inspection notes recorded yet.</p>
                    ) : (
                      activeIncident.notes.map(n => (
                        <div key={n.id} className="bg-[#191B20] border border-[#292C32] p-3 rounded-lg text-xs space-y-1">
                          <div className="flex items-center justify-between text-[#9CA3AF]">
                            <span className="font-medium text-[#F5F5F5]">
                              {n.author} ({n.role.replace('_', ' ')})
                            </span>
                            <span className="font-mono text-[11px]">{n.timestamp}</span>
                          </div>
                          <p className="text-[#9CA3AF] leading-relaxed text-xs">{n.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Note Input */}
                  <div className="flex items-center space-x-2 pt-2.5 border-t border-[#292C32]">
                    <input
                      type="text"
                      value={newNoteText}
                      onChange={e => setNewNoteText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                      placeholder="Log field update, temperature reading, or officer note..."
                      className="flex-1 bg-[#191B20] border border-[#292C32] focus:border-[#A52832] rounded-lg px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#9CA3AF] outline-none"
                    />
                    <button
                      onClick={handleAddNote}
                      className="p-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium transition"
                      aria-label="Send note"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
