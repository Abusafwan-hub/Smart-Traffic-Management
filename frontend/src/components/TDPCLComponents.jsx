import React, { useRef, useEffect, useState, useContext } from 'react';
import { Siren, Clock, GitBranch, Zap, ChevronRight, Activity, Shield, Heart, MapPin, Radio } from 'lucide-react';
import { TDPCLContext } from '../context/TDPCLContext';

// ─── Shared Components ────────────────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const colors = {
    ACTIVE: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    DISPATCHED: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    COMPLETED: "bg-slate-500/20 text-slate-400 border-slate-500/30",
    PRIORITY: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    AVAILABLE: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    FULL: "bg-red-500/20 text-red-300 border-red-500/30",
    RED: "bg-red-500/20 text-red-300 border-red-500/30",
    GREEN: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    AMBER: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    PRIORITY_GREEN: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    NORMAL: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    RECOVERY: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    URGENT: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  };
  return (
    <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border rounded-full ${colors[status] || colors.ACTIVE}`}>
      {status?.replace("_", " ")}
    </span>
  );
};

export const MetricCard = ({ icon: Icon, label, value, unit, accent }) => (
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

export const PulsingDot = ({ color = "#22c55e", size = 8 }) => (
  <span className="relative inline-flex">
    <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ backgroundColor: color, width: size, height: size }} />
    <span className="relative inline-flex rounded-full" style={{ backgroundColor: color, width: size, height: size }} />
  </span>
);

export const TrafficCanvas = ({ junctions, ambulances }) => {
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

          const gradient = ctx.createRadialGradient(x, y, 0, x, y, 30);
          gradient.addColorStop(0, congColor + "40");
          gradient.addColorStop(1, "transparent");
          ctx.fillStyle = gradient;
          ctx.fillRect(x - 30, y - 30, 60, 60);

          ctx.fillStyle = congColor;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255,255,255,0.7)";
          ctx.font = "9px monospace";
          ctx.textAlign = "center";
          ctx.fillText(j.name.split(" ")[0], x, y + 18);
        });
      }

      // Priority corridors
      if (ambulances && ambulances.length > 0) {
        ambulances.forEach(() => {
          const startX = W * 0.1;
          const endX = W * 0.9;
          const y = H * 0.3 + Math.sin(timeRef.current * 2) * 5;

          ctx.strokeStyle = `rgba(6, 182, 212, ${0.3 + Math.sin(timeRef.current * 5) * 0.2})`;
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

export const CongestionChart = ({ data }) => {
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

export const ActivityFeed = ({ events }) => (
  <div className="space-y-2 max-h-64 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
    {events.map((e, i) => (
      <div key={i} className="flex items-start gap-3 p-2 rounded-lg border border-white/[0.04] hover:border-white/[0.08] transition-colors" style={{ background: "rgba(255,255,255,0.02)" }}>
        <div className="mt-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: e.color || "#6366f1", boxShadow: `0 0 10px ${e.color || "#6366f1"}` }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-white/80 leading-relaxed">{e.message}</p>
          <div className="flex items-center gap-2 mt-0.5">
             <p className="text-[10px] text-white/25 font-mono">{e.time}</p>
             {e.role && <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white/50">{e.role === "PARAMEDIC" ? "AMBULANCE" : e.role === "HOSPITAL" ? "HOSPITAL" : e.role === "POLICE" ? "POLICE" : e.role}</span>}
          </div>
        </div>
        {e.badge && <StatusBadge status={e.badge} />}
      </div>
    ))}
  </div>
);

// ─── Panels ───────────────────────────────────────────────────────────────────

export const AdminPanel = () => {
  const { junctions, hospitals, analytics, events, ambulances, QdrantDB } = useContext(TDPCLContext);
  const [logTab, setLogTab] = useState("ALL");
  const filteredEvents = logTab === "ALL" ? events : events.filter(e => e.role === logTab);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard icon={Siren} label="Total Dispatches" value={analytics.totalDispatches} accent="#ef4444" />
        <MetricCard icon={Clock} label="Avg Response" value={analytics.avgResponseTime} unit="min" accent="#f59e0b" />
        <MetricCard icon={GitBranch} label="Corridors Today" value={analytics.corridorsActivated} accent="#8b5cf6" />
        <MetricCard icon={Zap} label="Signal Overrides" value={analytics.signalOverrides} accent="#06b6d4" />
      </div>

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
            <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">System Data Records</p>
            <div className="space-y-2">
              {[
                { k: "traffic_vectors", l: "Live Traffic Data" },
                { k: "route_embeddings", l: "Clear Paths Secured" },
                { k: "incident_history", l: "Total Dispatches" }
              ].map(c => (
                <div key={c.k} className="flex items-center justify-between text-xs">
                  <span className="text-white/40 font-mono">{c.l}</span>
                  <span className="text-white/70 font-mono">{QdrantDB.getAll(c.k).length} records</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Junction Status</p>
          <div className="space-y-1.5 h-64 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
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
          <div className="flex items-center justify-between mb-3">
             <p className="text-xs font-semibold text-white/50 uppercase tracking-widest">Master System Logs</p>
             <div className="flex gap-1 bg-black/20 p-1 rounded-lg">
               {["ALL", "PARAMEDIC", "POLICE", "HOSPITAL"].map(t => (
                 <button key={t} onClick={() => setLogTab(t)} className={`text-[9px] px-2 py-1 rounded transition-colors ${logTab===t ? 'bg-white/20 text-white' : 'text-white/40 hover:text-white/80'}`}>{t === "PARAMEDIC" ? "AMBULANCE" : t}</button>
               ))}
             </div>
          </div>
          <ActivityFeed events={filteredEvents} />
        </div>
      </div>
    </div>
  );
};

export const ParamedicPanel = () => {
  const { hospitals, junctions, dispatchAmbulance, activeDispatch, events } = useContext(TDPCLContext);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedJunction, setSelectedJunction] = useState(null);
  const [dispatching, setDispatching] = useState(false);

  // Exclude full hospitals unless it's a massive emergency
  const availableHospitals = hospitals.filter(h => h.status !== "FULL");

  const handleDispatch = async () => {
    if (!selectedHospital || !selectedJunction) return;
    setDispatching(true);
    await dispatchAmbulance({ hospital: selectedHospital, junction: selectedJunction });
    setDispatching(false);
  };

  return (
    <div className="space-y-5">
      {activeDispatch && (
        <div className="rounded-xl border border-cyan-500/30 p-4 animate-pulse" style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(6,182,212,0.03))" }}>
          <div className="flex items-center gap-3">
            <Siren size={24} className="text-cyan-400" />
            <div className="flex-1">
              <p className="text-sm font-bold text-cyan-300">ACTIVE DISPATCH — {activeDispatch.dispatchId}</p>
              <p className="text-xs text-cyan-400/70">Priority corridor enabled • ETA: {activeDispatch.eta} min</p>
            </div>
            <StatusBadge status="PRIORITY" />
          </div>
        </div>
      )}

      {/* Hospital Selection */}
      <div className="rounded-xl border border-emerald-500/20 p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-emerald-400/70 uppercase tracking-widest mb-3 flex items-center gap-2"><Heart size={14}/> Select Verified Destination</p>
        {availableHospitals.length === 0 && <p className="text-sm text-red-400">All regional hospitals are currently at full capacity.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {availableHospitals.map(h => (
            <button
              key={h.id}
              onClick={() => setSelectedHospital(h)}
              className={`text-left p-3 rounded-lg border transition-all ${selectedHospital?.id === h.id ? "border-cyan-500/50 bg-cyan-500/10" : "border-white/[0.06] hover:border-white/[0.12] bg-white/[0.02]"}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-white/80">{h.name}</span>
                <StatusBadge status={h.status} />
              </div>
              <div className="flex items-center gap-3 text-[10px] text-white/40">
                <span>{h.area}</span>
                <span>•</span>
                <span className="text-white/80 font-bold">{h.beds} beds available</span>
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
              className={`p-2 rounded-lg border text-center transition-all ${selectedJunction?.id === j.id ? "border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]" : "border-white/[0.06] hover:border-white/[0.12]"}`}
            >
              <span className="text-[11px] text-white/70 block">{j.name.split(" ").slice(0, 2).join(" ")}</span>
              <span className="text-[9px] text-white/30 font-mono">{(j.congestion * 100).toFixed(0)}% load</span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleDispatch}
        disabled={!selectedHospital || !selectedJunction || dispatching || activeDispatch}
        className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        style={{
          background: selectedHospital && selectedJunction ? "linear-gradient(135deg, #0891b2, #06b6d4)" : "rgba(255,255,255,0.05)",
          color: selectedHospital && selectedJunction ? "#fff" : "rgba(255,255,255,0.3)",
          boxShadow: selectedHospital && selectedJunction ? "0 0 30px rgba(6,182,212,0.3)" : "none",
        }}
      >
        {dispatching ? "Activating Priority Corridor..." : activeDispatch ? "Ambulance En Route" : "Dispatch Ambulance & Activate Corridor"}
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
            <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Hospital Alerts Log</p>
            <ActivityFeed events={events.filter(e => e.role === "HOSPITAL" || e.type === "alert")} />
          </div>
          <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
            <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Dispatch Log</p>
            <ActivityFeed events={events.filter(e => e.role === "PARAMEDIC" || e.type === "dispatch" || e.type === "override")} />
          </div>
      </div>
    </div>
  );
};

export const PolicePanel = () => {
  const { junctions, ambulances, events, overrideSignal } = useContext(TDPCLContext);
  const [selectedJunction, setSelectedJunction] = useState(null);

  return (
    <div className="space-y-5">
      {ambulances.length > 0 ? (
        <div className="space-y-2">
          {ambulances.map((a, i) => (
            <div key={i} className="rounded-xl border border-cyan-500/40 p-5 flex items-center gap-5 shadow-[0_0_25px_rgba(6,182,212,0.15)]" style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(6,182,212,0.02))" }}>
              <div className="animate-pulse bg-cyan-500/20 p-3 rounded-full"><Siren size={32} className="text-cyan-400" /></div>
              <div className="flex-1">
                <p className="text-sm font-bold text-cyan-300 tracking-wider">ACTIVE EMERGENCY DETECTED: {a.dispatchId}</p>
                <div className="flex items-end gap-3 mt-1">
                  <p className="text-3xl font-black text-cyan-400 tracking-widest font-mono">ETA: <span className="text-white animate-pulse">{a.eta}</span> <span className="text-lg text-cyan-500/60 font-sans">min</span></p>
                </div>
                <p className="text-sm text-cyan-100/60 mt-1 uppercase font-semibold">Route: <span className="text-cyan-400">{a.junction}</span> → <span className="text-cyan-400">{a.hospital}</span></p>
              </div>
              <button
                onClick={() => overrideSignal(a.junctionIds || [junctions[0]?.id], "POLICE")}
                className="px-6 py-4 rounded-xl text-sm font-black uppercase tracking-widest bg-cyan-500/20 text-cyan-100 border-2 border-cyan-500/50 hover:bg-cyan-500/40 transition-colors shadow-[0_0_15px_rgba(6,182,212,0.3)] active:scale-95"
              >
                Clear Traffic Now
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.04] p-4 flex items-center gap-3 bg-white/[0.01]">
            <Shield size={20} className="text-white/20"/>
            <p className="text-sm text-white/40">No emergency vehicles currently traversing sectors.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Area Congestion Heatmap</p>
          <div className="grid grid-cols-4 gap-1">
            {junctions.map(j => {
              const intensity = j.congestion;
              const r = Math.floor(intensity * 239);
              const g = Math.floor((1 - intensity) * 200);
              return (
                <div
                  key={j.id}
                  className="aspect-square rounded-md flex items-center justify-center p-1"
                  style={{ backgroundColor: `rgba(${r}, ${g}, 50, 0.3)`, border: `1px solid rgba(${r}, ${g}, 50, 0.2)` }}
                >
                  <span className="text-[8px] text-white/70 text-center leading-tight font-medium">{j.name.split(" ")[0]}<br />{(intensity * 100).toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.06] p-4 flex flex-col" style={{ background: "rgba(255,255,255,0.02)" }}>
          <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Nearby Junction Control</p>
          <div className="space-y-2 flex-1 overflow-y-auto pr-1" style={{ scrollbarWidth: "none" }}>
            {junctions.map(j => (
              <div
                key={j.id}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${selectedJunction?.id === j.id ? "border-blue-500/40 bg-blue-500/10" : "border-white/[0.06] hover:border-white/[0.10]"}`}
                onClick={() => setSelectedJunction(j)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white/90">{j.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-white/40 font-mono">{j.vehicleCount} vehicles</span>
                      <span className="text-[10px] text-white/40 font-mono">{j.avgWaitTime}s avg wait</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={j.signalState} />
                    <button
                      onClick={(e) => { e.stopPropagation(); overrideSignal([j.id], "POLICE"); }}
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
      </div>

      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Officer Activity Log</p>
        <ActivityFeed events={events.filter(e => e.role === "POLICE" || e.type === "override" || e.type === "dispatch" || e.type === "alert")} />
      </div>
    </div>
  );
};

export const HospitalPanel = () => {
  const { hospitals, events, updateHospitalStatus, issueHospitalAlert, ambulances } = useContext(TDPCLContext);
  const [selectedHospitalId, setSelectedHospitalId] = useState(hospitals[0]?.id || null);
  const [alertText, setAlertText] = useState("");

  const me = hospitals.find(h => h.id === selectedHospitalId) || hospitals[0];

  const handleBedChange = (delta) => {
    if (!me) return;
    const newBeds = Math.max(0, me.beds + delta);
    updateHospitalStatus(me.id, { beds: newBeds });
  };

  const handleBroadcast = () => {
    if (!alertText.trim() || !me) return;
    issueHospitalAlert(me.name, alertText);
    setAlertText("");
  };

  return (
    <div className="space-y-6">
      
      {/* Current Hospital Selection (Mock Auth selection) */}
      <div className="flex items-center gap-3 mb-6 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5">
         <select 
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            className="bg-black/50 border border-white/10 text-white text-sm rounded-lg py-2 px-3 focus:outline-none focus:border-rose-500/50"
         >
           {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
         </select>
         <span className="text-xs text-white/40">Viewing as Administrative User for {me?.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Status Control */}
        <div className="rounded-xl border border-white/[0.06] p-6 relative overflow-hidden" style={{ background: "rgba(255,255,255,0.02)" }}>
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl"></div>
            <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-6">Facility Readiness</p>
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-3xl font-black text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{me?.beds} <span className="text-sm font-normal text-white/40">available beds</span></p>
                <div className="mt-2 inline-block"><StatusBadge status={me?.status} /></div>
              </div>
              
              <div className="flex flex-col gap-2">
                 <button 
                  onClick={() => handleBedChange(1)}
                  className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all text-xl font-bold text-white/80"
                 >+</button>
                 <button 
                  onClick={() => handleBedChange(-1)}
                  disabled={me?.beds === 0}
                  className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 active:scale-95 transition-all text-xl font-bold text-white/80 disabled:opacity-30 disabled:cursor-not-allowed"
                 >-</button>
              </div>
            </div>

            <p className="text-xs text-white/40 leading-relaxed">
              Updating your facility's bed count directly impacts the <strong>Dynamic Routing Engine</strong>. Ambulances will automatically deprioritize your facility if capacity falls to 0.
            </p>
        </div>

        {/* Global Broadcast */}
        <div className="rounded-xl border border-red-500/20 p-6 flex flex-col" style={{ background: "linear-gradient(135deg, rgba(244,63,94,0.05), rgba(0,0,0,0))" }}>
            <p className="text-xs font-semibold text-rose-400 uppercase tracking-widest mb-4 flex items-center gap-2">
               <Activity size={14} /> Network Broadcast Alert
            </p>
            <p className="text-xs text-white/60 mb-4">
              Send critical capacity or diversion alerts to arriving ambulances and paramedics in the field.
            </p>

            <textarea 
              value={alertText}
              onChange={(e) => setAlertText(e.target.value)}
              placeholder={`"We are currently diverting non-critical trauma patients..."`}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-rose-500/50 flex-1 resize-none mb-4"
            />
            
            <button 
              onClick={handleBroadcast}
              disabled={!alertText.trim()}
              className="w-full py-3 bg-rose-500/20 text-rose-300 font-bold tracking-widest uppercase text-xs rounded-xl border border-rose-500/30 hover:bg-rose-500/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Radio size={14} /> Transmit to Dispatches
            </button>
        </div>
      </div>

      {/* Incoming Ambulances */}
      {ambulances.filter(a => a.hospitalId === me?.id).length > 0 && (
         <div className="rounded-xl border border-amber-500/40 p-5 shadow-[0_0_20px_rgba(245,158,11,0.15)] bg-amber-500/10">
             <p className="text-sm font-bold text-amber-500 uppercase flex items-center gap-2 mb-3">
               <Siren size={18} className="animate-pulse" />
               INCOMING EMERGENCY RESPONSE
             </p>
             {ambulances.filter(a => a.hospitalId === me?.id).map((a, idx) => (
                <div key={idx} className="flex justify-between items-center bg-black/40 p-4 rounded-lg border border-amber-500/20 mt-2">
                   <div>
                      <p className="font-bold text-amber-100 text-lg tracking-wider">{a.dispatchId}</p>
                      <p className="text-sm text-amber-500/70 mt-1">Dispatched From: {a.junction}</p>
                   </div>
                   <div className="text-right">
                      <p className="text-4xl font-black text-amber-400 font-mono animate-pulse">{a.eta}<span className="text-sm text-amber-500/50 ml-1">min</span></p>
                      <p className="text-[10px] text-amber-500/50 uppercase tracking-widest font-bold mt-1">Live ETA</p>
                   </div>
                </div>
             ))}
         </div>
      )}

      {/* Network Overview */}
      <div className="rounded-xl border border-white/[0.06] p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">Regional Hospital Matrix & Logs</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2" style={{ scrollbarWidth: "none" }}>
            {hospitals.map(h => (
              <div key={h.id} className="p-3 border border-white/5 rounded-lg flex items-center justify-between bg-white/[0.01]">
                 <div>
                    <p className="text-sm font-semibold text-white/90">{h.name} {h.id === me.id && <span className="text-[10px] text-rose-400 font-bold ml-1">(YOU)</span>}</p>
                    <p className="text-[10px] text-white/40">{h.area}</p>
                 </div>
                 <div className="text-right">
                    <p className="text-sm font-bold text-white/80">{h.beds} beds</p>
                    <StatusBadge status={h.status} />
                 </div>
              </div>
            ))}
          </div>
          <div>
            <ActivityFeed events={events.filter(e => e.role === "HOSPITAL" || e.type === "alert" || e.type === "dispatch")} />
          </div>
        </div>
      </div>

    </div>
  );
};
