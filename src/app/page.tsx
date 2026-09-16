'use client';

import React, { useState, useEffect } from 'react';
import { ALL_INITIAL_HOTSPOTS, DEMO_USERS } from '../data/seed-hotspots';
import { Hotspot, Incident, AlertNotification, UserProfile, SystemSettings } from '../types';
import { fetchFIRMSData } from '../services/firmsService';
import { classifyThermalHotspot } from '../services/aiClassifier';
import { evaluateHotspotPersistence } from '../services/persistenceEngine';

import { Sidebar, DashboardView } from '../components/navigation/Sidebar';
import { TopBar } from '../components/navigation/TopBar';
import { IntelligenceDashboard } from '../components/dashboard/IntelligenceDashboard';
import { AlertsCenter } from '../components/alerts/AlertsCenter';
import { IncidentTracker } from '../components/incidents/IncidentTracker';
import { AnalyticsHub } from '../components/analytics/AnalyticsHub';
import { ReportsGenerator } from '../components/reports/ReportsGenerator';
import { AboutAIModel } from '../components/docs/AboutAIModel';
import { AdminSettings } from '../components/admin/AdminSettings';
import { SIHPitchDeck } from '../components/sih/SIHPitchDeck';
import { AuthModal } from '../components/auth/AuthModal';

export default function Home() {
  // Land directly on the clean professional AI+GIS dashboard
  const [currentTab, setCurrentTab] = useState<DashboardView>('map');

  // Application Data States
  const [hotspots, setHotspots] = useState<Hotspot[]>(ALL_INITIAL_HOTSPOTS);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEMO_USERS[0]);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Live / Simulation States
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString('en-IN'));

  // Load hotspots from /api/hotspots on mount
  useEffect(() => {
    async function loadApiHotspots() {
      try {
        const res = await fetch('/api/hotspots');
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.hotspots && json.hotspots.length > 0) {
            setHotspots(json.hotspots);
            setLastUpdated(new Date().toLocaleTimeString('en-IN'));
          }
        }
      } catch (err) {
        console.warn('API hotspots fetch fallback to seed:', err);
      }
    }
    loadApiHotspots();
  }, []);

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
      title: 'Ghazipur Waste Dump Methane Surface Fire',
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
      timestamp: new Date().toISOString(),
      read: false,
      dispatches: [
        { channel: 'SMS', recipient: '+91 98765 43210', sentAt: '07:16 UTC', status: 'Delivered' },
        { channel: 'WhatsApp', recipient: 'Gujarat State Disaster Ops Group', sentAt: '07:16 UTC', status: 'Delivered' },
        { channel: 'Email', recipient: 'district.collector@surat.gov.in', sentAt: '07:16 UTC', status: 'Delivered' },
      ],
    },
    {
      id: 'ALT-102',
      hotspotId: 'HOT-DL-003',
      severity: 'Critical',
      title: 'GHAZIPUR LANDFILL METHANE SMOLDERING ALERT',
      message: 'Persistent 85.4 MW thermal burn on Ghazipur waste mountain. High AQI impact on East Delhi & Delhi-Meerut Expressway.',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: false,
      dispatches: [
        { channel: 'SMS', recipient: '+91 98111 22334', sentAt: '05:31 UTC', status: 'Delivered' },
        { channel: 'Email', recipient: 'cpcb.alerts@nic.in', sentAt: '05:31 UTC', status: 'Delivered' },
      ],
    },
  ]);

  // Real-time Telemetry Refresh Loop (Every 30s polls /api/hotspots backend dataset)
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/hotspots');
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.hotspots && json.hotspots.length > 0) {
            setHotspots(json.hotspots);
            setLastUpdated(new Date().toLocaleTimeString('en-IN'));
          }
        }
      } catch (err) {
        console.warn('Polling /api/hotspots error:', err);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isSimulating]);

  // Actions
  const handleRefreshFIRMS = async () => {
    const res = await fetchFIRMSData(settings.firmsApiKey);
    setIsLiveMode(!res.isMock);
    setLastUpdated(new Date().toLocaleTimeString('en-IN'));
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

  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] overflow-hidden text-slate-900 font-sans">
      {/* Top Header per PPT Section 4 */}
      <TopBar
        isLiveMode={isLiveMode}
        onToggleLiveMode={() => setIsLiveMode(!isLiveMode)}
        isSimulating={isSimulating}
        onToggleSimulation={() => setIsSimulating(!isSimulating)}
        onRefreshFIRMS={handleRefreshFIRMS}
        lastUpdated={lastUpdated}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        unreadAlertsCount={unreadAlertsCount}
        onOpenAlerts={() => setCurrentTab('alerts')}
      />

      {/* Simplified Navigation Bar per PPT Section 2 */}
      <Sidebar
        currentView={currentTab}
        onSelectView={setCurrentTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onBackToLanding={() => setCurrentTab('map')}
        alertCount={unreadAlertsCount}
        incidentCount={incidents.length}
      />

      {/* Main View Workspace */}
      <main className="flex-1 flex overflow-hidden relative">
        {currentTab === 'map' && (
          <IntelligenceDashboard
            hotspots={hotspots}
            onSelectHotspot={setSelectedHotspot}
            selectedHotspot={selectedHotspot}
            onCloseDetails={() => setSelectedHotspot(null)}
            onUpdateStatus={handleUpdateStatus}
            onCreateIncident={handleCreateIncident}
            currentUser={currentUser}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        )}

        {currentTab === 'alerts' && (
          <AlertsCenter
            alerts={alerts}
            onMarkRead={id => setAlerts(prev => prev.map(a => (a.id === id ? { ...a, read: true } : a)))}
            onClearAlerts={() => setAlerts(prev => prev.filter(a => !a.read))}
            onSelectHotspot={id => {
              const target = hotspots.find(h => h.id === id);
              if (target) {
                setSelectedHotspot(target);
                setCurrentTab('map');
              }
            }}
          />
        )}

        {currentTab === 'incidents' && (
          <IncidentTracker
            incidents={incidents}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
            onAddIncidentNote={handleAddIncidentNote}
            currentUser={currentUser}
          />
        )}

        {currentTab === 'analytics' && <AnalyticsHub hotspots={hotspots} />}

        {currentTab === 'reports' && <ReportsGenerator hotspots={hotspots} incidents={incidents} />}

        {currentTab === 'ai_model' && <AboutAIModel />}

        {currentTab === 'pitch' && <SIHPitchDeck />}

        {currentTab === 'settings' && (
          <AdminSettings
            settings={settings}
            onUpdateSettings={setSettings}
            currentUser={currentUser}
          />
        )}
      </main>

      {/* Auth Persona Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onSelectUser={setCurrentUser}
      />
    </div>
  );
}
