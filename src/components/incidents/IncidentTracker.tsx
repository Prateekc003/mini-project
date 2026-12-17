import React, { useState } from 'react';
import { Incident, RiskLevel, UserProfile } from '../../types';
import { exportIncidentsCSV } from '../../services/reportExporter';
import {
  Flame,
  MapPin,
  Clock,
  Send,
  Map,
  FileSpreadsheet,
  MessageSquare,
  X,
} from 'lucide-react';

interface IncidentTrackerProps {
  incidents: Incident[];
  onUpdateIncidentStatus: (id: string, newStatus: Incident['status'], officerName?: string) => void;
  onAddIncidentNote: (id: string, noteText: string, author: string, role: UserProfile['role']) => void;
  currentUser: UserProfile;
  onSelectHotspot?: (hotspotId: string) => void;
  onOpenDispatch?: (hotspotId: string) => void;
}

function getSeverityStyle(severity: RiskLevel) {
  if (severity === 'Critical') {
    return 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35';
  }
  if (severity === 'High') {
    return 'bg-[#F97316]/15 text-[#F97316] border-[#F97316]/35';
  }
  if (severity === 'Medium') {
    return 'bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/35';
  }
  return 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35';
}

export const IncidentTracker: React.FC<IncidentTrackerProps> = ({
  incidents,
  onUpdateIncidentStatus,
  onAddIncidentNote,
  currentUser,
  onSelectHotspot,
  onOpenDispatch,
}) => {
  const [activeModalId, setActiveModalId] = useState<string | null>(null);
  const [newNoteText, setNewNoteText] = useState<string>('');

  const modalIncident = incidents.find(i => i.id === activeModalId) || null;

  const handleAddNote = () => {
    if (!newNoteText.trim() || !modalIncident) return;
    onAddIncidentNote(modalIncident.id, newNoteText.trim(), currentUser.name, currentUser.role);
    setNewNoteText('');
  };

  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Clean Header */}
        <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#2B171A] text-[#EF4444] rounded-lg border border-[#EF4444]/25">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-[#F5F5F5]">Active Incidents</h1>
                <span className="text-xs text-[#9CA3AF] tabular-nums">({incidents.length})</span>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Track and dispatch active industrial fire incidents
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => exportIncidentsCSV(incidents)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#22C55E]" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Clean Incident Cards */}
        {incidents.length === 0 ? (
          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-10 text-center text-xs text-[#9CA3AF]">
            No active incidents recorded.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {incidents.map(inc => {
              const shortDescription =
                inc.notes[inc.notes.length - 1]?.text ||
                'Active thermal incident flagged for field response.';

              return (
                <div
                  key={inc.id}
                  onClick={() => setActiveModalId(inc.id)}
                  className="bg-[#191B20] border border-[#292C32] hover:border-[#3D424B] rounded-xl p-5 flex flex-col justify-between gap-4 cursor-pointer transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-sm font-semibold text-[#F5F5F5] leading-snug">
                        {inc.title}
                      </h2>
                      <span
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded border shrink-0 ${getSeverityStyle(
                          inc.priority
                        )}`}
                      >
                        {inc.priority}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9CA3AF]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {inc.district}, {inc.state}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{inc.createdAt}</span>
                      </span>
                    </div>

                    <p className="text-xs text-[#D1D5DB] leading-relaxed line-clamp-2">
                      {shortDescription}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#292C32]">
                    <span className="text-[11px] font-medium text-[#9CA3AF] bg-[#101114] border border-[#292C32] px-2.5 py-1 rounded-md">
                      {inc.status}
                    </span>

                    <div className="flex items-center gap-2">
                      {onOpenDispatch && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onOpenDispatch(inc.hotspotId);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch</span>
                        </button>
                      )}
                      {onSelectHotspot && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onSelectHotspot(inc.hotspotId);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#F5F5F5] text-xs font-medium border border-[#292C32] transition"
                        >
                          <Map className="w-3.5 h-3.5" />
                          <span>View Map</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Incident Status & Field Log Modal (opens on card click) */}
      {modalIncident && (
        <div
          className="fixed inset-0 z-50 bg-[#101114]/80 flex items-center justify-center p-4"
          onClick={() => setActiveModalId(null)}
        >
          <div
            className="bg-[#191B20] border border-[#292C32] rounded-xl w-full max-w-xl p-5 space-y-4 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#292C32] pb-3">
              <div>
                <span className="text-[11px] font-mono text-[#9CA3AF]">
                  {modalIncident.id} • {modalIncident.hotspotId}
                </span>
                <h3 className="text-base font-semibold text-[#F5F5F5] mt-0.5">
                  {modalIncident.title}
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  {modalIncident.district}, {modalIncident.state} • {modalIncident.createdAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalId(null)}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#23262E] transition"
                aria-label="Close incident details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#9CA3AF] block">Incident Status</label>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  ['New', 'Assigned', 'Investigating', 'Verified', 'Resolved', 'False Positive'] as const
                ).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      onUpdateIncidentStatus(
                        modalIncident.id,
                        st,
                        modalIncident.assignedOfficerName || currentUser.name
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      modalIncident.status === st
                        ? 'bg-[#A52832] text-[#F5F5F5]'
                        : 'bg-[#101114] text-[#9CA3AF] border border-[#292C32] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 space-y-3">
              <div className="text-xs font-medium text-[#F5F5F5] flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-[#A52832]" />
                <span>Inspection Log</span>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                {modalIncident.notes.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF] italic">No notes recorded yet.</p>
                ) : (
                  modalIncident.notes.map(n => (
                    <div
                      key={n.id}
                      className="bg-[#191B20] border border-[#292C32] p-2.5 rounded-lg text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[#9CA3AF]">
                        <span className="font-medium text-[#F5F5F5]">{n.author}</span>
                        <span className="font-mono text-[11px]">{n.timestamp}</span>
                      </div>
                      <p className="text-[#D1D5DB]">{n.text}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#292C32]">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={e => setNewNoteText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                  placeholder="Add inspection update..."
                  className="flex-1 bg-[#191B20] border border-[#292C32] focus:border-[#A52832] rounded-lg px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#9CA3AF] outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddNote}
                  className="p-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] transition"
                  aria-label="Send note"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
