import React, { useState, useEffect } from 'react';
import { DispatchChannel, DispatchRecord, EmergencyContact, Hotspot, Incident } from '../../types';
import { findNearestEmergencyContacts } from '../../services/emergencyContactService';
import { formatEmergencyAlertMessage, sendEmergencyDispatch } from '../../services/dispatchService';
import {
  Send,
  AlertTriangle,
  Flame,
  PhoneCall,
  MessageSquare,
  Mail,
  CheckCircle2,
  XCircle,
  Radio,
  Clock,
  MapPin,
  ShieldCheck,
  Zap,
  Info,
  X,
  Smartphone
} from 'lucide-react';

interface EmergencyDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  hotspot?: Hotspot | null;
  incident?: Incident | null;
  contactsList?: EmergencyContact[];
  onDispatchComplete?: (records: DispatchRecord[]) => void;
}

export const EmergencyDispatchModal: React.FC<EmergencyDispatchModalProps> = ({
  isOpen,
  onClose,
  hotspot,
  incident,
  contactsList = [],
  onDispatchComplete,
}) => {
  const [selectedChannels, setSelectedChannels] = useState<{
    sms: boolean;
    whatsapp: boolean;
    email: boolean;
  }>({
    sms: true,
    whatsapp: true,
    email: true,
  });

  const [nearestContacts, setNearestContacts] = useState<EmergencyContact[]>([]);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [customText, setCustomText] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [dispatchResults, setDispatchResults] = useState<DispatchRecord[] | null>(null);
  const [isDemoModeResult, setIsDemoModeResult] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const targetLat = hotspot ? hotspot.latitude : incident ? 21.115 : 21.115;
  const targetLng = hotspot ? hotspot.longitude : incident ? 72.642 : 72.642;
  const locationName = hotspot
    ? hotspot.locationName
    : incident
    ? `${incident.district} Emergency Zone`
    : 'Hazira GIDC';
  const district = hotspot ? hotspot.district : incident ? incident.district : 'Surat';
  const state = hotspot ? hotspot.state : incident ? incident.state : 'Gujarat';
  const frpMw = hotspot ? hotspot.firms.frp : 245.5;
  const riskLevel = hotspot ? hotspot.risk.riskLevel : incident ? incident.priority : 'Critical';
  const classification = hotspot ? hotspot.classification : 'Industrial Fire';

  useEffect(() => {
    if (isOpen) {
      const nearest = findNearestEmergencyContacts(targetLat, targetLng, contactsList, 5);
      setNearestContacts(nearest);
      if (nearest.length > 0) {
        setSelectedContactIds([nearest[0].id]);
      }
      setDispatchResults(null);
      setStatusMessage('');
      setCustomText(
        formatEmergencyAlertMessage({
          id: hotspot?.id || incident?.id || 'ALT-EMG',
          latitude: targetLat,
          longitude: targetLng,
          locationName,
          district,
          state,
          frpMw,
          riskLevel,
          classification,
        })
      );
    }
  }, [isOpen, targetLat, targetLng, hotspot, incident, contactsList]);

  if (!isOpen) return null;

  const nearestUnit = nearestContacts.length > 0 ? nearestContacts[0] : null;

  const toggleContactSelect = (id: string) => {
    setSelectedContactIds(prev =>
      prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
    );
  };

  const handleExecuteDispatch = async () => {
    const activeChannels: DispatchChannel[] = [];
    if (selectedChannels.sms) activeChannels.push('SMS');
    if (selectedChannels.whatsapp) activeChannels.push('WhatsApp');
    if (selectedChannels.email) activeChannels.push('Email');

    if (activeChannels.length === 0) {
      setStatusMessage('Please select at least one dispatch channel (SMS, WhatsApp, or Email).');
      return;
    }

    if (selectedContactIds.length === 0) {
      setStatusMessage('Please select at least one recipient contact.');
      return;
    }

    setIsSending(true);
    setStatusMessage('');

    const res = await sendEmergencyDispatch({
      hotspotId: hotspot?.id,
      incidentId: incident?.id,
      latitude: targetLat,
      longitude: targetLng,
      locationName,
      district,
      state,
      frpMw,
      riskLevel,
      classification,
      contactIds: selectedContactIds,
      channels: activeChannels,
      customMessage: customText,
    });

    setIsSending(false);
    setDispatchResults(res.dispatches);
    setIsDemoModeResult(res.isDemoMode);
    setStatusMessage(res.message);

    if (onDispatchComplete && res.dispatches.length > 0) {
      onDispatchComplete(res.dispatches);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0F172A] border border-[#1E293B] w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="bg-red-600 px-6 py-4 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Flame className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">Intelligent Multi-Channel Emergency Dispatch</h2>
              <p className="text-xs text-red-100 font-medium">
                Offline SMS Fallback + WhatsApp + Email Telecommunications Gateway
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 max-h-[80vh] text-slate-100 text-sm">
          {/* Incident / Hotspot Overview Card */}
          <div className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded bg-red-600 text-white text-xs font-bold uppercase">
                  {riskLevel} SEVERITY
                </span>
                <span className="text-xs font-semibold text-slate-300">{classification}</span>
              </div>
              <h3 className="font-bold text-white text-base">{locationName}</h3>
              <div className="flex items-center space-x-4 text-xs text-slate-400 pt-0.5">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>{district}, {state}</span>
                </span>
                <span className="font-mono text-slate-400">
                  ({targetLat.toFixed(4)}°N, {targetLng.toFixed(4)}°E)
                </span>
                <span className="font-bold text-amber-400">{frpMw} MW FRP</span>
              </div>
            </div>

            <div className="bg-[#0B0F17] border border-[#1E293B] p-3 rounded-lg flex items-center space-x-3 shrink-0">
              <Radio className="w-5 h-5 text-emerald-400 animate-ping" />
              <div>
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">GIS Telemetry</p>
                <p className="text-xs font-bold text-slate-200">Auto-Matched Responders</p>
              </div>
            </div>
          </div>

          {/* 1. Primary Highlight: Nearest Emergency Response Unit */}
          {nearestUnit && (
            <div className="bg-blue-950/40 border-2 border-blue-500/40 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-300">
                    Nearest Emergency Response Unit (Haversine Formula)
                  </h4>
                </div>
                <span className="px-2.5 py-1 bg-blue-600 text-white text-xs font-bold rounded-full shadow-2xs">
                  {nearestUnit.distanceKm} km away
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-[#0B0F17] p-3 rounded-lg border border-blue-900/50">
                <div>
                  <p className="font-bold text-white text-sm">{nearestUnit.name}</p>
                  <p className="text-slate-300 font-medium">{nearestUnit.organization}</p>
                  <p className="text-slate-400 mt-1">{nearestUnit.district}, {nearestUnit.state}</p>
                </div>

                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex items-center justify-between border-b border-[#1E293B] pb-1">
                    <span className="text-slate-400 font-sans">Availability:</span>
                    <span className="px-2 py-0.5 bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-bold rounded">
                      {nearestUnit.availability}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#1E293B] pb-1">
                    <span className="text-slate-400 font-sans">Est. Response Time:</span>
                    <span className="font-bold text-blue-400 font-sans">
                      ~{nearestUnit.estimatedResponseTimeMin || 10} mins
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-slate-400 font-sans">Channels:</span>
                    <span className="text-slate-200 font-bold font-sans">SMS • WhatsApp • Email</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Recipient Selection List */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Select Emergency Recipients ({selectedContactIds.length} Selected)
            </label>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {nearestContacts.map(contact => {
                const isSelected = selectedContactIds.includes(contact.id);
                return (
                  <div
                    key={contact.id}
                    onClick={() => toggleContactSelect(contact.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-950/50 border-blue-500 shadow-2xs'
                        : 'bg-[#111827] border-[#1E293B] hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="w-4 h-4 text-blue-600 rounded border-slate-600 bg-[#0B0F17] focus:ring-blue-500 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-bold text-white text-xs">{contact.name}</p>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#1E293B] text-slate-300 font-medium">
                            {contact.contactType.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {contact.organization} • {contact.phone}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-blue-400 font-mono">
                        {contact.distanceKm} km
                      </span>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {contact.district}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Multi-Channel Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Select Telecommunication Channels
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Channel 1: Normal SMS */}
              <div
                onClick={() =>
                  setSelectedChannels(prev => ({ ...prev, sms: !prev.sms }))
                }
                className={`p-3 rounded-xl border cursor-pointer transition relative space-y-2 ${
                  selectedChannels.sms
                    ? 'bg-emerald-950/40 border-emerald-500/60 text-slate-100'
                    : 'bg-[#111827] border-[#1E293B] text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-xs text-white">Normal SMS</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedChannels.sms}
                    onChange={() => {}}
                    className="w-4 h-4 text-emerald-600 rounded border-slate-600 bg-[#0B0F17] cursor-pointer"
                  />
                </div>
                <div className="bg-[#0B0F17] border border-emerald-900/50 text-emerald-300 text-[10px] p-2 rounded-md font-semibold leading-snug">
                  ⚡ OFFLINE / MOBILE DATA INDEPENDENT
                  <p className="text-[9px] font-normal text-emerald-400 mt-0.5">
                    Prioritized fallback channel. Delivered via cellular signaling even if recipient has NO internet data.
                  </p>
                </div>
              </div>

              {/* Channel 2: WhatsApp */}
              <div
                onClick={() =>
                  setSelectedChannels(prev => ({ ...prev, whatsapp: !prev.whatsapp }))
                }
                className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                  selectedChannels.whatsapp
                    ? 'bg-green-950/40 border-green-500/60 text-slate-100'
                    : 'bg-[#111827] border-[#1E293B] text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-green-400" />
                    <span className="font-bold text-xs text-white">WhatsApp Alert</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedChannels.whatsapp}
                    onChange={() => {}}
                    className="w-4 h-4 text-green-600 rounded border-slate-600 bg-[#0B0F17] cursor-pointer"
                  />
                </div>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Rich multimedia emergency dispatch payload sent to WhatsApp Business contact group.
                </p>
              </div>

              {/* Channel 3: Email */}
              <div
                onClick={() =>
                  setSelectedChannels(prev => ({ ...prev, email: !prev.email }))
                }
                className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                  selectedChannels.email
                    ? 'bg-amber-950/40 border-amber-500/60 text-slate-100'
                    : 'bg-[#111827] border-[#1E293B] text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-xs text-white">Email Dispatch</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedChannels.email}
                    onChange={() => {}}
                    className="w-4 h-4 text-amber-600 rounded border-slate-600 bg-[#0B0F17] cursor-pointer"
                  />
                </div>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                  Official disaster response report & telemetry PDF link emailed to District Collectorate.
                </p>
              </div>
            </div>
          </div>

          {/* 4. Message Payload Customizer */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Emergency Message Payload Preview
            </label>
            <textarea
              value={customText}
              onChange={e => setCustomText(e.target.value)}
              rows={4}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* Status Alert Banner */}
          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-blue-950/60 border border-blue-800/60 text-blue-200 text-xs flex items-center justify-between font-medium">
              <div className="flex items-center space-x-2">
                <Info className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{statusMessage}</span>
              </div>
              {isDemoModeResult && (
                <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-700/60 text-amber-300 text-[10px] font-bold">
                  DEMO MODE — SMS NOT ACTUALLY SENT
                </span>
              )}
            </div>
          )}

          {/* Dispatch Results Channel Status Badges */}
          {dispatchResults && dispatchResults.length > 0 && (
            <div className="space-y-2 bg-[#0B0F17] text-white p-4 rounded-xl border border-[#1E293B]">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-2">
                <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Live Dispatch Execution Status Log
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {dispatchResults.length} channel transmissions
                </span>
              </div>

              <div className="space-y-2 max-h-36 overflow-y-auto">
                {dispatchResults.map((rec, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs p-2 rounded bg-[#111827] border border-[#1E293B]"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-200">{rec.recipientName}</span>
                      <span className="text-[10px] text-slate-400">({rec.channel})</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-[11px] text-slate-400">{rec.destination}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rec.status === 'SENT'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : rec.status === 'QUEUED'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}
                      >
                        ● {rec.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#0D1322] border-t border-[#1E293B] px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2 text-xs text-slate-400 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted Telecommunications Protocol</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-[#334155] border border-slate-700 text-xs font-semibold text-slate-200 transition"
            >
              Cancel
            </button>

            <button
              onClick={handleExecuteDispatch}
              disabled={isSending}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center space-x-2 shadow-md hover:shadow-lg disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSending ? 'Transmitting Dispatches...' : 'DISPATCH MULTI-CHANNEL ALERT'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
