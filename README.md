# AI-Based Detection and Classification of Industrial Fires and Persistent Thermal Sources

> **Smart India Hackathon (SIH) 2026 Production-Ready Platform**  
> *Integrating NASA FIRMS Satellite Telemetry, OpenStreetMap Spatial Context & Explainable AI (XAI)*

---

## 📌 Executive Summary

Industrial fire disasters and hazardous material explosions present severe risks to human life, economic infrastructure, and air quality across India's heavy manufacturing hubs. Conventional satellite thermal alert systems (e.g. raw NASA FIRMS feeds) suffer from extremely high **false-alarm rates** because controlled high-temperature operations—such as petroleum refinery flare stacks, blast furnaces, thermal power plant chimneys, and brick kilns—trigger repeated fire alerts.

**Fire Sentinel India** resolves this challenge by pairing satellite physics with **OpenStreetMap (OSM) spatial land-use context**, **spatial-temporal persistence clustering**, and a **transparent Explainable AI (XAI) classification & risk pipeline**.

---

## 🚀 Key Modules & Features

### 1. Modern Command Center Landing Page
- SIH-grade responsive UI with deep navy (`#0B132B`), fire alert orange/red (`#FF4D4D`), and command-center dark mode.
- Interactive hero section, real-time metrics ticker, problem vs solution breakdown, architecture diagram, and "Open Intelligence Dashboard" CTA.

### 2. Role-Based Access Control (RBAC)
- Role switcher supporting **Admin**, **Analyst**, and **Field Officer** personas.
- Pre-loaded demo credentials for instant switching and capability verification.

### 3. Main Intelligence Dashboard & Map
- Interactive pan-India map powered by **Leaflet.js** with custom glowing status pins:
  - 🔴 **Red Marker (`active_fire`)**: Probable active industrial fire / explosion.
  - 🟠 **Orange Marker (`high_risk_anomaly`)**: High-risk unclassified thermal anomaly.
  - 🟡 **Yellow Marker (`persistent_source`)**: Persistent thermal source (flare / furnace).
  - 🔵 **Blue Marker (`verified_safe`)**: Verified safe / false positive.
  - ⚪ **Gray Marker (`under_review`)**: Under field inspection.
- Filter drawer by Indian State, FRP range, Risk Level, Status, AI Category, and Search Query.
- Real-Time Telemetry Simulation mode periodically injecting live mock thermal anomalies.

### 4. NASA FIRMS Data Integration Layer
- Fetches MODIS (Aqua/Terra) and VIIRS (SNPP/NOAA-20) satellite telemetry (FRP, brightness temperature, confidence, scan, track, acq date/time, orbit).
- Robust offline mock fallback guaranteeing smooth hackathon demonstrations when an API key is unconfigured.
- Manual "Refresh FIRMS" action and last-updated sync timestamp.

### 5. OpenStreetMap (OSM) Contextual Spatial Engine
- Dynamically queries nearby factories, chemical refineries, power stations, landfills, brick kilns, mines, highways, and residential settlements via the Overpass API within 500m to 3.0km buffer radii.

### 6. Explainable AI (XAI) Classification Engine
- Hybrid rule-based decision tree + ML probability model categorizing thermal pixels into **10 explicit classes**:
  1. Industrial Fire
  2. Industrial Flare / Refinery Activity
  3. Brick Kiln / Furnace
  4. Power Plant / Thermal Facility
  5. Landfill Fire
  6. Mining / Quarry Activity
  7. Agricultural Burning
  8. Forest / Vegetation Fire
  9. Unknown Thermal Source
  10. False Positive
- Generates clear *"Why this classification?"* factor weight breakdowns and feature importance percentages.

### 7. Spatial-Temporal Persistence Engine
- Tracks recurrence frequency over 60-day historical archives. Differentiates recurring controlled industrial heat sources (`Daily Continuous`, `Seasonal Flare`) from sudden emergency outbreaks (`Sudden Spike`).

### 8. Transparent 0–100 Multi-Factor Risk Score
- Calculates composite risk score using weighted contributions:
  - **Fire Radiative Power (FRP)**: up to 35 pts
  - **Satellite Confidence**: up to 20 pts
  - **Industrial Proximity**: up to 25 pts
  - **Residential Population Proximity**: up to 25 pts
  - **Persistence Modifier**: -15 pts (controlled flare) / +15 pts (sudden spike)
  - **Weather & Historical Factors**: 1.05x–1.2x multipliers
- Risk Labels: **Critical** (80–100), **High** (60–79), **Medium** (30–59), **Low** (0–29).

### 9. Hotspot Details Inspection Drawer
- In-depth telemetry modal featuring location map, XAI explanation cards, 0–100 risk gauge, OSM nearby facilities list, persistence timeline, Sentinel-2 near-infrared satellite preview placeholder, analyst notes, and action triggers.

### 10. Alert Operations & Incident Lifecycle Tracker
- Multi-tier alert center with automated SMS, WhatsApp, and Email dispatch simulation logs.
- Incident ticket workflow (`New` &rarr; `Assigned` &rarr; `Investigating` &rarr; `Verified` &rarr; `Resolved` / `False Positive`).
- Field officer assignment and timeline inspection notes log.

### 11. Executive Analytics Hub
- Powered by **Recharts**:
  - Hotspots by Indian State (Bar Chart)
  - AI Classification Distribution (Donut Chart)
  - Weekly Detection Trend & Flare Baseline (Line Chart)
  - Risk Level Distribution (Pie Chart)

### 12. Reports Generator
- Instant CSV export for hotspots dataset and incident logs.
- Printable PDF summary report generator.

### 13. System Admin Panel & SIH Pitch Deck
- Configure NASA FIRMS API key, OSM search radius slider, persistence threshold days, user roles, notification channels, and audit log table.
- SIH evaluation presentation dossier detailing problem code, innovation summary, solution architecture, and future scope.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Lucide Icons, Framer Motion
- **Maps**: Leaflet.js, React-Leaflet (CartoDB Dark Matter tiles)
- **Data Visualization**: Recharts
- **Data Integration**: NASA FIRMS API + OpenStreetMap Overpass API
- **Reporting**: jsPDF, HTML Printable Engine & CSV Exporter

---

## ⚡ Quick Start & Setup Instructions

### Prerequisites
- Node.js 18.x or 20.x or 24.x
- npm 9.x+

### Local Run Commands

1. **Clone or Navigate to Project Directory**:
   ```bash
   cd C:\Users\PC\.gemini\antigravity\scratch\industrial-fire-sentinel
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Open Browser**:
   Navigate to `http://localhost:3000` to view the platform.

5. **Build for Production**:
   ```bash
   npm run build
   npm run start
   ```

---

## 🔮 Future Roadmap & Scalability

- **Sentinel-2 SWIR Band Fusion**: Delineating sub-pixel flame perimeters using 10m Short-Wave Infrared bands (B11/B12).
- **Autonomous Drone Dispatch**: Auto-triggering drone camera streams when Risk Score &ge; 85.
- **Atmospheric Plume Modeling**: Integrating IMD wind vectors to predict toxic smoke dispersion over urban centers.

---

## 📜 License

Developed for **Smart India Hackathon 2026**. Open source for Indian disaster management authorities & environmental safety agencies.
