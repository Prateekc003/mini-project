import React, { useEffect, useState } from 'react';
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
  onSaveAnalystNote?: (id: string, note: string) => void;
  currentUser: UserProfile;
  onOpenDispatch?: (hotspotId: string) => void;
  contactsList?: EmergencyContact[];
}

export const HotspotDetailsPanel: React.FC<HotspotDetailsPanelProps> = ({
  hotspot,
  onClose,
  onUpdateStatus,
  onCreateIncident,
  onSaveAnalystNote,
  currentUser,
  onOpenDispatch,
  contactsList,
}) => {
  const [analystNoteText, setAnalystNoteText] = useState<string>(hotspot?.analystNotes || '');
  const [isSavedNote, setIsSavedNote] = useState<boolean>(false);
  const [isCopiedCoords, setIsCopiedCoords] = useState<boolean>(false);

  useEffect(() => {
    setAnalystNoteText(hotspot?.analystNotes || '');
  }, [hotspot?.id, hotspot?.analystNotes]);

  if (!hotspot) return null;

  const lat = hotspot.latitude || hotspot.firms.latitude;
  const lng = hotspot.longitude || hotspot.firms.longitude;

  const handleSaveNote = () => {
    if (onSaveAnalystNote) {
      onSaveAnalystNote(hotspot.id, analystNoteText);
    } else {
      hotspot.analystNotes = analystNoteText;
    }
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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#111216] border-l border-[#292C32] flex flex-col text-[#F5F5F5] overflow-hidden font-sans shadow-2xl">
      {/* Drawer Header */}
      <div className="p-4 border-b border-[#292C32] bg-[#191B20] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-lg border ${
              hotspot.risk.riskLevel === 'Critical' || hotspot.risk.riskLevel === 'High'
                ? 'bg-[#2B171A] border-[#EF4444]/30 text-[#EF4444]'
                : hotspot.risk.riskLevel === 'Medium'
                ? 'bg-[#2B2114] border-[#F59E0B]/30 text-[#F59E0B]'
                : 'bg-[#16291E] border-[#22C55E]/30 text-[#22C55E]'
            }`}
          >
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-semibold text-sm text-[#F5F5F5]">{hotspot.id}</span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded uppercase ${
                  hotspot.status === 'active_fire'
                    ? 'bg-[#EF4444] text-white'
                    : hotspot.status === 'high_risk_anomaly'
                    ? 'bg-[#F59E0B] text-black'
                    : 'bg-[#22C55E] text-black'
                }`}
              >
                {hotspot.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] mt-0.5">{hotspot.locationName}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => downloadPDFSummaryReport(hotspot)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#101114] hover:bg-[#23262E] border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
            title="Download PDF Dossier"
          >
            <Download className="w-3.5 h-3.5 text-[#A52832]" />
            <span>PDF Report</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#23262E] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Scroll Container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Highlights Banner */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#191B20] border border-[#292C32] p-3.5 rounded-xl text-center">
            <div className="text-[11px] text-[#9CA3AF] mb-0.5">Composite Risk</div>
            <div className="text-xl font-bold font-mono text-[#EF4444]">{hotspot.risk.overallScore} / 100</div>
            <div className="text-[10px] font-medium text-[#9CA3AF] uppercase mt-0.5">{hotspot.risk.riskLevel} Risk</div>
          </div>

          <div className="bg-[#191B20] border border-[#292C32] p-3.5 rounded-xl text-center">
            <div className="text-[11px] text-[#9CA3AF] mb-0.5">Persistence</div>
            <div className="text-sm font-semibold text-[#F5F5F5]">{hotspot.persistence.pattern}</div>
            <div className="text-[10px] text-[#9CA3AF] mt-0.5">{hotspot.persistence.recurrenceCount} Satellite Passes</div>
          </div>
        </div>

        {/* Emergency Dispatch Quick Panel */}
        {(() => {
          const nearestUnit = getNearestEmergencyUnit(lat, lng, contactsList);
          return (
            <div className="bg-[#191B20] border border-[#A52832]/40 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-[#EF4444]" />
                  <h3 className="font-semibold text-xs text-[#F5F5F5]">
                    Nearest Emergency Response Unit
                  </h3>
                </div>
                {nearestUnit && (
                  <span className="px-2 py-0.5 rounded bg-[#A52832] text-[#F5F5F5] font-mono font-medium text-xs">
                    {nearestUnit.distanceKm} km away
                  </span>
                )}
              </div>

              {nearestUnit ? (
                <div className="bg-[#101114] border border-[#292C32] p-3 rounded-lg text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#F5F5F5]">{nearestUnit.name}</p>
                      <p className="text-[11px] text-[#9CA3AF]">{nearestUnit.organization}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-[#16291E] text-[#22C55E] border border-[#22C55E]/30 text-[10px] font-medium">
                      {nearestUnit.availability}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 border-t border-[#292C32] text-[11px] text-[#9CA3AF] font-mono">
                    <span>SMS: {maskPhoneNumber(nearestUnit.phone)}</span>
                    <span>Est. Response: ~{nearestUnit.estimatedResponseTimeMin || 10} min</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#9CA3AF]">Auto-identifying nearest fire command station...</p>
              )}

              {onOpenDispatch && (
                <button
                  onClick={() => onOpenDispatch(hotspot.id)}
                  className="w-full py-2.5 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition flex items-center justify-center space-x-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Emergency Alert</span>
                </button>
              )}
            </div>
          );
        })()}

        {/* NASA VIIRS THERMAL ANOMALY TELEMETRY CARD */}
        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#292C32] pb-2.5">
            <div className="flex items-center space-x-2">
              <Satellite className="w-4 h-4 text-[#A52832]" />
              <h3 className="font-semibold text-xs text-[#F5F5F5]">
                NASA VIIRS Telemetry
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#9CA3AF] bg-[#101114] border border-[#292C32] px-2 py-0.5 rounded">
              {hotspot.firms.id}
            </span>
          </div>

          <div className="bg-[#101114] border border-[#292C32] p-3 rounded-lg flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-[#9CA3AF] block">
                Coordinates (VIIRS Pixel Center)
              </span>
              <div className="font-mono font-semibold text-sm text-[#F5F5F5]">
                {lat.toFixed(6)}° N, {lng.toFixed(6)}° E
              </div>
            </div>

            <button
              onClick={handleCopyCoordinates}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
                isCopiedCoords
                  ? 'bg-[#16291E] text-[#22C55E] border-[#22C55E]/30'
                  : 'bg-[#191B20] hover:bg-[#23262E] text-[#F5F5F5] border-[#292C32]'
              }`}
            >
              {isCopiedCoords ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopiedCoords ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div>
              <span className="text-[#9CA3AF] text-[11px]">Acquisition Date &amp; Time</span>
              <div className="font-mono font-medium text-[#F5F5F5] mt-0.5">
                {hotspot.firms.acqDate} {hotspot.firms.acqTime}
              </div>
            </div>
            <div>
              <span className="text-[#9CA3AF] text-[11px]">Satellite / Sensor</span>
              <div className="font-medium text-[#F5F5F5] mt-0.5">{hotspot.firms.satellite}</div>
            </div>
            <div>
              <span className="text-[#9CA3AF] text-[11px]">Fire Radiative Power (FRP)</span>
              <div className="font-mono font-semibold text-[#EF4444] mt-0.5">{hotspot.firms.frp} MW</div>
            </div>
            <div>
              <span className="text-[#9CA3AF] text-[11px]">Satellite Confidence</span>
              <div className="font-mono font-medium text-[#22C55E] mt-0.5">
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
              <span className="text-[#9CA3AF] text-[11px]">Data Source</span>
              <div className="font-mono text-[#F5F5F5] mt-0.5">{hotspot.firms.source}</div>
            </div>
            <div>
              <span className="text-[#9CA3AF] text-[11px]">Day / Night Pass</span>
              <div className="font-medium text-[#F5F5F5] mt-0.5">
                {hotspot.firms.daynight === 'D' ? 'Day Pass' : 'Night Pass'}
              </div>
            </div>
          </div>
        </div>

        {/* NEARBY FACILITY CONTEXT */}
        {hotspot.nearestFacility && (
          <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl space-y-2.5">
            <div className="flex items-center space-x-2 border-b border-[#292C32] pb-2">
              <Building className="w-4 h-4 text-[#9CA3AF]" />
              <h3 className="font-semibold text-xs text-[#F5F5F5]">
                Nearby OpenStreetMap Infrastructure
              </h3>
            </div>

            <div className="bg-[#101114] p-3 rounded-lg border border-[#292C32] text-xs flex items-center justify-between">
              <div>
                <div className="font-medium text-[#F5F5F5]">{hotspot.nearestFacility.name}</div>
                <div className="text-[11px] text-[#9CA3AF] capitalize">
                  Category: {hotspot.nearestFacility.category}
                </div>
              </div>
              <div className="font-mono font-medium text-[#F5F5F5] bg-[#191B20] px-2.5 py-1 rounded border border-[#292C32]">
                {hotspot.nearestFacility.distanceKm} km away
              </div>
            </div>
          </div>
        )}

        {/* Explainable AI Decision Tree (XAI) */}
        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl space-y-3">
          <div className="flex items-center space-x-2 border-b border-[#292C32] pb-2.5">
            <Cpu className="w-4 h-4 text-[#A52832]" />
            <h3 className="font-semibold text-xs text-[#F5F5F5]">
              Explainable AI Risk Breakdown
            </h3>
          </div>

          <div className="space-y-2">
            {hotspot.aiBreakdown.whyFactors.map((factor, idx) => (
              <div key={idx} className="bg-[#101114] border border-[#292C32] p-3 rounded-lg text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-[#F5F5F5]">{factor.factor}</span>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                      factor.impact === 'HIGH'
                        ? 'bg-[#EF4444]/15 text-[#EF4444]'
                        : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                    }`}
                  >
                    Weight: {factor.weightPct}%
                  </span>
                </div>
                <p className="text-[11px] text-[#9CA3AF] leading-relaxed">{factor.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Field Notes & Incident Dispatch */}
        <div className="bg-[#191B20] border border-[#292C32] p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between border-b border-[#292C32] pb-2.5">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-[#9CA3AF]" />
              <h3 className="font-semibold text-xs text-[#F5F5F5]">
                Field Notes &amp; Escalation
              </h3>
            </div>
            {isSavedNote && <span className="text-[11px] text-[#22C55E] font-medium">Saved</span>}
          </div>

          <textarea
            value={analystNoteText}
            onChange={e => setAnalystNoteText(e.target.value)}
            placeholder="Log inspection details or officer notes..."
            rows={2}
            className="w-full bg-[#101114] border border-[#292C32] focus:border-[#A52832] rounded-lg p-2.5 text-xs text-[#F5F5F5] placeholder-[#9CA3AF] outline-none"
          />

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveNote}
              className="px-3.5 py-2 rounded-lg bg-[#101114] border border-[#292C32] hover:bg-[#23262E] text-xs font-medium text-[#F5F5F5] transition"
            >
              Save Notes
            </button>

            <button
              onClick={() => onCreateIncident(hotspot)}
              className="flex-1 flex items-center justify-center space-x-1.5 bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium py-2 px-3 rounded-lg text-xs transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Escalate to Incident</span>
            </button>
          </div>
        </div>

        {/* Status Overrides */}
        <div className="pt-1 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'active_fire')}
            className="px-3 py-1.5 rounded-lg bg-[#2B171A] hover:bg-[#3A1E22] text-[#EF4444] border border-[#EF4444]/30 transition font-medium"
          >
            Mark Active Fire
          </button>
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'persistent_source')}
            className="px-3 py-1.5 rounded-lg bg-[#2B2114] hover:bg-[#3A2C1A] text-[#F59E0B] border border-[#F59E0B]/30 transition font-medium"
          >
            Mark Persistent Flare
          </button>
          <button
            onClick={() => onUpdateStatus(hotspot.id, 'verified_safe')}
            className="px-3 py-1.5 rounded-lg bg-[#16291E] hover:bg-[#1E3829] text-[#22C55E] border border-[#22C55E]/30 transition font-medium"
          >
            Mark Verified Safe
          </button>
        </div>
      </div>
    </div>
  );
};
