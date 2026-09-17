import { NextRequest, NextResponse } from 'next/server';
import { SEED_EMERGENCY_CONTACTS } from '../../../data/seed-emergency-contacts';
import { findNearestEmergencyContacts } from '../../../services/emergencyContactService';
import { EmergencyContact } from '../../../types';

// In-memory contacts store initialized with SEED_EMERGENCY_CONTACTS
let contactsStore: EmergencyContact[] = [...SEED_EMERGENCY_CONTACTS];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const latStr = searchParams.get('lat');
  const lngStr = searchParams.get('lng');
  const limitStr = searchParams.get('limit');

  if (latStr && lngStr) {
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    const limit = limitStr ? parseInt(limitStr, 10) : 5;

    const nearest = findNearestEmergencyContacts(lat, lng, contactsStore, limit);
    return NextResponse.json({
      success: true,
      contacts: nearest,
      count: nearest.length,
    });
  }

  return NextResponse.json({
    success: true,
    contacts: contactsStore,
    count: contactsStore.length,
  });
}

export async function POST(req: NextRequest) {
  try {
    const newContact: EmergencyContact = await req.json();

    if (!newContact.name || !newContact.phone || !newContact.district) {
      return NextResponse.json(
        { success: false, message: 'Name, phone, and district are required fields.' },
        { status: 400 }
      );
    }

    const contactToAdd: EmergencyContact = {
      ...newContact,
      id: newContact.id || `EMG-CUSTOM-${Date.now()}`,
      availability: newContact.availability || 'Available',
      priority: newContact.priority || 'Primary',
      isActive: newContact.isActive ?? true,
    };

    contactsStore = [contactToAdd, ...contactsStore];

    return NextResponse.json({
      success: true,
      contact: contactToAdd,
      message: 'Emergency contact added successfully.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to save contact' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const updated: EmergencyContact = await req.json();
    const index = contactsStore.findIndex(c => c.id === updated.id);

    if (index === -1) {
      return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });
    }

    contactsStore[index] = { ...contactsStore[index], ...updated };

    return NextResponse.json({
      success: true,
      contact: contactsStore[index],
      message: 'Emergency contact updated successfully.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to update contact' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, message: 'Contact ID is required' }, { status: 400 });
  }

  contactsStore = contactsStore.filter(c => c.id !== id);

  return NextResponse.json({
    success: true,
    message: `Contact ${id} deleted successfully.`,
  });
}
