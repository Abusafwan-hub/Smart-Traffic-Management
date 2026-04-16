import React, { useState, useEffect, useRef, useCallback } from "react";
import { AlertTriangle, Activity, Radio, Shield, Siren, MapPin, Clock, Users, Zap, ChevronRight, BarChart3, Navigation, Bell, CheckCircle, XCircle, Truck, Eye, Settings, LogOut, Menu, X, Heart, ArrowRight, Circle, Square, Triangle, Wifi, WifiOff, Database, Cpu, GitBranch, Layers } from "lucide-react";

// ─── Constants & Mock Data ────────────────────────────────────────────────────
const BENGALURU_JUNCTIONS = [
  { id: "j1", name: "Silk Board Junction", lat: 12.9170, lng: 77.6227, congestion: 0.85 },
  { id: "j2", name: "Hebbal Flyover", lat: 13.0358, lng: 77.5970, congestion: 0.62 },
  { id: "j3", name: "KR Puram", lat: 13.0012, lng: 77.6882, congestion: 0.74 },
  { id: "j4", name: "Marathahalli Bridge", lat: 12.9591, lng: 77.7010, congestion: 0.58 },
  { id: "j5", name: "Whitefield Main", lat: 12.9698, lng: 77.7500, congestion: 0.45 },
  { id: "j6", name: "Electronic City", lat: 12.8456, lng: 77.6603, congestion: 0.71 },
  { id: "j7", name: "Majestic", lat: 12.9767, lng: 77.5713, congestion: 0.80 },
  { id: "j8", name: "Koramangala 4th Block", lat: 12.9352, lng: 77.6245, congestion: 0.66 },
];

const HOSPITALS = [
  { id: "h1", name: "Apollo Hospital", area: "Bannerghatta", lat: 12.8917, lng: 77.5975, beds: 12, eta: null },
  { id: "h2", name: "Manipal Hospital", area: "HAL Airport Rd", lat: 12.9594, lng: 77.6472, beds: 8, eta: null },
  { id: "h3", name: "Fortis Hospital", area: "Cunningham Rd", lat: 12.9892, lng: 77.5862, beds: 15, eta: null },
  { id: "h4", name: "Narayana Health", area: "Bommasandra", lat: 12.8130, lng: 77.6840, beds: 20, eta: null },
  { id: "h5", name: "Columbia Asia", area: "Hebbal", lat: 13.0350, lng: 77.5940, beds: 6, eta: null },
];

const SIGNAL_STATES = ["RED", "GREEN", "AMBER", "PRIORITY_GREEN"];

const ROLES = {
  ADMIN: { label: "System Administrator", icon: Settings, color: "#6366f1" },
  PARAMEDIC: { label: "Emergency Medical Responder", icon: Heart, color: "#ef4444" },
  POLICE: { label: "Traffic Control Officer", icon: Shield, color: "#3b82f6" },
  SIGNAL: { label: "Signal Control Unit", icon: Radio, color: "#f59e0b" },
};

// ─── Qdrant-style Vector DB Simulation ────────────────────────────────────────
const QdrantDB = {
  collections: {
    traffic_vectors: [],
    route_embeddings: [],
    incident_history: [],
  },
  insert(collection, point) {
    this.collections[collection].push({ ...point, id: crypto.randomUUID(), timestamp: Date.now() });
  },
  search(collection, filter = {}) {
    return this.collections[collection].filter(p => {
      return Object.entries(filter).every(([k, v]) => p.payload?.[k] === v);
    });
  },
  getAll(collection) {
    return this.collections[collection];
  }
};

// ─── FastAPI Backend Simulation ───────────────────────────────────────────────
const API = {
  baseUrl: "/api/v1",
  async getJunctions() {
    await new Promise(r => setTimeout(r, 150));
    return BENGALURU_JUNCTIONS.map(j => ({
      ...j,
      congestion: Math.min(1, Math.max(0, j.congestion + (Math.random() - 0.5) * 0.15)),
      signalState: SIGNAL_STATES[Math.floor(Math.random() * 3)],
      vehicleCount: Math.floor(Math.random() * 80) + 10,
      avgWaitTime: (Math.random() * 120 + 15).toFixed(0),
    }));
  },
  async getHospitals() {
    await new Promise(r => setTimeout(r, 100));
    return HOSPITALS.map(h => ({
      ...h,
      beds: Math.max(0, h.beds + Math.floor((Math.random() - 0.3) * 4)),
      eta: (Math.random() * 20 + 5).toFixed(1),
      status: Math.random() > 0.2 ? "AVAILABLE" : "FULL",
    }));
  },
  async dispatchAmbulance(data) {
    await new Promise(r => setTimeout(r, 300));
    QdrantDB.insert("incident_history", {
      vector: [Math.random(), Math.random(), Math.random()],
      payload: { type: "dispatch", ...data, status: "ACTIVE" }
    });
    return { success: true, dispatchId: `AMB-${Date.now().toString(36).toUpperCase()}`, eta: data.eta };
  },
  async triggerPriorityCorridor(junctionIds, ambulanceId) {
    await new Promise(r => setTimeout(r, 200));
    QdrantDB.insert("traffic_vectors", {
      vector: junctionIds.map(() => Math.random()),
      payload: { type: "priority_corridor", junctions: junctionIds, ambulanceId }
    });
    return { success: true, corridorActive: true, signalsOverridden: junctionIds.length };
  },
  async getAnalytics() {
    await new Promise(r => setTimeout(r, 250));
    return {
      totalDispatches: QdrantDB.getAll("incident_history").length + Math.floor(Math.random() * 50),
      avgResponseTime: (Math.random() * 8 + 4).toFixed(1),
      corridorsActivated: Math.floor(Math.random() * 20) + 5,
      signalOverrides: Math.floor(Math.random() * 100) + 30,
      congestionReduction: (Math.random() * 25 + 10).toFixed(1),
      livePrediction: (Math.random() * 100).toFixed(0),
    };
  },
  async wsConnect() {
    return { connected: true, latency: Math.floor(Math.random() * 30) + 5 };
  }
};

// ─── Shared Components ────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const colors = {
    ACTIVE: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    DISPATCHED: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    COMPLETED: "bg-slate-500/20 text-slate-400 border-slate-500/30",
    PRIORITY: "bg-red-500/20 text-red-300 border-red-500/30",
    AVAILABLE: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    FULL: "bg-red-500/20 text-red-300 border-red-500/30",
    RED: "bg-red-500/20 text-red-300 border-red-500/30",
    GREEN: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    AMBER: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    PRIORITY_GREEN: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    NORMAL: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    RECOVERY: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  };
  return (
    <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border rounded-full ${colors[status] || colors.ACTIVE}`}>
      {status?.replace("_", " ")}
    </span>
  );
};

const MetricCard = ({ icon: Icon, label, value, unit, accent }) => (
  <div className="relative overflow-hidden rounded-xl border border-white/[0.06] p-4" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)" }}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[11px] uppercase tracking-widest text-white/40 mb-1">{label}</p>
        <p className="text-2xl font-black" style={{ color: accent || "#fff", fontFamily: "'JetBrains Mono', monospace" }}>
          {value}<span className="text-sm font-normal text-white/30 ml-1">{unit}</span>
        </p>
      </div>
      <div className="p-2 rounded-lg" style={{ background: `${accent || "#fff"}15` }}>
        <Icon size={18} style={{ color: accent || "#fff" }} />
      </div>
    </div>
    <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${accent || "#fff"}40, transparent)` }} />
  </div>
);

const PulsingDot = ({ color = "#22c55e", size = 8 }) => (
  <span className="relative inline-flex">
    <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ backgroundColor: color, width: size, height: size }} />
    <span className="relative inline-flex rounded-full" style={{ backgroundColor: color, width: size, height: size }} />
  </span>
);

// ─── Traffic Simulation Canvas ────────────────────────────────────────────────
const TrafficCanvas = ({ junctions, ambulances, onJunctionClick }) => {
  const canvasRef = useRef(null);
  const animFrame = useRef(0);
  const vehiclesRef = useRef([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // Generate vehicles
    if (vehiclesRef.current.length < 40) {
      for (let i = 0; i < 40; i++) {
        vehiclesRef.current.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          type: Math.random() > 0.9 ? "ambulance" : "car",
          size: Math.random() * 3 + 2,
        });
      }
    }

    const draw = () => {
      timeRef.current += 0.016;
      ctx.fillStyle = "rgba(8, 10, 18, 0.3)";
      ctx.fillRect(0, 0, W, H);

      // Grid roads
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 20;
      for (let i = 0; i < 5; i++) {
        const x = (W / 5) * i + W / 10;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        const y = (H / 5) * i + H / 10;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Lane markings
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 8]);
      for (let i = 0; i < 5; i++) {
        const x = (W / 5) * i + W / 10;
        ctx.beginPath(); ctx.moveTo(x - 5, 0); ctx.lineTo(x - 5, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 5, 0); ctx.lineTo(x + 5, H); ctx.stroke();
      }
      ctx.setLineDash([]);

      // Move and draw vehicles
      vehiclesRef.current.forEach(v => {
        v.x += v.vx;
        v.y += v.vy;
        if (v.x < 0 || v.x > W) v.vx *= -1;
        if (v.y < 0 || v.y > H) v.vy *= -1;

        if (v.type === "ambulance") {
          const flash = Math.sin(timeRef.current * 10) > 0;
          ctx.fillStyle = flash ? "#ef4444" : "#3b82f6";
          ctx.shadowColor = flash ? "#ef4444" : "#3b82f6";
          ctx.shadowBlur = 15;
          ctx.fillRect(v.x - 4, v.y - 2, 8, 4);
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = `rgba(100, 160, 255, ${0.4 + Math.random() * 0.3})`;
          ctx.beginPath();
          ctx.arc(v.x, v.y, v.size, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Junction nodes
      if (junctions) {
        junctions.forEach((j, i) => {
          const x = ((i % 4) + 0.5) * (W / 4);
          const y = (Math.floor(i / 4) + 0.5) * (H / 2);
          const congColor = j.congestion > 0.7 ? "#ef4444" : j.congestion > 0.4 ? "#f59e0b" : "#22c55e";

          // Glow
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, 30);
          gradient.addColorStop(0, congColor + "40");
          gradient.addColorStop(1, "transparent");
          ctx.fillStyle = gradient;
          ctx.fillRect(x - 30, y - 30, 60, 60);

          // Node
          ctx.fillStyle = congColor;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();

          // Label
          ctx.fillStyle = "rgba(255,255,255,0.7)";
          ctx.font = "9px monospace";
          ctx.textAlign = "center";
          ctx.fillText(j.name.split(" ")[0], x, y + 18);
        });
      }

      // Priority corridors (ambulance paths)
      if (ambulances && ambulances.length > 0) {
        ambulances.forEach(a => {
          const startX = W * 0.1;
          const endX = W * 0.9;
          const y = H * 0.3 + Math.sin(timeRef.current * 2) * 5;

          ctx.strokeStyle = `rgba(239, 68, 68, ${0.3 + Math.sin(timeRef.current * 5) * 0.2})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 4]);
          ctx.beginPath();
          ctx.moveTo(startX, y);
          ctx.lineTo(endX, y);
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      animFrame.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animFrame.current);
  }, [junctions, ambulances]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={350}
      className="w-full rounded-xl border border-white/[0.06]"
      style={{ background: "#080a12" }}
    />
  );
};

// ─── Mini Congestion Bar Chart ────────────────────────────────────────────────
const CongestionChart = ({ data }) => {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-1.5 h-24">
      {data.map((d, i) => {
        const h = (d.value / maxVal) * 100;
        const color = d.value > 0.7 ? "#ef4444" : d.value > 0.4 ? "#f59e0b" : "#22c55e";
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full rounded-t-sm transition-all duration-700" style={{ height: `${h}%`, backgroundColor: color + "60", borderTop: `2px solid ${color}` }} />
            <span className="text-[8px] text-white/30 truncate w-full text-center">{d.label.split(" ")[0]}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── Timeline / Activity Feed ─────────────────────────────────────────────────
const ActivityFeed = ({ events }) => (
  <div className="space-y-2 max-h-64 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
    {events.map((e, i) => (
      <div key={i} className="flex items-start gap-3 p-2 rounded-lg border border-white/[0.04] hover:border-white/[0.08] transition-colors" style={{ background: "rgba(255,255,255,0.02)" }}>
        <div className="mt-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: e.color || "#6366f1" }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-white/80 leading-relaxed">{e.message}</p>
          <p className="text-[10px] text-white/25 mt-0.5 font-mono">{e.time}</p>
        </div>
        {e.badge && <StatusBadge status={e.badge} />}
      </div>
    ))}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE PANELS
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
const AdminPanel = ({ junctions, hospitals, analytics, events, ambulances }) => (
  <div className="space-y-5">
    {/* Metrics Row */}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <MetricCard icon={Siren} label="Total Dispatches" value={analytics.totalDispatches} accent="#ef4444" />
      <MetricCard icon={Clock} label="Avg Response" value={analytics.avgResponseTime} unit="min" accent="#f59e0b" />
      <MetricCard icon={GitBranch} label="Corridors Today" value={analytics.corridorsActivated} accent="#8b5cf6" />
      <MetricCard icon={Zap} label="Signal Overrides" value={analytics.signalOverrides} accent="#06b6d4" />
    </div>

    {/* Canvas + Congestion */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <div className="rounded-xl border border-white/[0.06] p-3" style={{ background: "rgba(255,255,255,0.02)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-white/50 uppercase tracking-widest">Live Network View</span>
            <div className="flex items-center gap-2">
              <PulsingDot color="#22c55e" />
              <span className="text-[10px] text-white/30 font-mono">STREAMING</span>
            </div>
          </div>
          <TrafficCanvas junctions={junctions} ambulances={ambulances} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Junction Congestion</p>
          <CongestionChart data={junctions.map(j => ({ label: j.name, value: j.congestion }))} />
        </div>
        <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Qdrant Vector DB</p>
          <div className="space-y-2">
            {["traffic_vectors", "route_embeddings", "incident_history"].map(c => (
              <div key={c} className="flex items-center justify-between text-xs">
                <span className="text-white/40 font-mono">{c}</span>
                <span className="text-white/70 font-mono">{QdrantDB.getAll(c).length} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    {/* Junctions Table + Activity */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Junction Status</p>
        <div className="space-y-1.5">
          {junctions.map(j => (
            <div key={j.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.03] transition-colors">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: j.congestion > 0.7 ? "#ef4444" : j.congestion > 0.4 ? "#f59e0b" : "#22c55e" }} />
                <span className="text-xs text-white/70">{j.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-white/30 font-mono">{j.vehicleCount} veh</span>
                <StatusBadge status={j.signalState} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Live Activity</p>
        <ActivityFeed events={events} />
      </div>
    </div>
  </div>
);

// ─── Paramedic (EMR) Panel ────────────────────────────────────────────────────
const ParamedicPanel = ({ hospitals, junctions, onDispatch, activeDispatch, events }) => {
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedJunction, setSelectedJunction] = useState(null);
  const [dispatching, setDispatching] = useState(false);

  const handleDispatch = async () => {
    if (!selectedHospital || !selectedJunction) return;
    setDispatching(true);
    await onDispatch({ hospital: selectedHospital, junction: selectedJunction });
    setDispatching(false);
  };

  return (
    <div className="space-y-5">
      {/* Active Dispatch Banner */}
      {activeDispatch && (
        <div className="rounded-xl border border-red-500/30 p-4 animate-pulse" style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(239,68,68,0.03))" }}>
          <div className="flex items-center gap-3">
            <Siren size={24} className="text-red-400" />
            <div className="flex-1">
              <p className="text-sm font-bold text-red-300">ACTIVE DISPATCH — {activeDispatch.dispatchId}</p>
              <p className="text-xs text-red-400/70">Priority corridor enabled • ETA: {activeDispatch.eta} min</p>
            </div>
            <StatusBadge status="PRIORITY" />
          </div>
        </div>
      )}

      {/* Hospital Selection */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Select Destination Hospital</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {hospitals.map(h => (
            <button
              key={h.id}
              onClick={() => setSelectedHospital(h)}
              className={`text-left p-3 rounded-lg border transition-all ${selectedHospital?.id === h.id ? "border-red-500/50 bg-red-500/10" : "border-white/[0.06] hover:border-white/[0.12] bg-white/[0.02]"}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-white/80">{h.name}</span>
                <StatusBadge status={h.status} />
              </div>
              <div className="flex items-center gap-3 text-[10px] text-white/40">
                <span>{h.area}</span>
                <span>•</span>
                <span>{h.beds} beds</span>
                <span>•</span>
                <span className="text-emerald-400">{h.eta} min ETA</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Pickup Junction */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Incident Location (Junction)</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {junctions.map(j => (
            <button
              key={j.id}
              onClick={() => setSelectedJunction(j)}
              className={`p-2 rounded-lg border text-center transition-all ${selectedJunction?.id === j.id ? "border-red-500/50 bg-red-500/10" : "border-white/[0.06] hover:border-white/[0.12]"}`}
            >
              <span className="text-[11px] text-white/70 block">{j.name.split(" ").slice(0, 2).join(" ")}</span>
              <span className="text-[9px] text-white/30 font-mono">{(j.congestion * 100).toFixed(0)}% load</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dispatch Button */}
      <button
        onClick={handleDispatch}
        disabled={!selectedHospital || !selectedJunction || dispatching}
        className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        style={{
          background: selectedHospital && selectedJunction ? "linear-gradient(135deg, #dc2626, #ef4444)" : "rgba(255,255,255,0.05)",
          color: selectedHospital && selectedJunction ? "#fff" : "rgba(255,255,255,0.3)",
          boxShadow: selectedHospital && selectedJunction ? "0 0 30px rgba(239,68,68,0.3)" : "none",
        }}
      >
        {dispatching ? "Activating Priority Corridor..." : "Dispatch Ambulance & Activate Corridor"}
      </button>

      {/* Recent Activity */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Dispatch Log</p>
        <ActivityFeed events={events.filter(e => e.role === "PARAMEDIC" || e.type === "dispatch")} />
      </div>
    </div>
  );
};

// ─── Police Officer Panel ─────────────────────────────────────────────────────
const PolicePanel = ({ junctions, ambulances, events, onOverrideSignal }) => {
  const [selectedJunction, setSelectedJunction] = useState(null);

  return (
    <div className="space-y-5">
      {/* Active Ambulances Alerts */}
      {ambulances.length > 0 && (
        <div className="space-y-2">
          {ambulances.map((a, i) => (
            <div key={i} className="rounded-xl border border-amber-500/30 p-3 flex items-center gap-3" style={{ background: "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(245,158,11,0.02))" }}>
              <div className="animate-pulse"><Siren size={20} className="text-amber-400" /></div>
              <div className="flex-1">
                <p className="text-xs font-bold text-amber-300">INCOMING: {a.dispatchId}</p>
                <p className="text-[10px] text-amber-400/60">Route: {a.junction} → {a.hospital} • ETA {a.eta} min</p>
              </div>
              <button
                onClick={() => onOverrideSignal(a.junctionIds || [junctions[0]?.id])}
                className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors"
              >
                Clear Path
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Nearby Junctions with Controls */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Nearby Junction Control</p>
        <div className="space-y-2">
          {junctions.slice(0, 4).map(j => (
            <div
              key={j.id}
              className={`p-3 rounded-lg border transition-all cursor-pointer ${selectedJunction?.id === j.id ? "border-blue-500/40 bg-blue-500/10" : "border-white/[0.06] hover:border-white/[0.10]"}`}
              onClick={() => setSelectedJunction(j)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white/80">{j.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-white/30 font-mono">{j.vehicleCount} vehicles</span>
                    <span className="text-[10px] text-white/20">•</span>
                    <span className="text-[10px] text-white/30 font-mono">{j.avgWaitTime}s avg wait</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={j.signalState} />
                  <button
                    onClick={(e) => { e.stopPropagation(); onOverrideSignal([j.id]); }}
                    className="px-2 py-1 rounded text-[9px] font-bold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/30 transition-colors"
                  >
                    Override
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Congestion Heatmap */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Area Congestion</p>
        <div className="grid grid-cols-4 gap-1">
          {junctions.map(j => {
            const intensity = j.congestion;
            const r = Math.floor(intensity * 239);
            const g = Math.floor((1 - intensity) * 200);
            return (
              <div
                key={j.id}
                className="aspect-square rounded-md flex items-center justify-center"
                style={{ backgroundColor: `rgba(${r}, ${g}, 50, 0.3)`, border: `1px solid rgba(${r}, ${g}, 50, 0.2)` }}
              >
                <span className="text-[8px] text-white/50 text-center leading-tight">{j.name.split(" ")[0]}<br />{(intensity * 100).toFixed(0)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Activity */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Officer Activity Log</p>
        <ActivityFeed events={events.filter(e => e.role === "POLICE" || e.type === "override")} />
      </div>
    </div>
  );
};

// ─── Signal Control Unit Panel ────────────────────────────────────────────────
const SignalPanel = ({ junctions, ambulances, systemState }) => {
  const [overrideMode, setOverrideMode] = useState(false);

  return (
    <div className="space-y-5">
      {/* System State */}
      <div className="rounded-xl border border-white/[0.06] p-4 flex items-center justify-between" style={{ background: "rgba(255,255,255,0.02)" }}>
        <div>
          <p className="text-xs text-white/40 uppercase tracking-widest">System Mode</p>
          <p className="text-lg font-black text-white/90 mt-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{systemState}</p>
        </div>
        <StatusBadge status={systemState} />
      </div>

      {/* Signal Grid */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest">Signal Matrix</p>
          <button
            onClick={() => setOverrideMode(!overrideMode)}
            className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors ${overrideMode ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" : "bg-white/5 text-white/40 border border-white/10"}`}
          >
            {overrideMode ? "Override Active" : "Manual Override"}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {junctions.map(j => {
            const isPriority = j.signalState === "PRIORITY_GREEN";
            return (
              <div
                key={j.id}
                className="rounded-xl border p-3 text-center transition-all"
                style={{
                  borderColor: isPriority ? "rgba(6,182,212,0.4)" : "rgba(255,255,255,0.06)",
                  background: isPriority ? "rgba(6,182,212,0.08)" : "rgba(255,255,255,0.02)",
                  boxShadow: isPriority ? "0 0 20px rgba(6,182,212,0.15)" : "none",
                }}
              >
                {/* Traffic Light Visual */}
                <div className="inline-flex flex-col gap-1 p-2 rounded-lg bg-black/40 mb-2">
                  <div className={`w-4 h-4 rounded-full mx-auto ${j.signalState === "RED" ? "bg-red-500 shadow-lg shadow-red-500/50" : "bg-red-500/20"}`} />
                  <div className={`w-4 h-4 rounded-full mx-auto ${j.signalState === "AMBER" ? "bg-amber-500 shadow-lg shadow-amber-500/50" : "bg-amber-500/20"}`} />
                  <div className={`w-4 h-4 rounded-full mx-auto ${j.signalState === "GREEN" || j.signalState === "PRIORITY_GREEN" ? "bg-emerald-500 shadow-lg shadow-emerald-500/50" : "bg-emerald-500/20"}`} />
                </div>
                <p className="text-[10px] text-white/60 font-semibold">{j.name.split(" ").slice(0, 2).join(" ")}</p>
                <p className="text-[9px] text-white/25 font-mono mt-0.5">{j.vehicleCount} queued</p>
                {isPriority && <p className="text-[8px] text-cyan-400 font-bold mt-1 animate-pulse">🚨 PRIORITY</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Timing Config */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Cycle Configuration</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Green Phase", value: "45s", color: "#22c55e" },
            { label: "Amber Phase", value: "5s", color: "#f59e0b" },
            { label: "Red Phase", value: "60s", color: "#ef4444" },
          ].map((c, i) => (
            <div key={i} className="text-center p-3 rounded-lg border border-white/[0.06]">
              <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ backgroundColor: c.color }} />
              <p className="text-lg font-black text-white/80 font-mono">{c.value}</p>
              <p className="text-[9px] text-white/30 uppercase tracking-wider">{c.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* TDPCL Priority Algorithm Info */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">TDPCL Algorithm Status</p>
        <div className="space-y-2">
          {[
            { label: "Dynamic Routing Engine", status: "ACTIVE", color: "#22c55e" },
            { label: "Predictive Congestion Model", status: "ACTIVE", color: "#22c55e" },
            { label: "Priority Corridor Generator", status: ambulances.length > 0 ? "ENGAGED" : "STANDBY", color: ambulances.length > 0 ? "#ef4444" : "#f59e0b" },
            { label: "Adaptive Signal Control", status: "ACTIVE", color: "#22c55e" },
            { label: "Vector Similarity Search", status: "ACTIVE", color: "#22c55e" },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <PulsingDot color={item.color} size={6} />
                <span className="text-xs text-white/60">{item.label}</span>
              </div>
              <span className="text-[10px] font-mono font-bold" style={{ color: item.color }}>{item.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APPLICATION
// ═══════════════════════════════════════════════════════════════════════════════
export default function TDPCLDemo() {
  const [role, setRole] = useState(null);
  const [junctions, setJunctions] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [events, setEvents] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [systemState, setSystemState] = useState("NORMAL");
  const [wsStatus, setWsStatus] = useState({ connected: false, latency: 0 });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeDispatch, setActiveDispatch] = useState(null);
  const tickRef = useRef(null);

  const addEvent = useCallback((message, type = "info", eventRole = null, badge = null) => {
    const colors = { info: "#6366f1", dispatch: "#ef4444", override: "#f59e0b", success: "#22c55e" };
    setEvents(prev => [{
      message,
      time: new Date().toLocaleTimeString(),
      color: colors[type] || colors.info,
      role: eventRole,
      type,
      badge,
    }, ...prev].slice(0, 50));
  }, []);

  // Data polling
  useEffect(() => {
    if (!role) return;

    const loadData = async () => {
      const [j, h, a, ws] = await Promise.all([
        API.getJunctions(),
        API.getHospitals(),
        API.getAnalytics(),
        API.wsConnect(),
      ]);
      setJunctions(j);
      setHospitals(h);
      setAnalytics(a);
      setWsStatus(ws);
    };

    loadData();
    tickRef.current = setInterval(loadData, 3000);
    return () => clearInterval(tickRef.current);
  }, [role]);

  // Seed initial events
  useEffect(() => {
    if (!role) return;
    const seeds = [
      { msg: "System initialized — TDPCL v2.4 online", type: "success" },
      { msg: "Qdrant vector DB connected (3 collections)", type: "info" },
      { msg: "FastAPI backend: all endpoints healthy", type: "info" },
      { msg: "WebSocket stream established — real-time mode", type: "success" },
      { msg: "AI prediction model loaded (congestion forecast)", type: "info" },
    ];
    seeds.forEach((s, i) => setTimeout(() => addEvent(s.msg, s.type), i * 400));
  }, [role, addEvent]);

  const handleDispatch = async (data) => {
    const result = await API.dispatchAmbulance({
      hospital: data.hospital.name,
      junction: data.junction.name,
      eta: data.hospital.eta,
    });
    setActiveDispatch({ ...result, ...data, hospital: data.hospital.name, junction: data.junction.name });
    setAmbulances(prev => [...prev, { ...result, hospital: data.hospital.name, junction: data.junction.name, eta: data.hospital.eta, junctionIds: [data.junction.id] }]);
    setSystemState("PRIORITY");
    addEvent(`🚨 Ambulance ${result.dispatchId} dispatched: ${data.junction.name} → ${data.hospital.name}`, "dispatch", "PARAMEDIC", "DISPATCHED");
    addEvent(`Priority corridor activated — ${data.junction.name} signals overridden`, "override", "SIGNAL", "PRIORITY");

    // Auto-clear after 30s
    setTimeout(() => {
      setAmbulances(prev => prev.filter(a => a.dispatchId !== result.dispatchId));
      setActiveDispatch(null);
      setSystemState("RECOVERY");
      addEvent(`✅ ${result.dispatchId} reached destination. Corridor deactivated.`, "success", "PARAMEDIC", "COMPLETED");
      setTimeout(() => setSystemState("NORMAL"), 8000);
    }, 30000);

    return result;
  };

  const handleOverrideSignal = (junctionIds) => {
    addEvent(`Signal override triggered for ${junctionIds.length} junction(s) — priority green activated`, "override", "POLICE", "PRIORITY");
    API.triggerPriorityCorridor(junctionIds, "MANUAL");
  };

  // ─── Role Selection Screen ──────────────────────────────────────────────────
  if (!role) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: "linear-gradient(145deg, #050608 0%, #0a0d14 40%, #0d1017 100%)", fontFamily: "'DM Sans', sans-serif" }}>
        
        {/* Navigation back to main app */}
        <div className="absolute top-4 left-4">
          <a href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm font-medium">
            <ChevronRight className="rotate-180" size={16} />
            Back to Main App
          </a>
        </div>

        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/[0.08] mb-6" style={{ background: "rgba(255,255,255,0.03)" }}>
              <PulsingDot color="#6366f1" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-semibold">Traffic Dynamic Priority Control Layer</span>
            </div>
            <h1 className="text-4xl font-extrabold text-white mb-2" style={{ fontFamily: "'Sora', sans-serif", letterSpacing: "-0.02em" }}>
              TDPCL<span className="text-indigo-400">.</span>
            </h1>
            <p className="text-sm text-white/30 max-w-md mx-auto leading-relaxed">
              AI-powered emergency corridor management for Bengaluru's traffic network. Select your role to access the interactive system demo.
            </p>
          </div>

          {/* Role Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(ROLES).map(([key, r]) => (
              <button
                key={key}
                onClick={() => setRole(key)}
                className="group text-left p-5 rounded-xl border border-white/[0.06] hover:border-white/[0.15] transition-all duration-300"
                style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)" }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2.5 rounded-lg transition-colors" style={{ background: `${r.color}15` }}>
                    <r.icon size={20} style={{ color: r.color }} />
                  </div>
                  <ChevronRight size={16} className="text-white/10 group-hover:text-white/30 transition-colors mt-1" />
                </div>
                <p className="text-sm font-bold text-white/80 mb-0.5">{r.label}</p>
                <p className="text-[11px] text-white/30">
                  {key === "ADMIN" && "Full system oversight, analytics & configuration"}
                  {key === "PARAMEDIC" && "Dispatch ambulances & activate priority corridors"}
                  {key === "POLICE" && "Control nearby signals & assist emergency vehicles"}
                  {key === "SIGNAL" && "Monitor and manage traffic signal operations"}
                </p>
              </button>
            ))}
          </div>

          {/* Tech Stack Footer */}
          <div className="flex items-center justify-center gap-4 mt-8">
            {[
              { icon: Cpu, label: "FastAPI" },
              { icon: Database, label: "Qdrant" },
              { icon: Layers, label: "React" },
              { icon: Wifi, label: "WebSocket" },
            ].map((t, i) => (
              <div key={i} className="flex items-center gap-1.5 text-white/15">
                <t.icon size={12} />
                <span className="text-[9px] uppercase tracking-wider">{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─── Main App Shell ─────────────────────────────────────────────────────────
  const CurrentRole = ROLES[role];

  return (
    <div className="min-h-screen pb-10" style={{ background: "linear-gradient(145deg, #050608 0%, #0a0d14 40%, #0d1017 100%)", fontFamily: "'DM Sans', sans-serif" }}>

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06]" style={{ background: "rgba(5,6,8,0.85)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/5">
              {sidebarOpen ? <X size={18} className="text-white/60" /> : <Menu size={18} className="text-white/60" />}
            </button>
            <h1 className="text-base font-extrabold text-white/90 flex items-center gap-2" style={{ fontFamily: "'Sora', sans-serif", letterSpacing: "-0.02em" }}>
              TDPCL<span style={{ color: CurrentRole.color }}>.</span>
            </h1>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/[0.06]" style={{ background: `${CurrentRole.color}10` }}>
              <CurrentRole.icon size={12} style={{ color: CurrentRole.color }} />
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: CurrentRole.color }}>{CurrentRole.label}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <PulsingDot color={wsStatus.connected ? "#22c55e" : "#ef4444"} size={6} />
              <span className="text-[10px] text-white/30 font-mono">{wsStatus.latency}ms</span>
            </div>
            {systemState !== "NORMAL" && (
              <div className="hidden sm:block">
                <StatusBadge status={systemState} />
              </div>
            )}
            <button
              onClick={() => { setRole(null); setEvents([]); setAmbulances([]); setActiveDispatch(null); setSystemState("NORMAL"); }}
              className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
            >
              <LogOut size={16} className="text-white/30" />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-5">
        {role === "ADMIN" && <AdminPanel junctions={junctions} hospitals={hospitals} analytics={analytics} events={events} ambulances={ambulances} />}
        {role === "PARAMEDIC" && <ParamedicPanel hospitals={hospitals} junctions={junctions} onDispatch={handleDispatch} activeDispatch={activeDispatch} events={events} />}
        {role === "POLICE" && <PolicePanel junctions={junctions} ambulances={ambulances} events={events} onOverrideSignal={handleOverrideSignal} />}
        {role === "SIGNAL" && <SignalPanel junctions={junctions} ambulances={ambulances} systemState={systemState} />}
      </main>

      {/* Bottom Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-white/[0.04] py-2 px-4" style={{ background: "rgba(5,6,8,0.9)", backdropFilter: "blur(12px)" }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[9px] text-white/20 font-mono">TDPCL v2.4.0</span>
            <span className="text-[9px] text-white/10">|</span>
            <span className="text-[9px] text-white/20 font-mono">FastAPI + Qdrant + React</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[9px] text-white/20 font-mono">{junctions.length} junctions</span>
            <span className="text-[9px] text-white/20 font-mono">{hospitals.length} hospitals</span>
            <span className="text-[9px] text-white/20 font-mono">{QdrantDB.getAll("incident_history").length} vectors</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
