import React, { useState, useEffect, useMemo } from 'react';
import { AlertNotification, AutoDispatchRecord, Hotspot, RiskLevel } from '../../types';
import {
  Bell,
  AlertTriangle,
  Flame,
  CheckCircle2,
  CheckCheck,
  Mail,
  MessageSquare,
  Send,
  Trash2,
  MapPin,
  Clock,
  Radio,
  Map as MapIcon,
  X,
} from 'lucide-react';

interface AlertsCenterProps {
  alerts: AlertNotification[];
  hotspots?: Hotspot[];
  onMarkRead: (id: string) => void;
  onMarkAllRead?: () => void;
  onClearAlerts: () => void;
  onSelectHotspot: (hotspotId: string) => void;
  onOpenDispatch?: (hotspotId: string) => void;
  autoDispatchRecords?: AutoDispatchRecord[];
  onOpenTimeline?: (record: AutoDispatchRecord) => void;
}

type AlertFilter = 'All' | 'Unread' | RiskLevel;

function getSeverityBadge(severity: RiskLevel) {
  if (severity === 'Critical') {
    return {
      badge: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35',
      iconBox: 'bg-[#2B171A] text-[#EF4444] border-[#EF4444]/30',
      border: 'border-[#EF4444]/35',
    };
  }
  if (severity === 'High') {
    return {
      badge: 'bg-[#F97316]/15 text-[#F97316] border-[#F97316]/35',
      iconBox: 'bg-[#2B1D14] text-[#F97316] border-[#F97316]/30',
      border: 'border-[#F97316]/35',
    };
  }
  if (severity === 'Medium') {
    return {
      badge: 'bg-[#EAB308]/15 text-[#EAB308] border-[#EAB308]/35',
      iconBox: 'bg-[#2B2514] text-[#EAB308] border-[#EAB308]/30',
      border: 'border-[#EAB308]/35',
    };
  }
  return {
    badge: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35',
    iconBox: 'bg-[#16291E] text-[#22C55E] border-[#22C55E]/30',
    border: 'border-[#22C55E]/35',
  };
}

export const AlertsCenter: React.FC<AlertsCenterProps> = ({
  alerts,
  hotspots = [],
  onMarkRead,
  onMarkAllRead,
  onClearAlerts,
  onSelectHotspot,
  onOpenDispatch,
  autoDispatchRecords = [],
  onOpenTimeline,
}) => {
  const [activeFilter, setActiveFilter] = useState<AlertFilter>('All');
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const hotspotMap = useMemo(() => {
    const map = new Map<string, Hotspot>();
    hotspots.forEach(h => map.set(h.id, h));
    return map;
  }, [hotspots]);

  const unreadCount = alerts.filter(a => !a.read).length;
  const readCount = alerts.length - unreadCount;

  const filteredAlerts = useMemo(() => {
    return alerts.filter(a => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Unread') return !a.read;
      return a.severity === activeFilter;
    });
  }, [alerts, activeFilter]);

  const selectedAlert = alerts.find(a => a.id === selectedAlertId) || null;
  const selectedHotspot = selectedAlert ? hotspotMap.get(selectedAlert.hotspotId) : undefined;

  const formatTimestamp = (ts: string) => {
    if (!mounted) return ts;
    try {
      return new Date(ts).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return ts;
    }
  };

  const handleOpenAlert = (alert: AlertNotification) => {
    if (!alert.read) {
      onMarkRead(alert.id);
    }
    setSelectedAlertId(alert.id);
  };

  const filterTabs: Array<{ id: AlertFilter; label: string }> = [
    { id: 'All', label: 'All Alerts' },
    { id: 'Unread', label: `Unread (${unreadCount})` },
    { id: 'Critical', label: 'Critical' },
    { id: 'High', label: 'High' },
    { id: 'Medium', label: 'Medium' },
    { id: 'Low', label: 'Low' },
  ];

  return (
    <div className="flex-1 bg-[#101114] p-5 sm:p-6 overflow-y-auto text-[#F5F5F5] font-sans">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-[#191B20] border border-[#292C32] px-5 py-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#2B171A] text-[#EF4444] rounded-lg border border-[#EF4444]/25">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-[#F5F5F5]">Alerts</h1>
                <span className="text-xs text-[#9CA3AF] tabular-nums">
                  ({unreadCount} unread)
                </span>
              </div>
              <p className="text-xs text-[#9CA3AF]">
                Real-time thermal anomaly alerts and hotspot notifications
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                disabled={unreadCount === 0}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] disabled:opacity-45 disabled:cursor-not-allowed border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
              >
                <CheckCheck className="w-3.5 h-3.5 text-[#22C55E]" />
                <span>Mark All as Read</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClearAlerts}
              disabled={readCount === 0}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] disabled:opacity-45 disabled:cursor-not-allowed border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>Clear Read Alerts</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 bg-[#191B20] p-1 rounded-lg border border-[#292C32]">
            {filterTabs.map(tab => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                    isActive
                      ? 'bg-[#A52832] text-[#F5F5F5]'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#9CA3AF]">
            Showing <strong className="text-[#F5F5F5]">{filteredAlerts.length}</strong> of{' '}
            {alerts.length} alerts
          </span>
        </div>

        {/* Alerts List */}
        {filteredAlerts.length === 0 ? (
          <div className="p-10 text-center bg-[#191B20] border border-[#292C32] rounded-xl text-[#9CA3AF]">
            <CheckCircle2 className="w-9 h-9 text-[#22C55E] mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-[#F5F5F5] mb-1">No Matching Alerts</h3>
            <p className="text-xs text-[#9CA3AF]">
              No alerts match the selected filter criteria.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map(alert => {
              const relatedHotspot = hotspotMap.get(alert.hotspotId);
              const sevStyle = getSeverityBadge(alert.severity);
              const locationText = relatedHotspot
                ? `${relatedHotspot.district}, ${relatedHotspot.state}`
                : 'India Industrial Zone';
              const sourceText = relatedHotspot?.firms?.satellite
                ? `${relatedHotspot.firms.source} (${relatedHotspot.firms.satellite})`
                : relatedHotspot?.firms?.source || 'NASA FIRMS';

              return (
                <div
                  key={alert.id}
                  onClick={() => handleOpenAlert(alert)}
                  className={`p-4 sm:p-5 rounded-xl border transition cursor-pointer bg-[#191B20] hover:border-[#3D424B] ${
                    !alert.read ? sevStyle.border : 'border-[#292C32]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className={`p-2 rounded-lg border shrink-0 mt-0.5 ${sevStyle.iconBox}`}>
                        {alert.severity === 'Critical' || alert.severity === 'High' ? (
                          <Flame className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                      </div>

                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase ${sevStyle.badge}`}
                          >
                            {alert.severity}
                          </span>

                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded border ${
                              alert.read
                                ? 'bg-[#101114] text-[#9CA3AF] border-[#292C32]'
                                : 'bg-[#A52832]/20 text-[#F5F5F5] border-[#A52832]/50'
                            }`}
                          >
                            {alert.read ? 'Read' : 'Unread'}
                          </span>

                          <span className="inline-flex items-center gap-1 text-xs font-mono text-[#9CA3AF]">
                            <Clock className="w-3 h-3" />
                            <span>{formatTimestamp(alert.timestamp)}</span>
                          </span>
                        </div>

                        <h2 className="text-sm font-semibold text-[#F5F5F5] leading-snug">
                          {alert.title}
                        </h2>

                        <p className="text-xs text-[#D1D5DB] leading-relaxed max-w-3xl">
                          {alert.message}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-[11px] text-[#9CA3AF]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#9CA3AF]" />
                            <span className="text-[#F5F5F5]">{locationText}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Radio className="w-3.5 h-3.5 text-[#9CA3AF]" />
                            <span>{sourceText}</span>
                          </span>
                          <span>
                            Hotspot:{' '}
                            <strong className="font-mono text-[#F5F5F5]">{alert.hotspotId}</strong>
                            {relatedHotspot ? ` — ${relatedHotspot.locationName}` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          handleOpenAlert(alert);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition"
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          if (!alert.read) onMarkRead(alert.id);
                          onSelectHotspot(alert.hotspotId);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#F5F5F5] text-xs font-medium border border-[#292C32] transition"
                      >
                        View Map
                      </button>

                      {!alert.read && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onMarkRead(alert.id);
                          }}
                          className="p-1.5 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#9CA3AF] hover:text-[#F5F5F5] border border-[#292C32] transition"
                          title="Mark as Read"
                          aria-label="Mark as Read"
                        >
                          <CheckCircle2 className="w-4 h-4" />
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

      {/* Complete Alert Details Modal */}
      {selectedAlert && (
        <div
          className="fixed inset-0 z-50 bg-[#101114]/80 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedAlertId(null)}
        >
          <div
            className="bg-[#191B20] border border-[#292C32] rounded-xl w-full max-w-2xl p-5 sm:p-6 space-y-5 shadow-2xl my-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#292C32] pb-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#9CA3AF]">{selectedAlert.id}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase ${
                      getSeverityBadge(selectedAlert.severity).badge
                    }`}
                  >
                    {selectedAlert.severity}
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded border bg-[#101114] text-[#9CA3AF] border-[#292C32]">
                    {selectedAlert.read ? 'Read' : 'Unread'}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#F5F5F5]">{selectedAlert.title}</h2>
                <p className="text-xs font-mono text-[#9CA3AF]">
                  {formatTimestamp(selectedAlert.timestamp)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAlertId(null)}
                className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#23262E] transition"
                aria-label="Close alert details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-[#101114] border border-[#292C32] rounded-xl p-4 space-y-2">
                <div className="text-[11px] font-medium text-[#9CA3AF] uppercase tracking-wide">
                  Alert Description
                </div>
                <p className="text-xs text-[#F5F5F5] leading-relaxed">{selectedAlert.message}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 space-y-1.5">
                  <div className="text-[11px] text-[#9CA3AF]">Location &amp; Detection Source</div>
                  <div className="font-medium text-[#F5F5F5]">
                    {selectedHotspot
                      ? `${selectedHotspot.district}, ${selectedHotspot.state}`
                      : 'India Industrial Zone'}
                  </div>
                  <div className="text-[11px] text-[#9CA3AF]">
                    Source:{' '}
                    <span className="text-[#F5F5F5]">
                      {selectedHotspot?.firms?.satellite
                        ? `${selectedHotspot.firms.source} (${selectedHotspot.firms.satellite})`
                        : selectedHotspot?.firms?.source || 'NASA FIRMS'}
                    </span>
                  </div>
                </div>

                <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 space-y-1.5">
                  <div className="text-[11px] text-[#9CA3AF]">Related Hotspot</div>
                  <div className="font-mono font-semibold text-[#F5F5F5]">
                    {selectedAlert.hotspotId}
                  </div>
                  {selectedHotspot ? (
                    <div className="text-[11px] text-[#9CA3AF] space-y-0.5">
                      <div className="text-[#F5F5F5]">{selectedHotspot.locationName}</div>
                      <div>
                        {selectedHotspot.classification} • {selectedHotspot.firms.frp} MW •{' '}
                        <span className="font-mono">
                          {(selectedHotspot.latitude || selectedHotspot.firms.latitude).toFixed(4)}
                          ,{' '}
                          {(selectedHotspot.longitude || selectedHotspot.firms.longitude).toFixed(
                            4
                          )}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-[#9CA3AF]">Linked thermal anomaly record</div>
                  )}
                </div>
              </div>

              {selectedAlert.dispatches.length > 0 && (
                <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 space-y-2">
                  <div className="text-[11px] text-[#9CA3AF] font-medium">
                    Notification Dispatches
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedAlert.dispatches.map((d, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1.5 bg-[#191B20] px-2.5 py-1 rounded border border-[#292C32] text-[11px]"
                      >
                        {d.channel === 'SMS' && <MessageSquare className="w-3 h-3 text-[#9CA3AF]" />}
                        {d.channel === 'WhatsApp' && <Send className="w-3 h-3 text-[#22C55E]" />}
                        {d.channel === 'Email' && <Mail className="w-3 h-3 text-[#EAB308]" />}
                        <span className="text-[#F5F5F5]">
                          {d.channel} ({d.recipient})
                        </span>
                        <span className="text-[#22C55E] font-mono text-[10px]">{d.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(() => {
                const autoRecord = autoDispatchRecords.find(
                  r => r.hotspotId === selectedAlert.hotspotId
                );
                if (!autoRecord) return null;
                return (
                  <div className="bg-[#101114] border border-[#292C32] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="text-[#9CA3AF]">
                      Primary Responder:{' '}
                      <strong className="text-[#F5F5F5]">{autoRecord.primaryStation.name}</strong>{' '}
                      ({autoRecord.distanceKm} km) •{' '}
                      <span className="font-mono">{autoRecord.maskedPhone}</span>
                    </div>
                    {onOpenTimeline && (
                      <button
                        type="button"
                        onClick={() => onOpenTimeline(autoRecord)}
                        className="font-medium text-[#EF4444] hover:underline"
                      >
                        View Dispatch Timeline →
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#292C32]">
              {onOpenDispatch && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAlertId(null);
                    onOpenDispatch(selectedAlert.hotspotId);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Emergency</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedAlertId(null);
                  onSelectHotspot(selectedAlert.hotspotId);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#F5F5F5] text-xs font-medium border border-[#292C32] transition"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>View on Map</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAlertId(null)}
                className="px-3.5 py-2 rounded-lg bg-[#101114] hover:bg-[#23262E] text-[#9CA3AF] hover:text-[#F5F5F5] text-xs font-medium border border-[#292C32] transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
