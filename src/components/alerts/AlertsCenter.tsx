import React, { useState } from 'react';
import { AlertNotification, RiskLevel } from '../../types';
import {
  Bell,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Mail,
  MessageSquare,
  Send,
  Filter,
  Trash2
} from 'lucide-react';

interface AlertsCenterProps {
  alerts: AlertNotification[];
  onMarkRead: (id: string) => void;
  onClearAlerts: () => void;
  onSelectHotspot: (hotspotId: string) => void;
}

export const AlertsCenter: React.FC<AlertsCenterProps> = ({
  alerts,
  onMarkRead,
  onClearAlerts,
  onSelectHotspot,
}) => {
  const [severityFilter, setSeverityFilter] = useState<RiskLevel | 'All'>('All');

  const filteredAlerts = alerts.filter(
    a => severityFilter === 'All' || a.severity === severityFilter
  );

  return (
    <div className="flex-1 bg-[#070B14] p-6 overflow-y-auto text-slate-100 font-sans space-y-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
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
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md bg-[#111726] hover:bg-[#1A2336] border border-slate-800 text-xs font-semibold text-slate-300 transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Clear Read Alerts</span>
          </button>
        </div>

        {/* Severity Filter Tabs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 bg-[#111726] p-1 rounded-lg border border-slate-800">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map(sev => {
              const isActive = severityFilter === sev;
              return (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    isActive
                      ? 'bg-cyan-500 text-black shadow-sm'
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
            <div className="p-10 text-center bg-[#111726] border border-slate-800 rounded-xl text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-white mb-1">No Active Emergency Alerts</h3>
              <p className="text-xs text-slate-400">All thermal telemetry passes are within normal baseline thresholds.</p>
            </div>
          ) : (
            filteredAlerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition ${
                  alert.severity === 'Critical'
                    ? 'bg-red-500/5 border-red-500/30'
                    : alert.severity === 'High'
                    ? 'bg-orange-500/5 border-orange-500/30'
                    : 'bg-[#111726] border-slate-800/80'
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
                          : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      <Flame className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                            alert.severity === 'Critical'
                              ? 'bg-red-600 text-white'
                              : alert.severity === 'High'
                              ? 'bg-orange-600 text-white'
                              : 'bg-amber-500 text-black'
                          }`}
                        >
                          {alert.severity} SEVERITY
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {new Date(alert.timestamp).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-white">{alert.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                        {alert.message}
                      </p>

                      {/* Automated Dispatches */}
                      <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span className="font-medium text-slate-300">Automated Dispatches:</span>
                        {alert.dispatches.map((d, idx) => (
                          <div
                            key={idx}
                            className="flex items-center space-x-1.5 bg-[#0A0E1A] px-2 py-0.5 rounded border border-slate-800 text-[10px]"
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

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onSelectHotspot(alert.hotspotId)}
                      className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition"
                    >
                      View Map
                    </button>
                    {!alert.read && (
                      <button
                        onClick={() => onMarkRead(alert.id)}
                        className="p-1.5 rounded-md bg-[#0A0E1A] hover:bg-[#1A2336] text-slate-400 hover:text-white border border-slate-800 transition"
                        title="Mark as Read"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
