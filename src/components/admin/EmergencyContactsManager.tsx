import React, { useState } from 'react';
import { ContactAvailability, ContactPriority, ContactType, EmergencyContact } from '../../types';
import {
  Phone,
  MessageSquare,
  Mail,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  MapPin,
  Building,
  ShieldCheck,
  Search,
  Filter
} from 'lucide-react';

interface EmergencyContactsManagerProps {
  contacts: EmergencyContact[];
  onAddContact: (contact: EmergencyContact) => void;
  onUpdateContact: (contact: EmergencyContact) => void;
  onDeleteContact: (id: string) => void;
}

export const EmergencyContactsManager: React.FC<EmergencyContactsManagerProps> = ({
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
}) => {
  const [filterQuery, setFilterQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<ContactType | 'All'>('All');
  const [isEditingModalOpen, setIsEditingModalOpen] = useState<boolean>(false);
  const [editingContact, setEditingContact] = useState<Partial<EmergencyContact>>({});

  const filteredContacts = contacts.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      c.organization.toLowerCase().includes(filterQuery.toLowerCase()) ||
      c.district.toLowerCase().includes(filterQuery.toLowerCase()) ||
      c.state.toLowerCase().includes(filterQuery.toLowerCase());
    const matchesType = filterType === 'All' || c.contactType === filterType;
    return matchesSearch && matchesType;
  });

  const handleOpenAddModal = () => {
    setEditingContact({
      id: `EMG-ADM-${Date.now()}`,
      name: '',
      organization: '',
      contactType: 'fire_station',
      phone: '+91 ',
      whatsapp: '+91 ',
      email: '',
      latitude: 21.1702,
      longitude: 72.8311,
      district: 'Surat',
      state: 'Gujarat',
      availability: 'Available',
      priority: 'Primary',
      isActive: true,
      estimatedResponseTimeMin: 10,
    });
    setIsEditingModalOpen(true);
  };

  const handleOpenEditModal = (contact: EmergencyContact) => {
    setEditingContact({ ...contact });
    setIsEditingModalOpen(true);
  };

  const handleSaveContact = () => {
    if (!editingContact.name || !editingContact.phone || !editingContact.district) {
      alert('Please fill out required fields: Name, Phone, and District.');
      return;
    }

    const fullContact = editingContact as EmergencyContact;
    const exists = contacts.some(c => c.id === fullContact.id);
    if (exists) {
      onUpdateContact(fullContact);
    } else {
      onAddContact(fullContact);
    }
    setIsEditingModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1E293B] pb-4">
        <div>
          <h2 className="text-base font-bold text-white">Emergency Contacts Directory</h2>
          <p className="text-xs text-slate-400">
            Configure regional fire stations, emergency control rooms, and disaster management authorities for automated multi-channel dispatch.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Emergency Contact</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#0B0F17] p-3 rounded-xl border border-[#1E293B]">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={e => setFilterQuery(e.target.value)}
            placeholder="Search by contact name, organization, district, state..."
            className="w-full bg-[#111827] border border-[#1E293B] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 outline-none focus:border-blue-500 transition placeholder-slate-400"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value as any)}
            className="bg-[#111827] border border-[#1E293B] text-xs rounded-lg px-2.5 py-1.5 font-medium text-slate-200 outline-none"
          >
            <option value="All">All Types</option>
            <option value="fire_station">Fire Stations</option>
            <option value="control_room">Control Rooms</option>
            <option value="disaster_authority">Disaster Authorities</option>
            <option value="responder_unit">Responder Units</option>
          </select>
        </div>
      </div>

      {/* Contacts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredContacts.map(contact => (
          <div
            key={contact.id}
            className="bg-[#111827] border border-[#1E293B] rounded-xl p-4 space-y-3 shadow-2xs hover:border-blue-500/80 transition"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/60 text-blue-300 text-[10px] font-bold uppercase">
                    {contact.contactType.replace('_', ' ')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      contact.availability === 'Available'
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                        : contact.availability === 'On Duty'
                        ? 'bg-blue-950/80 text-blue-300 border border-blue-800/60'
                        : 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                    }`}
                  >
                    {contact.availability}
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm">{contact.name}</h3>
                <p className="text-xs text-slate-400 font-medium">{contact.organization}</p>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleOpenEditModal(contact)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-[#1E293B] transition"
                  title="Edit Contact"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteContact(contact.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-[#1E293B] transition"
                  title="Delete Contact"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xs space-y-1 bg-[#0B0F17] p-2.5 rounded-lg border border-[#1E293B]">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-red-400" />
                  <span>{contact.district}, {contact.state}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  ({contact.latitude.toFixed(4)}°, {contact.longitude.toFixed(4)}°)
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#1E293B] text-slate-300">
                <span>Phone: <strong className="text-cyan-400 font-mono">{contact.phone}</strong></span>
                <span>Est: <strong className="text-white">~{contact.estimatedResponseTimeMin || 10} min</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Contact Modal */}
      {isEditingModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl text-slate-100">
            <h3 className="font-bold text-white text-base">
              {editingContact.id && contacts.some(c => c.id === editingContact.id)
                ? 'Edit Emergency Contact'
                : 'Add New Emergency Contact'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Contact Name *</label>
                <input
                  type="text"
                  value={editingContact.name || ''}
                  onChange={e => setEditingContact(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Surat Hazira Fire Station"
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Organization *</label>
                <input
                  type="text"
                  value={editingContact.organization || ''}
                  onChange={e => setEditingContact(prev => ({ ...prev, organization: e.target.value }))}
                  placeholder="e.g. Gujarat Fire Services"
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    value={editingContact.phone || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={editingContact.whatsapp || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, whatsapp: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">District *</label>
                  <input
                    type="text"
                    value={editingContact.district || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, district: e.target.value }))}
                    placeholder="e.g. Surat"
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">State</label>
                  <input
                    type="text"
                    value={editingContact.state || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, state: e.target.value }))}
                    placeholder="e.g. Gujarat"
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-lg px-3 py-1.5 text-slate-100 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-[#1E293B]">
              <button
                onClick={() => setIsEditingModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-[#1E293B]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveContact}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-500"
              >
                Save Contact
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
