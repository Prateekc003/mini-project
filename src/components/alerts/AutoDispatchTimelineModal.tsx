import React from 'react';
import { AutoDispatchRecord } from '../../types';
import {
  Flame,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Clock,
  MapPin,
  Send,
  Smartphone,
  ShieldCheck,
  X,
  TrendingUp,
  Cpu,
  RefreshCw,
  Info
} from 'lucide-react';

interface AutoDispatchTimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: AutoDispatchRecord | null;
}

export const AutoDispatchTimelineModal: React.FC<AutoDispatchTimelineModalProps> = ({
  isOpen,
  onClose,
  record,
}) => {
  if (!isOpen || !record) return null;

  return (
    <div className="fixed inset-0 bg-[#101114]/85 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-[#191B20] border border-[#292C32] w-full max-w-2xl rounded-xl overflow-hidden flex flex-col my-8 font-sans text-[#F5F5F5]">
        {/* Header */}
        <div className="bg-[#111216] px-6 py-4 flex items-center justify-between text-[#F5F5F5] shrink-0 border-b border-[#292C32]">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#2B171A] text-[#EF4444] rounded-lg border border-[#EF4444]/30">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-semibold tracking-tight">Automatic Emergency Dispatch Timeline</h2>
                <span className="px-2 py-0.5 rounded bg-[#16291E] text-[#22C55E] border border-[#22C55E]/30 text-[10px] font-medium uppercase">
                  AUTO ACTIVATED
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Real-Time 9-Step Verification &amp; Cellular SMS Transmission Log
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#23262E] text-[#9CA3AF] hover:text-[#F5F5F5] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-[#F5F5F5] text-xs max-h-[80vh]">
          <div className="bg-[#101114] border border-[#292C32] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded bg-[#EF4444] text-white text-[10px] font-semibold uppercase">
                  {record.riskLevel} SEVERITY ({record.riskScore}%)
                </span>
                <span className="text-xs font-semibold text-[#F5F5F5]">{record.locationName}</span>
              </div>
              <p className="text-[#9CA3AF]">
                {record.district}, {record.state} • Coordinates: {record.latitude.toFixed(4)}°N, {record.longitude.toFixed(4)}°E
              </p>
            </div>

            <div className="text-right font-mono bg-[#191B20] p-2.5 rounded-lg border border-[#292C32] shrink-0">
              <span className="text-[10px] text-[#9CA3AF] block uppercase">Radiative Power</span>
              <span className="text-sm font-bold text-[#EF4444]">{record.frpMw} MW</span>
            </div>
          </div>

          {record.isRerouted && record.rerouteReason && (
            <div className="p-3.5 rounded-xl bg-[#2B2114] border border-[#F59E0B]/30 text-[#F5F5F5] text-xs flex items-start space-x-2.5">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block text-[#F59E0B]">Automatic Reroute Activated</span>
                <p className="text-[#9CA3AF] leading-relaxed mt-0.5">{record.rerouteReason}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-[#101114] border border-[#A52832]/50 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#F5F5F5] uppercase tracking-wider">
                  Primary Response Unit
                </span>
                <span className="px-2 py-0.5 rounded bg-[#A52832] text-[#F5F5F5] font-mono text-[10px]">
                  {record.distanceKm} km away
                </span>
              </div>
              <p className="font-semibold text-[#F5F5F5] text-xs">{record.primaryStation.name}</p>
              <p className="text-[#9CA3AF] text-[11px]">{record.primaryStation.organization}</p>
              <div className="pt-1.5 border-t border-[#292C32] flex items-center justify-between font-mono text-[11px]">
                <span>SMS: <strong className="text-[#F5F5F5]">{record.maskedPhone}</strong></span>
                <span className="text-[#22C55E] font-medium font-sans">AVAILABLE</span>
              </div>
            </div>

            {record.secondaryStation ? (
              <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider">
                    Secondary Response Unit
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#191B20] border border-[#292C32] text-[#9CA3AF] font-mono text-[10px]">
                    {record.secondaryDistanceKm || (record.distanceKm + 4.2).toFixed(1)} km
                  </span>
                </div>
                <p className="font-semibold text-[#F5F5F5] text-xs">{record.secondaryStation.name}</p>
                <p className="text-[#9CA3AF] text-[11px]">{record.secondaryStation.organization}</p>
                <div className="pt-1.5 border-t border-[#292C32] flex items-center justify-between font-mono text-[11px] text-[#9CA3AF]">
                  <span>Standby Unit</span>
                  <span>STANDBY</span>
                </div>
              </div>
            ) : (
              <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 flex items-center justify-center text-[#9CA3AF] text-xs">
                No secondary station required within radius.
              </div>
            )}
          </div>

          <div className="space-y-2 bg-[#101114] text-[#F5F5F5] p-4 rounded-xl border border-[#292C32]">
            <div className="flex items-center justify-between border-b border-[#292C32] pb-2">
              <span className="font-semibold uppercase text-[10px] text-[#9CA3AF] tracking-wider">
                Live 9-Step Transmission Timeline Log
              </span>
              <span className="text-[10px] font-mono text-[#22C55E] font-medium">
                {record.isDemoMode ? 'DEMO — SMS SIMULATED' : 'LIVE DISPATCH COMPLETED'}
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {record.timeline.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-xs">
                  <div className="mt-0.5">
                    {step.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-[#F59E0B] shrink-0 animate-spin" />
                    )}
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#F5F5F5]">{step.title}</span>
                      <span className="font-mono text-[10px] text-[#9CA3AF]">{step.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-[#9CA3AF] leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="block font-medium text-[#9CA3AF] text-[11px]">
              Transmitted Emergency SMS Payload
            </span>
            <div className="p-3 bg-[#101114] border border-[#292C32] rounded-xl font-mono text-xs text-[#F5F5F5] leading-relaxed">
              {record.smsMessage}
            </div>
          </div>
        </div>

        <div className="bg-[#111216] border-t border-[#292C32] px-6 py-3.5 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-[#9CA3AF]">
            Record ID: {record.id}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] font-medium text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
