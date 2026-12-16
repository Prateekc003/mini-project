import React, { useState } from 'react';
import { EmergencyContact, Hotspot, UserProfile } from '../../types';
import { downloadPDFSummaryReport } from '../../services/reportExporter';
import { getNearestEmergencyUnit, maskPhoneNumber } from '../../services/emergencyContactService';
import {
  X,
  Flame,
  ShieldAlert,
  Satellite,
  Building,
  History,
  FileText,
  CheckCircle2,
  AlertOctagon,
  Download,
  Share2,
  ExternalLink,
  Eye,
  MapPin,
  Cpu,
  UserCheck,
  PlusCircle,
  Image as ImageIcon,
  Copy,
  Check,
  Send,
  PhoneCall,
  Smartphone
} from 'lucide-react';

interface HotspotDetailsPanelProps {
  hotspot: Hotspot | null;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: Hotspot['status']) => void;
  onCreateIncident: (hotspot: Hotspot) => void;
  currentUser: UserProfile;
  onOpenDispatch?: (hotspotId: string) => void;
  contactsList?: EmergencyContact[];
}

export const HotspotDetailsPanel: React.FC<HotspotDetailsPanelProps> = ({
  hotspot,
  onClose,
  onUpdateStatus,
  onCreateIncident,
  currentUser,
  onOpenDispatch,
  contactsList,
}) => {
  const [analystNoteText, setAnalystNoteText] = useState<string>(hotspot?.analystNotes || '');
  const [isSavedNote, setIsSavedNote] = useState<boolean>(false);
  const [isCopiedCoords, setIsCopiedCoords] = useState<boolean>(false);

  if (!hotspot) return null;

  const lat = hotspot.latitude || hotspot.firms.latitude;
  const lng = hotspot.longitude || hotspot.firms.longitude;

  const handleSaveNote = () => {
    hotspot.analystNotes = analystNoteText;
    setIsSavedNote(true);
    setTimeout(() => setIsSavedNote(false), 2000);
  };

  const handleCopyCoordinates = () => {
    const textToCopy = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    navigator.clipboard.writeText(textToCopy);
    setIsCopiedCoords(true);
    setTimeout(() => setIsCopiedCoords(false), 2500);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#0F172A] border-l border-[#1E293B] shadow-2xl flex flex-col text-slate-100 overflow-hidden font-sans">
      {/* Drawer Header */}
      <div className="p-4 border-b border-[#1E293B] bg-[#111827] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-lg border ${
              hotspot.risk.riskLevel === 'Critical'
                ? 'bg-red-950/80 border-red-500/40 text-red-400'
                : hotspot.risk.riskLevel === 'High'
                ? 'bg-amber-950/80 border-amber-500/40 text-amber-400'
                : 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400'
            }`}
          >
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-sm text-blue-400">{hotspot.id}</span>
              <span
                className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                  hotspot.status === 'active_fire'
                    ? 'bg-red-600 text-white'
                    : hotspot.status === 'high_risk_anomaly'
                    ? 'bg-amber-500 text-black'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {hotspot.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-200 font-semibold mt-0.5">{hotspot.locationName}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => downloadPDFSummaryReport(hotspot)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-[#0F172A] hover:bg-[#1E293B] border border-[#1E293B] text-xs font-semibold text-slate-200 transition"
            title="Download PDF Dossier"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>PDF Report</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#1E293B] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Scroll Container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Highlights Banner */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#111827] border border-[#1E293B] p-3 rounded-xl text-center">
            <div className="text-[10px] text-slate-400 font-medium mb-0.5">Composite Risk</div>
            <div className="text-xl font-bold font-mono text-red-400">{hotspot.risk.overallScore} / 100</div>
            <div className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{hotspot.risk.riskLevel} Risk</div>
          </div>

          <div className="bg-[#111827] border border-[#1E293B] p-3 rounded-xl text-center">
            <div className="text-[10px] text-slate-400 font-medium mb-0.5">Persistence</div>
            <div className="text-xs font-bold text-blue-400">{hotspot.persistence.pattern}</div>
            <div className="text-[9px] text-slate-400 mt-0.5">{hotspot.persistence.recurrenceCount} Satellite Passes</div>
          </div>
        </div>

        {/* Emergency Dispatch Quick Panel */}
        {(() => {
          const nearestUnit = getNearestEmergencyUnit(lat, lng, contactsList);
          return (
            <div className="bg-red-950/40 border-2 border-red-500/40 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-red-500 animate-pulse" />
                  <h3 className="font-extrabold text-xs text-red-400 uppercase tracking-wide">
                    Nearest Emergency Response Unit
                  </h3>
                </div>
                {nearestUnit && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white font-mono font-bold text-xs">
                    {nearestUnit.distanceKm} km away
                  </span>
                )}
              </div>

              {nearestUnit ? (
                <div className="bg-[#0F172A] border border-[#1E293B] p-3 rounded-lg text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-100">{nearestUnit.name}</p>
                      <p className="text-[11px] text-slate-400">{nearestUnit.organization}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                      {nearestUnit.availability}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-[#1E293B] text-[11px] text-slate-400 font-mono">
                    <span>SMS Contact: {maskPhoneNumber(nearestUnit.phone)}</span>
                    <span>Est. Response: ~{nearestUnit.estimatedResponseTimeMin || 10} min</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Auto-identifying nearest fire command station...</p>
              )}

              {onOpenDispatch && (
                <button
                  onClick={() => onOpenDispatch(hotspot.id)}
                  className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center justify-center space-x-2 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>DISPATCH MULTI-CHANNEL EMERGENCY ALERT</span>
                </button>
              )}
            </div>
          );
        })()}

        {/* SECTION 13 & 5: NASA VIIRS THERMAL ANOMALY TELEMETRY CARD */}
        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-2.5">
            <div className="flex items-center space-x-2">
              <Satellite className="w-4 h-4 text-blue-400" />
              <h3 className="font-bold text-xs text-white uppercase tracking-wide">
                NASA VIIRS Active-Fire Detection
              </h3>
            </div>
            <span className="font-mono text-[11px] font-bold text-slate-400 bg-[#0F172A] border border-[#1E293B] px-2 py-0.5 rounded">
              {hotspot.firms.id}
            </span>
          </div>

          {/* EXACT COORDINATES DISPLAY & COPY BUTTON (Section 5) */}
          <div className="bg-[#0F172A] border border-[#1E293B] p-3 rounded-lg flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">
                NASA Detection Coordinates (VIIRS Pixel Center)
              </span>
              <div className="font-mono font-bold text-sm text-slate-100">
                {lat.toFixed(6)}° N, {lng.toFixed(6)}° E
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </div>
            </div>

            <button
              onClick={handleCopyCoordinates}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition border ${
                isCopiedCoords
                  ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40'
                  : 'bg-[#111827] hover:bg-[#1E293B] text-slate-200 border-[#1E293B]'
              }`}
            >
              {isCopiedCoords ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopiedCoords ? 'Copied!' : 'Copy Coordinates'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div>
              <span className="text-slate-400 text-[10px]">Acquisition Date & Time:</span>
              <div className="font-mono font-semibold text-slate-200 mt-0.5">
                {hotspot.firms.acqDate} {hotspot.firms.acqTime}
              </div>
            </div>
            <div>
              <span className="text-slate-400 text-[10px]">Satellite / Sensor:</span>
              <div className="font-semibold text-slate-200 mt-0.5">{hotspot.firms.satellite}</div>
            </div>
            <div>
              <span className="text-slate-400 text-[10px]">Fire Radiative Power (FRP):</span>
              <div className="font-mono font-bold text-red-400 mt-0.5">{hotspot.firms.frp} MW</div>
            </div>
            <div>
              <span className="text-slate-400 text-[10px]">Satellite Confidence:</span>
              <div className="font-mono font-semibold text-emerald-400 mt-0.5">
                {typeof hotspot.firms.confidence === 'number'
                  ? `${hotspot.firms.confidence}%`
                  : hotspot.firms.confidence === 'h'
                  ? 'High (95%)'
                  : hotspot.firms.confidence === 'n'
                  ? 'Nominal (80%)'
                  : 'Low'}
              </div>
            </div>
            <div>
              <span className="text-slate-400 text-[10px]">Data Source:</span>
              <div className="font-mono text-slate-300 mt-0.5">{hotspot.firms.source}</div>
            </div>
            <div>
              <span className="text-slate-400 text-[10px]">Day / Night Pass:</span>
              <div className="font-semibold text-slate-200 mt-0.5">
                {hotspot.firms.daynight === 'D' ? 'Day Pass' : 'Night Pass'}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 6: NEARBY FACILITY CONTEXT (Strictly Separated from NASA Coordinate) */}
        {hotspot.nearestFacility && (
          <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl space-y-2.5">
            <div className="flex items-center space-x-2 border-b border-[#1E293B] pb-2">
              <Building className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-xs text-white uppercase tracking-wide">
                Nearby OpenStreetMap Infrastructure Context
              </h3>
            </div>

            <div className="bg-[#0F172A] p-3 rounded-lg border border-[#1E293B] text-xs flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-100">{hotspot.nearestFacility.name}</div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">
                  Category: {hotspot.nearestFacility.category}
                </div>
              </div>
              <div className="font-mono font-bold text-slate-200 bg-[#111827] px-2.5 py-1 rounded border border-[#1E293B]">
                {hotspot.nearestFacility.distanceKm} km away
              </div>
            </div>
          </div>
        )}

        {/* Explainable AI Decision Tree (XAI) */}
        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl space-y-3">
          <div className="flex items-center space-x-2 border-b border-[#1E293B] pb-2.5">
            <Cpu className="w-4 h-4 text-blue-400" />
            <h3 className="font-bold text-xs text-white uppercase tracking-wide">
              Explainable AI Risk Breakdown (XAI)
            </h3>
          </div>

          <div className="space-y-2">
            {hotspot.aiBreakdown.whyFactors.map((factor, idx) => (
              <div key={idx} className="bg-[#0F172A] border border-[#1E293B] p-2.5 rounded-lg text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-100">{factor.factor}</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      factor.impact === 'HIGH'
                        ? 'bg-red-950/80 text-red-400 border border-red-500/40'
                        : 'bg-amber-950/80 text-amber-400 border border-amber-500/40'
                    }`}
                  >
                    Weight: {factor.weightPct}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{factor.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Field Notes & Incident Dispatch */}
        <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E293B] pb-2.5">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-400" />
              <h3 className="font-bold text-xs text-white uppercase tracking-wide">
                Field Notes & Incident Dispatch
              </h3>
            </div>
            {isSavedNote && <span className="text-[11px] text-emerald-400 font-semibold">Saved!</span>}
          </div>

          <textarea
            value={analystNoteText}
            onChange={e => setAnalystNoteText(e.target.value)}
            placeholder="Log inspection details or officer notes..."
            rows={2}
            className="w-full bg-[#0F172A] border border-[#1E293B] focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-100 placeholder-slate-500 outline-none"
          />

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveNote}
              className="px-3 py-1.5 rounded-md bg-[#0F172A] border border-[#1E293B] hover:bg-[#1E293B] text-xs font-semibold text-slate-200 transition"
            >
              Save Notes
            </button>

            <button
              onClick={() => onCreateIncident(hotspot)}
              className="flex-1 flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 px-3 rounded-md text-xs transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Escalate to Emergency Incident</span>
            </button>
          </div>
        </div>

        {/* Status Overrides */}
        <div className="pt-1 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'active_fire')}
            className="px-2.5 py-1 rounded bg-red-950/80 hover:bg-red-900/80 text-red-300 border border-red-500/40 transition font-medium"
          >
            Mark Active Fire
          </button>
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'persistent_source')}
            className="px-2.5 py-1 rounded bg-amber-950/80 hover:bg-amber-900/80 text-amber-300 border border-amber-500/40 transition font-medium"
          >
            Mark Persistent Flare
          </button>
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'verified_safe')}
            className="px-2.5 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 transition font-medium"
          >
            Mark Verified Safe
          </button>
        </div>
      </div>
    </div>
  );
};
