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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-white border-l border-slate-200 shadow-2xl flex flex-col text-slate-900 overflow-hidden font-sans">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-lg border ${
              hotspot.risk.riskLevel === 'Critical'
                ? 'bg-red-50 border-red-200 text-red-600'
                : hotspot.risk.riskLevel === 'High'
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : 'bg-emerald-50 border-emerald-200 text-emerald-600'
            }`}
          >
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-sm text-blue-600">{hotspot.id}</span>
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
            <p className="text-xs text-slate-700 font-semibold mt-0.5">{hotspot.locationName}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => downloadPDFSummaryReport(hotspot)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition"
            title="Download PDF Dossier"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>PDF Report</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Scroll Container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Highlights Banner */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-center">
            <div className="text-[10px] text-slate-500 font-medium mb-0.5">Composite Risk</div>
            <div className="text-xl font-bold font-mono text-red-600">{hotspot.risk.overallScore} / 100</div>
            <div className="text-[9px] font-bold text-slate-600 uppercase mt-0.5">{hotspot.risk.riskLevel} Risk</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-center">
            <div className="text-[10px] text-slate-500 font-medium mb-0.5">Persistence</div>
            <div className="text-xs font-bold text-blue-600">{hotspot.persistence.pattern}</div>
            <div className="text-[9px] text-slate-500 mt-0.5">{hotspot.persistence.recurrenceCount} Satellite Passes</div>
          </div>
        </div>

        {/* Emergency Dispatch Quick Panel */}
        {(() => {
          const nearestUnit = getNearestEmergencyUnit(lat, lng, contactsList);
          return (
            <div className="bg-red-50/80 border-2 border-red-500/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-red-600 animate-pulse" />
                  <h3 className="font-extrabold text-xs text-red-900 uppercase tracking-wide">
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
                <div className="bg-white border border-red-100 p-3 rounded-lg text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{nearestUnit.name}</p>
                      <p className="text-[11px] text-slate-500">{nearestUnit.organization}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {nearestUnit.availability}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-600 font-mono">
                    <span>SMS Contact: {maskPhoneNumber(nearestUnit.phone)}</span>
                    <span>Est. Response: ~{nearestUnit.estimatedResponseTimeMin || 10} min</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-600">Auto-identifying nearest fire command station...</p>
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
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div className="flex items-center space-x-2">
              <Satellite className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                NASA VIIRS Active-Fire Detection
              </h3>
            </div>
            <span className="font-mono text-[11px] font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded">
              {hotspot.firms.id}
            </span>
          </div>

          {/* EXACT COORDINATES DISPLAY & COPY BUTTON (Section 5) */}
          <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">
                NASA Detection Coordinates (VIIRS Pixel Center)
              </span>
              <div className="font-mono font-bold text-sm text-slate-900">
                {lat.toFixed(6)}° N, {lng.toFixed(6)}° E
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </div>
            </div>

            <button
              onClick={handleCopyCoordinates}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition border ${
                isCopiedCoords
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {isCopiedCoords ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopiedCoords ? 'Copied!' : 'Copy Coordinates'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div>
              <span className="text-slate-500 text-[10px]">Acquisition Date & Time:</span>
              <div className="font-mono font-semibold text-slate-900 mt-0.5">
                {hotspot.firms.acqDate} {hotspot.firms.acqTime}
              </div>
            </div>
            <div>
              <span className="text-slate-500 text-[10px]">Satellite / Sensor:</span>
              <div className="font-semibold text-slate-900 mt-0.5">{hotspot.firms.satellite}</div>
            </div>
            <div>
              <span className="text-slate-500 text-[10px]">Fire Radiative Power (FRP):</span>
              <div className="font-mono font-bold text-red-600 mt-0.5">{hotspot.firms.frp} MW</div>
            </div>
            <div>
              <span className="text-slate-500 text-[10px]">Satellite Confidence:</span>
              <div className="font-mono font-semibold text-emerald-600 mt-0.5">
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
              <span className="text-slate-500 text-[10px]">Data Source:</span>
              <div className="font-mono text-slate-700 mt-0.5">{hotspot.firms.source}</div>
            </div>
            <div>
              <span className="text-slate-500 text-[10px]">Day / Night Pass:</span>
              <div className="font-semibold text-slate-900 mt-0.5">
                {hotspot.firms.daynight === 'D' ? 'Day Pass' : 'Night Pass'}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 6: NEARBY FACILITY CONTEXT (Strictly Separated from NASA Coordinate) */}
        {hotspot.nearestFacility && (
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2.5">
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              <Building className="w-4 h-4 text-cyan-600" />
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                Nearby OpenStreetMap Infrastructure Context
              </h3>
            </div>

            <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900">{hotspot.nearestFacility.name}</div>
                <div className="text-[10px] text-slate-500 uppercase font-semibold">
                  Category: {hotspot.nearestFacility.category}
                </div>
              </div>
              <div className="font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                {hotspot.nearestFacility.distanceKm} km away
              </div>
            </div>
          </div>
        )}

        {/* Explainable AI Decision Tree (XAI) */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-2.5">
            <Cpu className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
              Explainable AI Risk Breakdown (XAI)
            </h3>
          </div>

          <div className="space-y-2">
            {hotspot.aiBreakdown.whyFactors.map((factor, idx) => (
              <div key={idx} className="bg-white border border-slate-200 p-2.5 rounded-lg text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900">{factor.factor}</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      factor.impact === 'HIGH'
                        ? 'bg-red-50 text-red-600 border border-red-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    Weight: {factor.weightPct}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{factor.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Field Notes & Incident Dispatch */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
                Field Notes & Incident Dispatch
              </h3>
            </div>
            {isSavedNote && <span className="text-[11px] text-emerald-600 font-semibold">Saved!</span>}
          </div>

          <textarea
            value={analystNoteText}
            onChange={e => setAnalystNoteText(e.target.value)}
            placeholder="Log inspection details or officer notes..."
            rows={2}
            className="w-full bg-white border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none"
          />

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveNote}
              className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition"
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
            className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition font-medium"
          >
            Mark Active Fire
          </button>
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'persistent_source')}
            className="px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition font-medium"
          >
            Mark Persistent Flare
          </button>
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'verified_safe')}
            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition font-medium"
          >
            Mark Verified Safe
          </button>
        </div>
      </div>
    </div>
  );
};
