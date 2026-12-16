import React, { useState, useEffect } from 'react';
import { AlertNotification, AutoDispatchRecord, RiskLevel } from '../../types';
import {
  Bell,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Mail,
  MessageSquare,
  Send,
  Filter,
  Trash2,
  Clock,
  Radio,
  Smartphone
} from 'lucide-react';

interface AlertsCenterProps {
  alerts: AlertNotification[];
  onMarkRead: (id: string) => void;
  onClearAlerts: () => void;
  onSelectHotspot: (hotspotId: string) => void;
  onOpenDispatch?: (hotspotId: string) => void;
  autoDispatchRecords?: AutoDispatchRecord[];
  onOpenTimeline?: (record: AutoDispatchRecord) => void;
}

export const AlertsCenter: React.FC<AlertsCenterProps> = ({
  alerts,
  onMarkRead,
  onClearAlerts,
  onSelectHotspot,
  onOpenDispatch,
  autoDispatchRecords = [],
  onOpenTimeline,
}) => {
  const [severityFilter, setSeverityFilter] = useState<RiskLevel | 'All'>('All');
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredAlerts = alerts.filter(
    a => severityFilter === 'All' || a.severity === severityFilter
  );

  return (
    <div className="flex-1 bg-[#0B0F17] p-6 overflow-y-auto text-slate-100 font-sans space-y-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1E293B] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-red-500/10 text-red-400 rounded-lg border border-red-500/20">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Alert Operations Center</h1>
              <p className="text-xs text-slate-400">
                Automated multi-channel emergency dispatches (SMS / WhatsApp / Email) for thermal anomalies
              </p>
            </div>
          </div>

          <button
            onClick={onClearAlerts}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md bg-[#111827] hover:bg-[#1E293B] border border-[#1E293B] text-xs font-semibold text-slate-300 transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Clear Read Alerts</span>
          </button>
        </div>

        {/* Severity Filter Tabs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 bg-[#111827] p-1 rounded-lg border border-[#1E293B]">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map(sev => {
              const isActive = severityFilter === sev;
              return (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {sev}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-400">
            Showing <strong>{filteredAlerts.length}</strong> active alerts
          </span>
        </div>

        {/* Alert Feed List */}
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="p-10 text-center bg-[#111827] border border-[#1E293B] rounded-xl text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-white mb-1">No Active Emergency Alerts</h3>
              <p className="text-xs text-slate-400">All thermal telemetry passes are within normal baseline thresholds.</p>
            </div>
          ) : (
            filteredAlerts.map(alert => {
              const isMedium = alert.severity === 'Medium';
              const isHigh = alert.severity === 'High' || alert.severity === 'Critical';

              return (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border transition ${
                    alert.severity === 'Critical'
                      ? 'bg-red-500/5 border-red-500/30'
                      : alert.severity === 'High'
                      ? 'bg-orange-500/5 border-orange-500/30'
                      : isMedium
                      ? 'bg-amber-500/10 border-amber-500/40'
                      : 'bg-[#111827] border-[#1E293B]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3.5">
                      <div
                        className={`p-2 rounded-lg border mt-0.5 ${
                          alert.severity === 'Critical'
                            ? 'bg-red-500/15 text-red-400 border-red-500/30'
                            : alert.severity === 'High'
                            ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        }`}
                      >
                        {isMedium ? <AlertTriangle className="w-5 h-5 text-amber-400" /> : <Flame className="w-5 h-5" />}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                              alert.severity === 'Critical'
                                ? 'bg-red-600 text-white'
                                : alert.severity === 'High'
                                ? 'bg-orange-600 text-white'
                                : 'bg-amber-500 text-black font-extrabold'
                            }`}
                          >
                            {isMedium ? 'MEDIUM RISK WARNING' : `${alert.severity} SEVERITY`}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            {mounted
                              ? new Date(alert.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
                              : alert.timestamp}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-white">{alert.title}</h3>
                        <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                          {alert.message}
                        </p>

                        {/* AUTOMATIC RESPONSE ACTIVATED CARD */}
                        {(() => {
                          const autoRecord = autoDispatchRecords.find(r => r.hotspotId === alert.hotspotId);
                          if (!autoRecord) return null;
                          return (
                            <div className={`mt-3 border p-3.5 rounded-xl space-y-2 text-xs ${
                              isMedium ? 'bg-[#181B13] border-amber-500/40' : 'bg-[#0F172A] border-blue-500/40'
                            }`}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <span className={`w-2 h-2 rounded-full ${isMedium ? 'bg-amber-400' : 'bg-blue-400'} animate-ping`} />
                                  <span className={`font-bold uppercase text-[10px] tracking-wider ${isMedium ? 'text-amber-400' : 'text-blue-400'}`}>
                                    {isMedium ? '⚠️ AUTOMATIC WARNING & MONITORING DISPATCHED' : '🤖 AUTOMATIC RESPONSE ACTIVATED'}
                                  </span>
                                </div>
                                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
                                  {autoRecord.isDemoMode ? '⚪ DEMO — SMS SIMULATED' : '🟢 SENT ✓'}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-slate-300 font-mono pt-1 border-t border-[#1E293B]">
                                <div>
                                  <span className="text-slate-400 font-sans">Assigned Station: </span>
                                  <strong className="text-white font-sans">{autoRecord.primaryStation.name}</strong> ({autoRecord.distanceKm} km)
                                </div>
                                <div>
                                  <span className="text-slate-400 font-sans">SMS Contact: </span>
                                  <strong className="text-cyan-400 font-mono">{autoRecord.maskedPhone}</strong>
                                </div>
                              </div>

                              {autoRecord.isRerouted && (
                                <p className="text-[10px] text-amber-400 font-medium pt-1">
                                  ⚠ Automatic Reroute: Primary station offline — failover unit auto-selected.
                                </p>
                              )}

                              {onOpenTimeline && (
                                <div className="pt-1 flex items-center justify-between border-t border-[#1E293B] text-[10px]">
                                  <span className="text-slate-500 font-sans">
                                    Cellular SMS infrastructure • {isMedium ? 'Monitoring & verification request sent' : 'No recipient mobile data required'}
                                  </span>
                                  <button
                                    onClick={() => onOpenTimeline(autoRecord)}
                                    className="font-bold text-cyan-400 hover:text-cyan-300 underline font-sans flex items-center space-x-1"
                                  >
                                    <span>View Live 9-Step Timeline →</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Automated Dispatches */}
                        <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="font-medium text-slate-300">Automated Dispatches:</span>
                          {alert.dispatches.map((d, idx) => (
                            <div
                              key={idx}
                              className="flex items-center space-x-1.5 bg-[#0B0F17] px-2 py-0.5 rounded border border-[#1E293B] text-[10px]"
                            >
                              {d.channel === 'SMS' && <MessageSquare className="w-3 h-3 text-cyan-400" />}
                              {d.channel === 'WhatsApp' && <Send className="w-3 h-3 text-emerald-400" />}
                              {d.channel === 'Email' && <Mail className="w-3 h-3 text-amber-400" />}
                              <span>{d.channel} ({d.recipient})</span>
                              <span className="text-emerald-400 font-bold ml-0.5">✓</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-end md:items-center space-y-2 md:space-y-0 md:space-x-2">
                      {onOpenDispatch && (
                        <button
                          onClick={() => onOpenDispatch(alert.hotspotId)}
                          className={`px-3.5 py-1.5 rounded-lg text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-xs ${
                            isMedium
                              ? 'bg-amber-600 hover:bg-amber-500'
                              : 'bg-red-600 hover:bg-red-500'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isMedium ? 'SEND VERIFICATION ALERT' : 'SEND EMERGENCY ALERT'}</span>
                        </button>
                      )}
                      <button
                        onClick={() => onSelectHotspot(alert.hotspotId)}
                        className="px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-[#334155] text-slate-200 text-xs font-semibold transition border border-slate-700"
                      >
                        View Map
                      </button>
                      {!alert.read && (
                        <button
                          onClick={() => onMarkRead(alert.id)}
                          className="p-1.5 rounded-lg bg-[#0B0F17] hover:bg-[#1E293B] text-slate-400 hover:text-white border border-[#1E293B] transition"
                          title="Mark as Read"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
