'use client';

import React, { useState, useEffect } from 'react';
import { ALL_INITIAL_HOTSPOTS, DEMO_USERS } from '../data/seed-hotspots';
import { SEED_EMERGENCY_CONTACTS } from '../data/seed-emergency-contacts';
import { Hotspot, Incident, AlertNotification, UserProfile, SystemSettings, EmergencyContact, AutoDispatchRecord, GeocodedLocation } from '../types';
import { fetchFIRMSData } from '../services/firmsService';
import { classifyThermalHotspot } from '../services/aiClassifier';
import { evaluateHotspotPersistence } from '../services/persistenceEngine';
import { executeAutoDispatchForHotspot, DEFAULT_AUTO_DISPATCH_SETTINGS } from '../services/autoDispatchEngine';

import { Sidebar, DashboardView } from '../components/navigation/Sidebar';
import { TopBar } from '../components/navigation/TopBar';
import { IntelligenceDashboard } from '../components/dashboard/IntelligenceDashboard';
import { LiveHotspotsView } from '../components/dashboard/LiveHotspotsView';
import { IncidentTracker } from '../components/incidents/IncidentTracker';
import { AlertsCenter } from '../components/alerts/AlertsCenter';
import { AnalyticsHub } from '../components/analytics/AnalyticsHub';
import { ReportsGenerator } from '../components/reports/ReportsGenerator';
import { AdminSettings } from '../components/admin/AdminSettings';
import { FacilitiesCatalog } from '../components/facilities/FacilitiesCatalog';
import { AuthModal } from '../components/auth/AuthModal';
import { EmergencyDispatchModal } from '../components/alerts/EmergencyDispatchModal';
import { AutoDispatchTimelineModal } from '../components/alerts/AutoDispatchTimelineModal';

export default function Home() {
  const [currentTab, setCurrentTab] = useState<DashboardView>('map');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Application Data States
  const [hotspots, setHotspots] = useState<Hotspot[]>(ALL_INITIAL_HOTSPOTS);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEMO_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Geocoded City/Location Search State
  const [selectedCityLocation, setSelectedCityLocation] = useState<GeocodedLocation | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(25);

  // Emergency Contacts & Dispatch Modal States
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(SEED_EMERGENCY_CONTACTS);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState<boolean>(false);
  const [dispatchTargetHotspot, setDispatchTargetHotspot] = useState<Hotspot | null>(null);

  // Automated Dispatch Records & Timeline Modal States
  const [autoDispatchRecords, setAutoDispatchRecords] = useState<AutoDispatchRecord[]>([]);
  const [selectedTimelineRecord, setSelectedTimelineRecord] = useState<AutoDispatchRecord | null>(null);
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState<boolean>(false);

  // Live / Simulation States
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [isLoadingFIRMS, setIsLoadingFIRMS] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>('--:--:-- IST');

  // Load hotspots from /api/hotspots on mount
  useEffect(() => {
    setLastUpdated(
      new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ' IST'
    );
    async function loadApiHotspots() {
      setIsLoadingFIRMS(true);
      try {
        const res = await fetch('/api/hotspots');
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.hotspots && json.hotspots.length > 0) {
            setHotspots(json.hotspots);
            setLastUpdated(
              new Date().toLocaleTimeString('en-IN', {
                timeZone: 'Asia/Kolkata',
                hour12: true,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }) + ' IST'
            );
          }
        } else {
          console.error('[FireGuard AI FIRMS Error] Failed to fetch hotspots API:', res.status, res.statusText);
        }
      } catch (err) {
        console.error('[FireGuard AI FIRMS Error] Exception during hotspots fetch:', err);
      } finally {
        setIsLoadingFIRMS(false);
      }
    }
    loadApiHotspots();
  }, []);

  // Automatically evaluate and execute automated emergency SMS dispatch on mount for critical, high, and medium hotspots
  useEffect(() => {
    async function runInitialAutoDispatches() {
      const records: AutoDispatchRecord[] = [];
      for (const h of hotspots) {
        if (h.risk.riskLevel === 'Critical' || h.risk.riskLevel === 'High' || h.risk.riskLevel === 'Medium') {
          const res = await executeAutoDispatchForHotspot(
            h,
            emergencyContacts,
            settings.autoDispatchSettings || DEFAULT_AUTO_DISPATCH_SETTINGS,
            records
          );
          if (res.success && res.record) {
            records.push(res.record);
          }
        }
      }
      if (records.length > 0) {
        setAutoDispatchRecords(records);
      }
    }
    runInitialAutoDispatches();
  }, [hotspots, emergencyContacts]);

  // System Settings State
  const [settings, setSettings] = useState<SystemSettings>({
    firmsApiKey: 'MOCK_KEY',
    osmRadiusKm: 2.0,
    persistenceMinDays: 5,
    riskWeights: {
      frpWeight: 35,
      confidenceWeight: 20,
      industrialProximityWeight: 25,
      residentialProximityWeight: 25,
      persistenceWeight: 15,
      vegetationWeight: 10,
    },
    notificationChannels: {
      email: true,
      sms: true,
      whatsapp: true,
    },
  });

  // Seed Incidents List
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: 'INC-2026-0091',
      hotspotId: 'HOT-GJ-002',
      title: 'Chemical Tank Yard Explosion Hazard at Hazira GIDC',
      state: 'Gujarat',
      district: 'Surat',
      status: 'Investigating',
      priority: 'Critical',
      assignedOfficerName: 'Inspector Vikram Singh',
      createdAt: '2026-09-05 07:15 IST',
      updatedAt: '2026-09-05 08:30 IST',
      notes: [
        {
          id: 'n-1',
          author: 'Inspector Vikram Singh',
          role: 'field_officer',
          text: 'Dispatched 3 foam tenders from Hazira Fire Station. High chemical smoke plume detected.',
          timestamp: '2026-09-05 07:45 IST',
        },
      ],
      evidence: [],
    },
    {
      id: 'INC-2026-0089',
      hotspotId: 'HOT-DL-003',
      title: 'GHAZIPUR WASTE DUMP METHANE SURFACE FIRE',
      state: 'Delhi NCR',
      district: 'East Delhi',
      status: 'Assigned',
      priority: 'Critical',
      assignedOfficerName: 'Priya Sundaram',
      createdAt: '2026-09-05 05:30 IST',
      updatedAt: '2026-09-05 07:45 IST',
      notes: [
        {
          id: 'n-2',
          author: 'Priya Sundaram',
          role: 'analyst',
          text: 'Delhi Fire Services on scene pouring recycled water on slope B dump site.',
          timestamp: '2026-09-05 06:15 IST',
        },
      ],
      evidence: [],
    },
  ]);

  // Seed Alerts List
  const [alerts, setAlerts] = useState<AlertNotification[]>([
    {
      id: 'ALT-101',
      hotspotId: 'HOT-GJ-002',
      severity: 'Critical',
      title: 'CRITICAL HAZMAT FIRE DETECTED IN HAZIRA',
      message: 'Sudden 388.5 MW thermal spike in bulk chemical solvent storage yard (Surat, Gujarat). High population threat within 950m.',
      timestamp: '2026-09-16T07:16:00.000Z',
      read: false,
      dispatches: [
        { channel: 'SMS', recipient: '+91 98765 43210', sentAt: '07:16 UTC', status: 'Delivered' },
        { channel: 'WhatsApp', recipient: 'Gujarat State Disaster Ops Group', sentAt: '07:16 UTC', status: 'Delivered' },
        { channel: 'Email', recipient: 'district.collector@surat.gov.in', status: 'Delivered', sentAt: '07:16 UTC' },
      ],
    },
    {
      id: 'ALT-102',
      hotspotId: 'HOT-DL-003',
      severity: 'Critical',
      title: 'GHAZIPUR LANDFILL METHANE SMOLDERING ALERT',
      message: 'Persistent 85.4 MW thermal burn on Ghazipur waste mountain. High AQI impact on East Delhi & Delhi-Meerut Expressway.',
      timestamp: '2026-09-16T05:31:00.000Z',
      read: false,
      dispatches: [
        { channel: 'SMS', recipient: '+91 98111 22334', sentAt: '05:31 UTC', status: 'Delivered' },
        { channel: 'Email', recipient: 'cpcb.alerts@nic.in', status: 'Delivered', sentAt: '05:31 UTC' },
      ],
    },
    {
      id: 'ALT-103',
      hotspotId: 'HOT-MH-004',
      severity: 'Medium',
      title: 'MEDIUM RISK FIRE ACTIVITY WARNING — TROMBAY',
      message: 'Medium Risk Fire Activity Detected: A potential thermal hotspot has been identified near Trombay Industrial Estate. Please verify and monitor the event. Event ID: HOT-MH-004, Confidence: 88.5%, Coordinates: 19.0144°N, 72.9031°E, FRP: 48.2 MW.',
      timestamp: '2026-09-16T08:05:00.000Z',
      read: false,
      dispatches: [
        { channel: 'SMS', recipient: '+91 98200 11223', sentAt: '08:05 UTC', status: 'Delivered' },
        { channel: 'Email', recipient: 'mcgm.disaster@maharashtra.gov.in', status: 'Delivered', sentAt: '08:05 UTC' },
      ],
    },
  ]);

  // Actions
  const handleRefreshFIRMS = async () => {
    setIsLoadingFIRMS(true);
    try {
      const hasCustomKey = settings.firmsApiKey && settings.firmsApiKey.trim() !== '' && settings.firmsApiKey !== 'MOCK_KEY';
      if (hasCustomKey) {
        await fetch(`/api/ingest/firms?map_key=${encodeURIComponent(settings.firmsApiKey.trim())}`);
      }
      const apiRes = await fetch('/api/hotspots');
      if (apiRes.ok) {
        const json = await apiRes.json();
        if (json.success && Array.isArray(json.hotspots) && json.hotspots.length > 0) {
          setHotspots(json.hotspots);
        }
      }
      const res = await fetchFIRMSData(settings.firmsApiKey);
      setIsLiveMode(!res.isMock);
      setLastUpdated(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour12: true,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + ' IST'
      );
    } catch (err) {
      console.error('[FireGuard AI FIRMS Error] Failed to refresh FIRMS telemetry:', err);
    } finally {
      setIsLoadingFIRMS(false);
    }
  };

  const handleSaveAnalystNote = (id: string, note: string) => {
    setHotspots(prev =>
      prev.map(h => (h.id === id ? { ...h, analystNotes: note, updatedAt: new Date().toISOString() } : h))
    );
    if (selectedHotspot && selectedHotspot.id === id) {
      setSelectedHotspot({ ...selectedHotspot, analystNotes: note });
    }
  };

  const handleUpdateStatus = (id: string, newStatus: Hotspot['status']) => {
    setHotspots(prev =>
      prev.map(h => (h.id === id ? { ...h, status: newStatus, updatedAt: new Date().toISOString() } : h))
    );
    if (selectedHotspot && selectedHotspot.id === id) {
      setSelectedHotspot({ ...selectedHotspot, status: newStatus });
    }
  };

  const handleCreateIncident = (hotspot: Hotspot) => {
    const newIncId = `INC-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newIncident: Incident = {
      id: newIncId,
      hotspotId: hotspot.id,
      title: `Emergency Incident: ${hotspot.classification} at ${hotspot.locationName}`,
      state: hotspot.state,
      district: hotspot.district,
      status: 'Assigned',
      priority: hotspot.risk.riskLevel,
      assignedOfficerName: 'Inspector Vikram Singh',
      createdAt: new Date().toLocaleString('en-IN'),
      updatedAt: new Date().toLocaleString('en-IN'),
      notes: [
        {
          id: `n-${Date.now()}`,
          author: currentUser.name,
          role: currentUser.role,
          text: `Escalated to active emergency incident ticket. Dispatched for field verification.`,
          timestamp: new Date().toLocaleTimeString('en-IN'),
        },
      ],
      evidence: [],
    };

    setIncidents(prev => [newIncident, ...prev]);
    setCurrentTab('incidents');
    setSelectedHotspot(null);
  };

  const handleUpdateIncidentStatus = (
    id: string,
    newStatus: Incident['status'],
    officerName?: string
  ) => {
    setIncidents(prev =>
      prev.map(inc =>
        inc.id === id
          ? {
              ...inc,
              status: newStatus,
              assignedOfficerName: officerName || inc.assignedOfficerName,
              updatedAt: new Date().toLocaleString('en-IN'),
            }
          : inc
      )
    );
  };

  const handleAddIncidentNote = (
    id: string,
    noteText: string,
    author: string,
    role: UserProfile['role']
  ) => {
    setIncidents(prev =>
      prev.map(inc =>
        inc.id === id
          ? {
              ...inc,
              notes: [
                ...inc.notes,
                {
                  id: `note-${Date.now()}`,
                  author,
                  role,
                  text: noteText,
                  timestamp: new Date().toLocaleTimeString('en-IN'),
                },
              ],
              updatedAt: new Date().toLocaleString('en-IN'),
            }
          : inc
      )
    );
  };

  const handleAddContact = (contact: EmergencyContact) => {
    setEmergencyContacts(prev => [contact, ...prev]);
  };

  const handleUpdateContact = (contact: EmergencyContact) => {
    setEmergencyContacts(prev => prev.map(c => (c.id === contact.id ? contact : c)));
  };

  const handleDeleteContact = (id: string) => {
    setEmergencyContacts(prev => prev.filter(c => c.id !== id));
  };

  const handleOpenDispatchModal = (hotspotId?: string) => {
    const target = hotspots.find(h => h.id === hotspotId) || selectedHotspot || hotspots[0];
    setDispatchTargetHotspot(target);
    setIsDispatchModalOpen(true);
  };

  const handleOpenTimelineModal = (record: AutoDispatchRecord) => {
    setSelectedTimelineRecord(record);
    setIsTimelineModalOpen(true);
  };

  const unreadHighCount = alerts.filter(a => !a.read && (a.severity === 'Critical' || a.severity === 'High')).length;
  const unreadMediumCount = alerts.filter(a => !a.read && a.severity === 'Medium').length;
  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  return (
    <div className="flex h-screen w-screen bg-[#101114] overflow-hidden text-[#F5F5F5] font-sans">
      {/* 1. Left Vertical Command-Center Sidebar */}
      <Sidebar
        currentView={currentTab}
        onSelectView={setCurrentTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={() => setIsAuthenticated(false)}
        incidentCount={incidents.length}
        alertCount={unreadAlertsCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        mobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Main Work Area Container */}
      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        {/* Top Header */}
        <TopBar
          onRefreshFIRMS={handleRefreshFIRMS}
          lastUpdated={lastUpdated}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (!q.trim()) setSelectedCityLocation(null);
          }}
          onSelectLocation={(loc) => setSelectedCityLocation(loc)}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          isLoading={isLoadingFIRMS}
        />

        {/* View Workspace */}
        <main className="flex-1 flex overflow-hidden relative">
          {currentTab === 'map' && (
            <IntelligenceDashboard
              hotspots={hotspots}
              onSelectHotspot={setSelectedHotspot}
              selectedHotspot={selectedHotspot}
              onCloseDetails={() => setSelectedHotspot(null)}
              onUpdateStatus={handleUpdateStatus}
              onCreateIncident={handleCreateIncident}
              onSaveAnalystNote={handleSaveAnalystNote}
              onViewAllIncidents={() => setCurrentTab('incidents')}
              currentUser={currentUser}
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                if (!q.trim()) setSelectedCityLocation(null);
              }}
              onOpenDispatch={handleOpenDispatchModal}
              contactsList={emergencyContacts}
              selectedCityLocation={selectedCityLocation}
              radiusKm={radiusKm}
              onSelectRadius={setRadiusKm}
              onCloseCityLocation={() => setSelectedCityLocation(null)}
              isLoading={isLoadingFIRMS}
            />
          )}

          {currentTab === 'live_hotspots' && (
            <LiveHotspotsView
              hotspots={hotspots}
              onSelectHotspot={setSelectedHotspot}
              selectedHotspot={selectedHotspot}
              onCloseDetails={() => setSelectedHotspot(null)}
              onUpdateStatus={handleUpdateStatus}
              onCreateIncident={handleCreateIncident}
              onSaveAnalystNote={handleSaveAnalystNote}
              currentUser={currentUser}
              searchQuery={searchQuery}
              onOpenDispatch={handleOpenDispatchModal}
              contactsList={emergencyContacts}
              selectedCityLocation={selectedCityLocation}
              radiusKm={radiusKm}
              onSelectRadius={setRadiusKm}
              onCloseCityLocation={() => setSelectedCityLocation(null)}
              isLoading={isLoadingFIRMS}
            />
          )}

          {currentTab === 'incidents' && (
            <IncidentTracker
              incidents={incidents}
              onUpdateIncidentStatus={handleUpdateIncidentStatus}
              onAddIncidentNote={handleAddIncidentNote}
              currentUser={currentUser}
              onSelectHotspot={id => {
                const target = hotspots.find(h => h.id === id);
                if (target) {
                  setSelectedHotspot(target);
                  setCurrentTab('map');
                }
              }}
              onOpenDispatch={handleOpenDispatchModal}
            />
          )}

          {currentTab === 'alerts' && (
            <AlertsCenter
              alerts={alerts}
              hotspots={hotspots}
              onMarkRead={id => setAlerts(prev => prev.map(a => (a.id === id ? { ...a, read: true } : a)))}
              onMarkAllRead={() => setAlerts(prev => prev.map(a => ({ ...a, read: true })))}
              onClearAlerts={() => setAlerts(prev => prev.filter(a => !a.read))}
              onSelectHotspot={id => {
                const target = hotspots.find(h => h.id === id);
                if (target) {
                  setSelectedHotspot(target);
                  setCurrentTab('map');
                }
              }}
              onOpenDispatch={handleOpenDispatchModal}
              autoDispatchRecords={autoDispatchRecords}
              onOpenTimeline={handleOpenTimelineModal}
            />
          )}

          {currentTab === 'facilities' && (
            <FacilitiesCatalog
              hotspots={hotspots}
              onSelectHotspot={h => {
                setSelectedHotspot(h);
                setCurrentTab('map');
              }}
            />
          )}

          {currentTab === 'analytics' && <AnalyticsHub hotspots={hotspots} />}

          {currentTab === 'reports' && (
            <ReportsGenerator hotspots={hotspots} incidents={incidents} alerts={alerts} />
          )}

          {currentTab === 'settings' && (
            <AdminSettings
              settings={settings}
              onUpdateSettings={setSettings}
              currentUser={currentUser}
              onOpenAuth={() => setIsAuthOpen(true)}
              contacts={emergencyContacts}
              onAddContact={handleAddContact}
              onUpdateContact={handleUpdateContact}
              onDeleteContact={handleDeleteContact}
            />
          )}
        </main>
      </div>

      {/* Auth Persona / Sign-In Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        requireAuth={!isAuthenticated}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onSelectUser={user => {
          setCurrentUser(user);
          setIsAuthenticated(true);
        }}
      />

      {/* Intelligent Multi-Channel Emergency Dispatch Modal */}
      <EmergencyDispatchModal
        isOpen={isDispatchModalOpen}
        onClose={() => setIsDispatchModalOpen(false)}
        hotspot={dispatchTargetHotspot}
        contactsList={emergencyContacts}
      />

      {/* 9-Step Live Dispatch Timeline Modal */}
      <AutoDispatchTimelineModal
        isOpen={isTimelineModalOpen}
        onClose={() => setIsTimelineModalOpen(false)}
        record={selectedTimelineRecord}
      />
    </div>
  );
}
