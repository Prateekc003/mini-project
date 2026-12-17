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
    <div className="fixed inset-0 bg-[#101114]/85 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-[#191B20] border border-[#292C32] w-full max-w-3xl rounded-xl overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="bg-[#A52832] px-6 py-4 flex items-center justify-between text-[#F5F5F5] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-black/20 rounded-lg">
              <Flame className="w-5 h-5 text-[#F5F5F5]" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight">Emergency Dispatch</h2>
              <p className="text-xs text-[#F5F5F5]/80">
                SMS, WhatsApp &amp; Email Telecommunications Gateway
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/20 text-[#F5F5F5] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 max-h-[80vh] text-[#F5F5F5] text-sm">
          {/* Incident / Hotspot Overview Card */}
          <div className="bg-[#101114] border border-[#292C32] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded bg-[#EF4444] text-white text-[10px] font-semibold uppercase">
                  {riskLevel}
                </span>
                <span className="text-xs font-medium text-[#9CA3AF]">{classification}</span>
              </div>
              <h3 className="font-semibold text-[#F5F5F5] text-base">{locationName}</h3>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#9CA3AF] pt-0.5">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-[#EF4444]" />
                  <span>{district}, {state}</span>
                </span>
                <span className="font-mono">
                  ({targetLat.toFixed(4)}°N, {targetLng.toFixed(4)}°E)
                </span>
                <span className="font-semibold text-[#F59E0B]">{frpMw} MW FRP</span>
              </div>
            </div>

            <div className="bg-[#191B20] border border-[#292C32] p-3 rounded-lg flex items-center space-x-3 shrink-0">
              <Radio className="w-4 h-4 text-[#22C55E]" />
              <div>
                <p className="text-[10px] uppercase tracking-wider font-medium text-[#9CA3AF]">GIS Telemetry</p>
                <p className="text-xs font-medium text-[#F5F5F5]">Auto-Matched Responders</p>
              </div>
            </div>
          </div>

          {/* Nearest Emergency Response Unit */}
          {nearestUnit && (
            <div className="bg-[#101114] border border-[#A52832]/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5]">
                  Nearest Emergency Response Unit
                </h4>
                <span className="px-2.5 py-0.5 bg-[#A52832] text-[#F5F5F5] text-xs font-medium rounded-md">
                  {nearestUnit.distanceKm} km away
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-[#191B20] p-3 rounded-lg border border-[#292C32]">
                <div>
                  <p className="font-semibold text-[#F5F5F5] text-sm">{nearestUnit.name}</p>
                  <p className="text-[#9CA3AF]">{nearestUnit.organization}</p>
                  <p className="text-[#9CA3AF] mt-1">{nearestUnit.district}, {nearestUnit.state}</p>
                </div>

                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex items-center justify-between border-b border-[#292C32] pb-1">
                    <span className="text-[#9CA3AF] font-sans">Availability</span>
                    <span className="px-2 py-0.5 bg-[#16291E] text-[#22C55E] border border-[#22C55E]/30 font-medium rounded">
                      {nearestUnit.availability}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#292C32] pb-1">
                    <span className="text-[#9CA3AF] font-sans">Est. Response</span>
                    <span className="font-medium text-[#F5F5F5] font-sans">
                      ~{nearestUnit.estimatedResponseTimeMin || 10} mins
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[#9CA3AF] font-sans">Channels</span>
                    <span className="text-[#F5F5F5] font-sans">SMS • WhatsApp • Email</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recipient Selection List */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#9CA3AF]">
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
                        ? 'bg-[#2B171A]/50 border-[#A52832]'
                        : 'bg-[#101114] border-[#292C32] hover:border-[#3D424B]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="w-4 h-4 accent-[#A52832] rounded cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-semibold text-[#F5F5F5] text-xs">{contact.name}</p>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#191B20] border border-[#292C32] text-[#9CA3AF]">
                            {contact.contactType.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-[#9CA3AF]">
                          {contact.organization} • {contact.phone}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-semibold text-[#F5F5F5] font-mono">
                        {contact.distanceKm} km
                      </span>
                      <p className="text-[10px] text-[#9CA3AF]">
                        {contact.district}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Multi-Channel Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#9CA3AF]">
              Select Telecommunication Channels
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div
                onClick={() =>
                  setSelectedChannels(prev => ({ ...prev, sms: !prev.sms }))
                }
                className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                  selectedChannels.sms
                    ? 'bg-[#16291E]/50 border-[#22C55E]/50 text-[#F5F5F5]'
                    : 'bg-[#101114] border-[#292C32] text-[#9CA3AF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Smartphone className="w-4 h-4 text-[#22C55E]" />
                    <span className="font-medium text-xs text-[#F5F5F5]">Normal SMS</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedChannels.sms}
                    onChange={() => {}}
                    className="w-4 h-4 accent-[#22C55E] rounded cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                  Cellular SMS fallback independent of mobile internet data.
                </p>
              </div>

              <div
                onClick={() =>
                  setSelectedChannels(prev => ({ ...prev, whatsapp: !prev.whatsapp }))
                }
                className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                  selectedChannels.whatsapp
                    ? 'bg-[#16291E]/50 border-[#22C55E]/50 text-[#F5F5F5]'
                    : 'bg-[#101114] border-[#292C32] text-[#9CA3AF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-[#22C55E]" />
                    <span className="font-medium text-xs text-[#F5F5F5]">WhatsApp Alert</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedChannels.whatsapp}
                    onChange={() => {}}
                    className="w-4 h-4 accent-[#22C55E] rounded cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                  Multimedia dispatch payload sent to WhatsApp response group.
                </p>
              </div>

              <div
                onClick={() =>
                  setSelectedChannels(prev => ({ ...prev, email: !prev.email }))
                }
                className={`p-3 rounded-xl border cursor-pointer transition space-y-2 ${
                  selectedChannels.email
                    ? 'bg-[#2B2114]/60 border-[#F59E0B]/50 text-[#F5F5F5]'
                    : 'bg-[#101114] border-[#292C32] text-[#9CA3AF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-[#F59E0B]" />
                    <span className="font-medium text-xs text-[#F5F5F5]">Email Dispatch</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedChannels.email}
                    onChange={() => {}}
                    className="w-4 h-4 accent-[#F59E0B] rounded cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                  Official telemetry summary sent to district control desk.
                </p>
              </div>
            </div>
          </div>

          {/* Message Payload Customizer */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#9CA3AF]">
              Emergency Message Payload Preview
            </label>
            <textarea
              value={customText}
              onChange={e => setCustomText(e.target.value)}
              rows={4}
              className="w-full bg-[#101114] border border-[#292C32] rounded-xl p-3 text-xs font-mono text-[#F5F5F5] focus:outline-none focus:border-[#A52832] transition"
            />
          </div>

          {/* Status Alert Banner */}
          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-[#101114] border border-[#292C32] text-[#F5F5F5] text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Info className="w-4 h-4 text-[#A52832] shrink-0" />
                <span>{statusMessage}</span>
              </div>
              {isDemoModeResult && (
                <span className="px-2 py-0.5 rounded bg-[#2B2114] border border-[#F59E0B]/30 text-[#F59E0B] text-[10px] font-medium">
                  DEMO MODE
                </span>
              )}
            </div>
          )}

          {/* Dispatch Results Channel Status Badges */}
          {dispatchResults && dispatchResults.length > 0 && (
            <div className="space-y-2 bg-[#101114] text-[#F5F5F5] p-4 rounded-xl border border-[#292C32]">
              <div className="flex items-center justify-between border-b border-[#292C32] pb-2">
                <span className="text-xs font-medium text-[#9CA3AF]">
                  Dispatch Execution Status
                </span>
                <span className="text-[10px] text-[#9CA3AF] font-mono">
                  {dispatchResults.length} transmissions
                </span>
              </div>

              <div className="space-y-2 max-h-36 overflow-y-auto">
                {dispatchResults.map((rec, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#191B20] border border-[#292C32]"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-[#F5F5F5]">{rec.recipientName}</span>
                      <span className="text-[10px] text-[#9CA3AF]">({rec.channel})</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-[11px] text-[#9CA3AF]">{rec.destination}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          rec.status === 'SENT'
                            ? 'bg-[#16291E] text-[#22C55E]'
                            : rec.status === 'QUEUED'
                            ? 'bg-[#2B2114] text-[#F59E0B]'
                            : 'bg-[#2B171A] text-[#EF4444]'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#111216] border-t border-[#292C32] px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2 text-xs text-[#9CA3AF]">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <span>Encrypted Dispatch Protocol</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#191B20] hover:bg-[#23262E] border border-[#292C32] text-xs font-medium text-[#F5F5F5] transition"
            >
              Cancel
            </button>

            <button
              onClick={handleExecuteDispatch}
              disabled={isSending}
              className="px-5 py-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition flex items-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSending ? 'Transmitting...' : 'Send Emergency Alert'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
