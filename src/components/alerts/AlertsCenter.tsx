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
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans space-y-5">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#292C32] pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[#191B20] text-[#EF4444] rounded-lg border border-[#292C32]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#F5F5F5]">Alert Operations Center</h1>
              <p className="text-xs text-[#9CA3AF]">
                Automated multi-channel emergency dispatches (SMS / WhatsApp / Email) for thermal anomalies
              </p>
            </div>
          </div>

          <button
            onClick={onClearAlerts}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#191B20] hover:bg-[#23262E] border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span>Clear Read Alerts</span>
          </button>
        </div>

        {/* Severity Filter Tabs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 bg-[#191B20] p-1 rounded-lg border border-[#292C32]">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map(sev => {
              const isActive = severityFilter === sev;
              return (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#A52832] text-[#F5F5F5]'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                  }`}
                >
                  {sev}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#9CA3AF]">
            Showing <strong className="text-[#F5F5F5]">{filteredAlerts.length}</strong> active alerts
          </span>
        </div>

        {/* Alert Feed List */}
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="p-10 text-center bg-[#191B20] border border-[#292C32] rounded-xl text-[#9CA3AF]">
              <CheckCircle2 className="w-10 h-10 text-[#22C55E] mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-[#F5F5F5] mb-1">No Active Emergency Alerts</h3>
              <p className="text-xs text-[#9CA3AF]">All thermal telemetry passes are within normal baseline thresholds.</p>
            </div>
          ) : (
            filteredAlerts.map(alert => {
              const isMedium = alert.severity === 'Medium';

              return (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border transition bg-[#191B20] ${
                    alert.severity === 'Critical'
                      ? 'border-[#EF4444]/40'
                      : alert.severity === 'High' || isMedium
                      ? 'border-[#F59E0B]/40'
                      : 'border-[#292C32]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start space-x-3.5">
                      <div
                        className={`p-2 rounded-lg border mt-0.5 ${
                          alert.severity === 'Critical'
                            ? 'bg-[#2B171A] text-[#EF4444] border-[#EF4444]/30'
                            : 'bg-[#2B2114] text-[#F59E0B] border-[#F59E0B]/30'
                        }`}
                      >
                        {isMedium ? <AlertTriangle className="w-5 h-5" /> : <Flame className="w-5 h-5" />}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded uppercase ${
                              alert.severity === 'Critical'
                                ? 'bg-[#EF4444] text-white'
                                : 'bg-[#F59E0B] text-black'
                            }`}
                          >
                            {isMedium ? 'MEDIUM RISK' : `${alert.severity}`}
                          </span>
                          <span className="text-xs font-mono text-[#9CA3AF]">
                            {mounted
                              ? new Date(alert.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
                              : alert.timestamp}
                          </span>
                        </div>

                        <h3 className="text-sm font-semibold text-[#F5F5F5]">{alert.title}</h3>
                        <p className="text-xs text-[#9CA3AF] leading-relaxed max-w-3xl">
                          {alert.message}
                        </p>

                        {(() => {
                          const autoRecord = autoDispatchRecords.find(r => r.hotspotId === alert.hotspotId);
                          if (!autoRecord) return null;
                          return (
                            <div className="mt-3 border border-[#292C32] bg-[#101114] p-3.5 rounded-xl space-y-2 text-xs">
                              <div className="flex items-center justify-between">
                                <span className={`font-medium text-xs ${isMedium ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
                                  {isMedium ? 'Automatic Warning & Monitoring Dispatched' : 'Automatic Response Activated'}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#16291E] text-[#22C55E] border border-[#22C55E]/30 text-[10px] font-mono">
                                  {autoRecord.isDemoMode ? 'DEMO — SMS SIMULATED' : 'SENT'}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-[#9CA3AF] pt-1 border-t border-[#292C32]">
                                <div>
                                  <span>Assigned Station: </span>
                                  <strong className="text-[#F5F5F5]">{autoRecord.primaryStation.name}</strong> ({autoRecord.distanceKm} km)
                                </div>
                                <div>
                                  <span>SMS Contact: </span>
                                  <strong className="text-[#F5F5F5] font-mono">{autoRecord.maskedPhone}</strong>
                                </div>
                              </div>

                              {onOpenTimeline && (
                                <div className="pt-1 flex items-center justify-between border-t border-[#292C32] text-[11px]">
                                  <span className="text-[#9CA3AF]">
                                    Cellular SMS infrastructure
                                  </span>
                                  <button
                                    onClick={() => onOpenTimeline(autoRecord)}
                                    className="font-medium text-[#EF4444] hover:underline"
                                  >
                                    View 9-Step Timeline →
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#9CA3AF]">
                          <span className="font-medium text-[#F5F5F5]">Dispatches:</span>
                          {alert.dispatches.map((d, idx) => (
                            <div
                              key={idx}
                              className="flex items-center space-x-1.5 bg-[#101114] px-2 py-0.5 rounded border border-[#292C32] text-[10px]"
                            >
                              {d.channel === 'SMS' && <MessageSquare className="w-3 h-3 text-[#9CA3AF]" />}
                              {d.channel === 'WhatsApp' && <Send className="w-3 h-3 text-[#22C55E]" />}
                              {d.channel === 'Email' && <Mail className="w-3 h-3 text-[#F59E0B]" />}
                              <span>{d.channel} ({d.recipient})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onOpenDispatch && (
                        <button
                          onClick={() => onOpenDispatch(alert.hotspotId)}
                          className="px-3.5 py-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition flex items-center space-x-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch</span>
                        </button>
                      )}
                      <button
                        onClick={() => onSelectHotspot(alert.hotspotId)}
                        className="px-3 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#F5F5F5] text-xs font-medium transition border border-[#292C32]"
                      >
                        View Map
                      </button>
                      {!alert.read && (
                        <button
                          onClick={() => onMarkRead(alert.id)}
                          className="p-2 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#9CA3AF] hover:text-[#F5F5F5] border border-[#292C32] transition"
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
