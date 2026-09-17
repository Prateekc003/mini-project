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
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8 font-sans">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500/20 text-red-400 rounded-lg border border-red-500/30">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-extrabold tracking-tight">Automatic Emergency Dispatch Timeline</h2>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase">
                  🤖 AUTO ACTIVATED
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Real-Time 9-Step Verification & Cellular SMS Transmission Log
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-900 text-xs max-h-[80vh]">
          {/* Incident Summary Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                  {record.riskLevel} SEVERITY ({record.riskScore}%)
                </span>
                <span className="text-xs font-semibold text-slate-700">{record.locationName}</span>
              </div>
              <p className="text-slate-600 font-medium">
                {record.district}, {record.state} • Coordinates: {record.latitude.toFixed(4)}°N, {record.longitude.toFixed(4)}°E
              </p>
            </div>

            <div className="text-right font-mono bg-white p-2.5 rounded-lg border border-slate-200 shrink-0">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Radiative Power</span>
              <span className="text-sm font-bold text-red-600">{record.frpMw} MW</span>
            </div>
          </div>

          {/* Failover Reroute Alert Notice (if primary station was offline) */}
          {record.isRerouted && record.rerouteReason && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start space-x-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-amber-900">Automatic Reroute Activated:</span>
                <p className="text-amber-800 leading-relaxed mt-0.5">{record.rerouteReason}</p>
              </div>
            </div>
          )}

          {/* Primary & Secondary Responders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Primary Station */}
            <div className="bg-blue-50/80 border-2 border-blue-500/40 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-blue-900 uppercase tracking-wider">
                  Primary Response Unit (Auto-Selected)
                </span>
                <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono font-bold text-[10px]">
                  {record.distanceKm} km away
                </span>
              </div>
              <p className="font-bold text-slate-900 text-xs">{record.primaryStation.name}</p>
              <p className="text-slate-600 text-[11px]">{record.primaryStation.organization}</p>
              <div className="pt-1.5 border-t border-blue-200/60 flex items-center justify-between font-mono text-[11px]">
                <span>SMS Contact: <strong>{record.maskedPhone}</strong></span>
                <span className="text-emerald-700 font-bold font-sans">AVAILABLE</span>
              </div>
            </div>

            {/* Secondary Station */}
            {record.secondaryStation ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Secondary Response Unit (Standby)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-mono font-bold text-[10px]">
                    {record.secondaryDistanceKm || (record.distanceKm + 4.2).toFixed(1)} km
                  </span>
                </div>
                <p className="font-bold text-slate-800 text-xs">{record.secondaryStation.name}</p>
                <p className="text-slate-500 text-[11px]">{record.secondaryStation.organization}</p>
                <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between font-mono text-[11px] text-slate-500">
                  <span>Standby Unit</span>
                  <span>STANDBY</span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-center text-slate-400 text-xs">
                No secondary station required within radius.
              </div>
            )}
          </div>

          {/* Live Step-by-Step Dispatch Timeline */}
          <div className="space-y-2 bg-slate-900 text-white p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-bold uppercase text-[10px] text-slate-400 tracking-wider">
                Live 9-Step Transmission Timeline Log
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">
                {record.isDemoMode ? 'DEMO — SMS SIMULATED' : 'LIVE DISPATCH COMPLETED'}
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {record.timeline.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-xs">
                  <div className="mt-0.5">
                    {step.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-400 shrink-0 animate-spin" />
                    )}
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{step.title}</span>
                      <span className="font-mono text-[10px] text-slate-400">{step.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SMS Text Payload Preview */}
          <div className="space-y-1">
            <span className="block font-bold text-slate-700 uppercase tracking-wider text-[10px]">
              Transmitted Emergency SMS Payload
            </span>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 leading-relaxed">
              {record.smsMessage}
            </div>
          </div>

          {/* Mobile Data Notice */}
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center space-x-2 text-emerald-900 text-xs font-semibold">
            <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Emergency SMS uses cellular SMS infrastructure and does not require mobile data on the recipient's phone.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-slate-400">
            Dispatch Audit Record ID: {record.id}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition"
          >
            Close Timeline
          </button>
        </div>
      </div>
    </div>
  );
};
