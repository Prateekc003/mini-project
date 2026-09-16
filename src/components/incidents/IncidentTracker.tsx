import React, { useState } from 'react';
import { Incident, UserProfile } from '../../types';
import { exportIncidentsCSV } from '../../services/reportExporter';
import {
  AlertTriangle,
  UserCheck,
  CheckCircle2,
  Clock,
  Plus,
  FileSpreadsheet,
  MessageSquare,
  ShieldCheck,
  Send
} from 'lucide-react';

interface IncidentTrackerProps {
  incidents: Incident[];
  onUpdateIncidentStatus: (id: string, newStatus: Incident['status'], officerName?: string) => void;
  onAddIncidentNote: (id: string, noteText: string, author: string, role: UserProfile['role']) => void;
  currentUser: UserProfile;
}

export const IncidentTracker: React.FC<IncidentTrackerProps> = ({
  incidents,
  onUpdateIncidentStatus,
  onAddIncidentNote,
  currentUser,
}) => {
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(incidents[0]?.id || '');
  const [newNoteText, setNewNoteText] = useState<string>('');

  const activeIncident = incidents.find(i => i.id === selectedIncidentId) || incidents[0];

  const handleAddNote = () => {
    if (!newNoteText.trim() || !activeIncident) return;
    onAddIncidentNote(activeIncident.id, newNoteText.trim(), currentUser.name, currentUser.role);
    setNewNoteText('');
  };

  return (
    <div className="flex-1 bg-[#070B14] p-6 overflow-y-auto text-slate-100 font-sans flex flex-col">
      <div className="max-w-7xl mx-auto w-full space-y-6 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Incident Dispatch Operations</h1>
              <p className="text-xs text-slate-400">
                Track emergency dispatches, field officer reports, and incident resolution status
              </p>
            </div>
          </div>

          <button
            onClick={() => exportIncidentsCSV(incidents)}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-md bg-[#111726] hover:bg-[#1A2336] border border-slate-800 text-xs font-semibold text-slate-300 transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export Incident Log (CSV)</span>
          </button>
        </div>

        {/* Master-Detail Layout */}
        <div className="grid grid-cols-12 gap-6 flex-1 min-h-[480px]">
          {/* Incidents List (Left 5 cols) */}
          <div className="col-span-5 bg-[#111726] border border-slate-800/80 rounded-xl p-3.5 flex flex-col space-y-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Active Incident Tickets ({incidents.length})
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {incidents.map(inc => {
                const isSelected = inc.id === activeIncident?.id;
                return (
                  <button
                    key={inc.id}
                    onClick={() => setSelectedIncidentId(inc.id)}
                    className={`w-full p-3 rounded-lg border text-left transition ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                        : 'bg-[#0A0E1A] border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-xs text-amber-400">{inc.id}</span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          inc.status === 'New'
                            ? 'bg-red-600 text-white'
                            : inc.status === 'Assigned'
                            ? 'bg-orange-600 text-white'
                            : inc.status === 'Investigating'
                            ? 'bg-amber-500 text-black'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {inc.status}
                      </span>
                    </div>

                    <h4 className="font-semibold text-xs text-white line-clamp-1">{inc.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {inc.district}, {inc.state} | Officer: {inc.assignedOfficerName || 'Unassigned'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Incident Details & Workflow (Right 7 cols) */}
          {activeIncident ? (
            <div className="col-span-7 bg-[#111726] border border-slate-800/80 rounded-xl p-5 flex flex-col space-y-5">
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-xs text-amber-400">{activeIncident.id}</span>
                    <span className="text-xs text-slate-400">Hotspot ID: {activeIncident.hotspotId}</span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-1">{activeIncident.title}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Location: {activeIncident.district}, {activeIncident.state} | Priority: <strong>{activeIncident.priority}</strong>
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-medium">Assigned Officer</div>
                  <div className="text-xs font-bold text-emerald-400 mt-0.5">
                    {activeIncident.assignedOfficerName || 'Unassigned'}
                  </div>
                </div>
              </div>

              {/* Workflow Status Switcher Buttons */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Workflow Lifecycle State:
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
                      className={`px-3 py-1 rounded-md font-semibold transition ${
                        activeIncident.status === st
                          ? 'bg-amber-500 text-black shadow-sm'
                          : 'bg-[#0A0E1A] text-slate-400 border border-slate-800 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timeline Notes Feed */}
              <div className="flex-1 flex flex-col bg-[#0A0E1A] border border-slate-800/80 rounded-lg p-3.5 overflow-hidden">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center space-x-2">
                  <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>Field Officer & Analyst Inspection Log</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3">
                  {activeIncident.notes.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No inspection notes recorded yet.</p>
                  ) : (
                    activeIncident.notes.map(n => (
                      <div key={n.id} className="bg-[#111726] border border-slate-800/80 p-2.5 rounded-md text-xs space-y-1">
                        <div className="flex items-center justify-between text-slate-400">
                          <span className="font-semibold text-slate-200">
                            {n.author} ({n.role.replace('_', ' ')})
                          </span>
                          <span className="font-mono text-[10px]">{n.timestamp}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed text-[11px]">{n.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Note Input */}
                <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                    placeholder="Log field update, temperature reading, or officer note..."
                    className="flex-1 bg-[#111726] border border-slate-800 focus:border-cyan-500 rounded-md px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
                  />
                  <button
                    onClick={handleAddNote}
                    className="p-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-bold transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
