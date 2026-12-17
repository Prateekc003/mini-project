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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#292C32] pb-4">
        <div>
          <h2 className="text-base font-semibold text-[#F5F5F5]">Emergency Contacts Directory</h2>
          <p className="text-xs text-[#9CA3AF]">
            Configure regional fire stations, emergency control rooms, and disaster authorities for dispatch.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2 rounded-lg bg-[#A52832] hover:bg-[#8E2029] text-[#F5F5F5] text-xs font-medium transition flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Emergency Contact</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#101114] p-3 rounded-xl border border-[#292C32]">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={e => setFilterQuery(e.target.value)}
            placeholder="Search by contact name, organization, district, state..."
            className="w-full bg-[#191B20] border border-[#292C32] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#A52832] transition placeholder-[#9CA3AF]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value as any)}
            className="bg-[#191B20] border border-[#292C32] text-xs rounded-lg px-2.5 py-1.5 font-medium text-[#F5F5F5] outline-none"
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
            className="bg-[#101114] border border-[#292C32] rounded-xl p-4 space-y-3 hover:border-[#3D424B] transition"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-[#191B20] border border-[#292C32] text-[#9CA3AF] text-[10px] font-medium uppercase">
                    {contact.contactType.replace('_', ' ')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      contact.availability === 'Available'
                        ? 'bg-[#16291E] text-[#22C55E] border border-[#22C55E]/30'
                        : contact.availability === 'On Duty'
                        ? 'bg-[#2B171A] text-[#EF4444] border border-[#EF4444]/30'
                        : 'bg-[#2B2114] text-[#F59E0B] border border-[#F59E0B]/30'
                    }`}
                  >
                    {contact.availability}
                  </span>
                </div>
                <h3 className="font-semibold text-[#F5F5F5] text-sm">{contact.name}</h3>
                <p className="text-xs text-[#9CA3AF]">{contact.organization}</p>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleOpenEditModal(contact)}
                  className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#191B20] transition"
                  title="Edit Contact"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteContact(contact.id)}
                  className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#191B20] transition"
                  title="Delete Contact"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xs space-y-1 bg-[#191B20] p-2.5 rounded-lg border border-[#292C32]">
              <div className="flex items-center justify-between text-[#9CA3AF]">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-[#EF4444]" />
                  <span>{contact.district}, {contact.state}</span>
                </span>
                <span className="font-mono text-[11px] text-[#9CA3AF]">
                  ({contact.latitude.toFixed(4)}°, {contact.longitude.toFixed(4)}°)
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#292C32] text-[#9CA3AF]">
                <span>Phone: <strong className="text-[#F5F5F5] font-mono">{contact.phone}</strong></span>
                <span>Est: <strong className="text-[#F5F5F5]">~{contact.estimatedResponseTimeMin || 10} min</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Contact Modal */}
      {isEditingModalOpen && (
        <div className="fixed inset-0 bg-[#101114]/85 flex items-center justify-center p-4 z-50">
          <div className="bg-[#191B20] border border-[#292C32] rounded-xl p-6 w-full max-w-lg space-y-4 text-[#F5F5F5]">
            <h3 className="font-semibold text-[#F5F5F5] text-base">
              {editingContact.id && contacts.some(c => c.id === editingContact.id)
                ? 'Edit Emergency Contact'
                : 'Add New Emergency Contact'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#9CA3AF] mb-1">Contact Name *</label>
                <input
                  type="text"
                  value={editingContact.name || ''}
                  onChange={e => setEditingContact(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Surat Hazira Fire Station"
                  className="w-full bg-[#101114] border border-[#292C32] rounded-lg px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#A52832]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#9CA3AF] mb-1">Organization *</label>
                <input
                  type="text"
                  value={editingContact.organization || ''}
                  onChange={e => setEditingContact(prev => ({ ...prev, organization: e.target.value }))}
                  placeholder="e.g. Gujarat Fire Services"
                  className="w-full bg-[#101114] border border-[#292C32] rounded-lg px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#A52832]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#9CA3AF] mb-1">Phone Number *</label>
                  <input
                    type="text"
                    value={editingContact.phone || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#101114] border border-[#292C32] rounded-lg px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#A52832]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#9CA3AF] mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={editingContact.whatsapp || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, whatsapp: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#101114] border border-[#292C32] rounded-lg px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#A52832]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#9CA3AF] mb-1">District *</label>
                  <input
                    type="text"
                    value={editingContact.district || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, district: e.target.value }))}
                    placeholder="e.g. Surat"
                    className="w-full bg-[#101114] border border-[#292C32] rounded-lg px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#A52832]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#9CA3AF] mb-1">State</label>
                  <input
                    type="text"
                    value={editingContact.state || ''}
                    onChange={e => setEditingContact(prev => ({ ...prev, state: e.target.value }))}
                    placeholder="e.g. Gujarat"
                    className="w-full bg-[#101114] border border-[#292C32] rounded-lg px-3 py-2 text-[#F5F5F5] outline-none focus:border-[#A52832]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-[#292C32]">
              <button
                onClick={() => setIsEditingModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-[#292C32] text-xs font-medium text-[#9CA3AF] hover:text-[#F5F5F5] hover:bg-[#23262E]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveContact}
                className="px-4 py-2 rounded-lg bg-[#A52832] text-[#F5F5F5] text-xs font-medium hover:bg-[#8E2029]"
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
