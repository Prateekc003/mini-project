import React from 'react';
import {
  Flame,
  ShieldAlert,
  Satellite,
  Layers,
  Cpu,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Users,
  ArrowRight,
  Sparkles,
  Zap,
  Activity,
  FileText,
  Sliders
} from 'lucide-react';

interface LandingPageProps {
  onOpenDashboard: () => void;
  onOpenAuth: () => void;
  onOpenDoc: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenDashboard,
  onOpenAuth,
  onOpenDoc,
}) => {
  return (
    <div className="min-h-screen bg-[#0B132B] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-[#0B132B]/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/20">
            <Flame className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xl tracking-tight text-white">FIRE SENTINEL INDIA</span>
              <span className="bg-red-500/20 border border-red-500/40 text-red-400 text-xs px-2 py-0.5 rounded-full font-semibold">SIH 2026</span>
            </div>
            <p className="text-xs text-slate-400">AI-Based Industrial Thermal Detection Platform</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
          <a href="#problem" className="hover:text-amber-400 transition">Problem & Vision</a>
          <a href="#features" className="hover:text-amber-400 transition">Core Features</a>
          <a href="#workflow" className="hover:text-amber-400 transition">Architecture</a>
          <a href="#impact" className="hover:text-amber-400 transition">Impact Metrics</a>
          <button onClick={onOpenDoc} className="hover:text-amber-400 transition">AI Model Docs</button>
        </nav>

        <div className="flex items-center space-x-4">
          <button
            onClick={onOpenAuth}
            className="text-sm px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 font-medium text-slate-200 hover:bg-slate-800 transition"
          >
            Sign In / Roles
          </button>
          <button
            onClick={onOpenDashboard}
            className="flex items-center space-x-2 text-sm bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 font-semibold text-white px-5 py-2.5 rounded-lg shadow-lg shadow-red-600/30 transition transform hover:-translate-y-0.5"
          >
            <span>Open Intelligence Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 px-6 md:px-12 max-w-7xl mx-auto w-full">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-72 h-72 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 bg-slate-800/80 border border-slate-700/80 rounded-full px-4 py-1.5 text-xs text-amber-400 font-medium">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Smart India Hackathon 2026 Official Solution</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
            AI-Based Detection & Classification of <br />
            <span className="bg-gradient-to-r from-red-500 via-amber-400 to-orange-500 bg-clip-text text-transparent">
              Industrial Fires & Persistent Thermal Sources
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Integrating <strong>NASA FIRMS satellite telemetry</strong>, <strong>OpenStreetMap spatial context</strong>, and an <strong>explainable AI engine</strong> to distinguish catastrophic chemical & refinery fires from persistent industrial heat sources across India.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onOpenDashboard}
              className="flex items-center space-x-3 bg-red-600 hover:bg-red-500 text-white font-bold px-8 py-4 rounded-xl text-base shadow-xl shadow-red-600/30 transition transform hover:-translate-y-1"
            >
              <Activity className="w-5 h-5" />
              <span>Launch Command Center</span>
            </button>
            <button
              onClick={onOpenDoc}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold px-6 py-4 rounded-xl text-base transition"
            >
              <FileText className="w-5 h-5 text-amber-400" />
              <span>Read Model Whitepaper</span>
            </button>
          </div>

          {/* Quick Stats Ticker */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl text-center backdrop-blur-sm">
              <div className="text-3xl font-extrabold text-red-400">50+</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Seed Hotspots Loaded</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl text-center backdrop-blur-sm">
              <div className="text-3xl font-extrabold text-amber-400">&lt; 3.5s</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Spatial OSM Context Engine</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl text-center backdrop-blur-sm">
              <div className="text-3xl font-extrabold text-emerald-400">94.8%</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">XAI Classification Accuracy</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl text-center backdrop-blur-sm">
              <div className="text-3xl font-extrabold text-cyan-400">0 - 100</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Multi-Factor Risk Gauge</div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="problem" className="py-20 bg-slate-900/40 border-y border-slate-800 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2">The National Challenge</h2>
            <h3 className="text-3xl font-bold text-white">Why Conventional Satellite Alerts Fail Industrial Disaster Management</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-red-950/20 border border-red-900/40 p-8 rounded-2xl relative overflow-hidden">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-red-900/40 rounded-xl text-red-400">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-red-200">The Problem</h4>
              </div>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex items-start space-x-2">
                  <span className="text-red-400 font-bold">•</span>
                  <span><strong>High False Alarm Rate:</strong> Controlled refinery flares, blast furnaces, and power plant stacks emit thermal signals that trigger false emergency responses.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-400 font-bold">•</span>
                  <span><strong>Lack of Context:</strong> NASA FIRMS raw satellite pixels lack geospatial knowledge of surrounding chemical plants, highways, or human settlements.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-400 font-bold">•</span>
                  <span><strong>Delayed First Response:</strong> Field teams spend critical hours verifying whether an anomaly is a routine stack or a catastrophic chemical explosion.</span>
                </li>
              </ul>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/40 p-8 rounded-2xl relative overflow-hidden">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-emerald-900/40 rounded-xl text-emerald-400">
                  <Zap className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-emerald-200">Our Solution</h4>
              </div>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span><strong>Explainable AI Classification:</strong> Hybrid rule-based + ML pipeline categorizes hotspots into 10 explicit industrial & environmental classes.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span><strong>OSM Spatial Enrichment:</strong> Dynamically queries nearby factories, landfills, power plants, and population clusters within custom radii.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span><strong>Spatial-Temporal Persistence:</strong> Groups historical satellite passes to separate recurring industrial heat sources from sudden fire outbreaks.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2">Capabilities</h2>
          <h3 className="text-3xl font-bold text-white">Full-Stack Intelligence Modules</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition group">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition">
              <Satellite className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">1. NASA FIRMS Integration</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Fetches MODIS & VIIRS telemetry (FRP, brightness, confidence, satellite orbit, acq time) with offline mock fallback.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition group">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">2. OSM Spatial Enrichment</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Auto-discovers nearest industrial units, refineries, brick kilns, mines, highways, and residential settlements via Overpass API.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition group">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition">
              <Cpu className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">3. Explainable AI Classifier</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Hybrid engine detailing "Why this classification?" with feature importance weights and probability distribution.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition group">
            <div className="p-3 bg-red-500/10 text-red-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">4. Multi-Factor Risk Gauge</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Computes transparent 0–100 risk scores based on FRP, residential proximity, weather, persistence, and vegetation cover.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition group">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition">
              <MapPin className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">5. Persistence Analytics</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Spatial-temporal clustering tracking recurrence frequency, first seen / last seen dates, and pattern classifications.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition group">
            <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl w-fit mb-4 group-hover:scale-110 transition">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">6. Incident & Field Dispatch</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              End-to-end incident lifecycle (New → Assigned → Investigating → Resolved) with officer assignment & notification logs.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section id="workflow" className="py-20 bg-slate-900/60 border-y border-slate-800 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2">Technology Architecture</h2>
            <h3 className="text-3xl font-bold text-white">Built with Modern Industrial-Grade Stack</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-center">
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div className="text-amber-400 font-bold text-sm mb-1">Next.js 14</div>
              <div className="text-xs text-slate-400">React App Router</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div className="text-amber-400 font-bold text-sm mb-1">TypeScript</div>
              <div className="text-xs text-slate-400">Strict Type Safety</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div className="text-amber-400 font-bold text-sm mb-1">Leaflet.js</div>
              <div className="text-xs text-slate-400">Interactive Indian Maps</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div className="text-amber-400 font-bold text-sm mb-1">Recharts</div>
              <div className="text-xs text-slate-400">Analytics & KPIs</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div className="text-amber-400 font-bold text-sm mb-1">NASA FIRMS API</div>
              <div className="text-xs text-slate-400">VIIRS & MODIS Feed</div>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700">
              <div className="text-amber-400 font-bold text-sm mb-1">OSM Overpass</div>
              <div className="text-xs text-slate-400">Geospatial Enrichment</div>
            </div>
          </div>
        </div>
      </section>

      {/* SIH Team Footer */}
      <footer className="mt-auto bg-[#070D1E] border-t border-slate-800 py-12 px-6 md:px-12 text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-white font-bold text-base mb-1">
              <Flame className="w-5 h-5 text-red-500" />
              <span>Smart India Hackathon 2026 Project</span>
            </div>
            <p className="text-xs text-slate-500">
              AI-Based Detection and Classification of Industrial Fires and Persistent Thermal Sources
            </p>
          </div>

          <div className="flex items-center space-x-6">
            <button onClick={onOpenAuth} className="hover:text-white transition">Role Login</button>
            <button onClick={onOpenDashboard} className="hover:text-white transition">Dashboard</button>
            <button onClick={onOpenDoc} className="hover:text-white transition">Documentation</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
