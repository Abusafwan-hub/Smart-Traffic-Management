import React, { useContext } from 'react';
import { Shield, Settings, Heart, Radio, Activity, LogOut } from 'lucide-react';
import { PulsingDot } from './TDPCLComponents';
import { AuthContext } from '../context/AuthContext';
import { TDPCLContext } from '../context/TDPCLContext';
import { Outlet, Navigate } from 'react-router-dom';

const ROLE_CONFIG = {
  admin: { label: "System Administrator", icon: Settings, color: "#6366f1", welcome: "Platform analytics and system health overview." },
  ambulance: { label: "Emergency Medical Responder", icon: Heart, color: "#06b6d4", welcome: "Initiate emergency dispatches and activate priority corridors." },
  hospital: { label: "Facility Administrator", icon: Activity, color: "#f43f5e", welcome: "Manage hospital capacity and broadcast network alerts." },
  police: { label: "Traffic Control Officer", icon: Shield, color: "#3b82f6", welcome: "Monitor incoming dispatches and manually override signals." },
};

const TDPCLShell = () => {
  const { user, logout } = useContext(AuthContext);
  const tdpclContext = useContext(TDPCLContext);

  if (!user) return <Navigate to="/" />;

  const conf = ROLE_CONFIG[user.role] || ROLE_CONFIG.admin;
  const RoleIcon = conf.icon;
  const wsStatus = tdpclContext?.wsStatus || { latency: 0 };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(145deg, #050608 0%, #0a0d14 40%, #0d1017 100%)", fontFamily: "'DM Sans', sans-serif" }}>
      
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06]" style={{ background: "rgba(5,6,8,0.85)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-6">
            {/* Branding */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <Activity size={16} className="text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-black text-white tracking-widest uppercase">TDPCL Core</p>
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span></span>
                  <p className="text-[9px] text-white/40 font-mono tracking-widest">{wsStatus.latency}ms</p>
                </div>
              </div>
            </div>

            <div className="hidden md:block w-px h-6 bg-white/[0.06]" />

            {/* Current Role Pill */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/[0.06]" style={{ background: "rgba(255,255,255,0.02)" }}>
              <RoleIcon size={12} style={{ color: conf.color }} />
              <span className="text-[10px] uppercase tracking-wider font-bold text-white/70">{conf.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 text-right">
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-white">{user.name}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-widest">{user.role}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white/80 uppercase">
                {user.name.charAt(0)}
              </div>
            </div>
            
            <button 
              onClick={logout}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors border border-transparent hover:border-red-500/20"
            >
              <LogOut size={16} />
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 pt-8 pb-12">
        
        {/* Module Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.06] mb-3" style={{ background: "rgba(255,255,255,0.02)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: conf.color }} />
              <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-white/40">Active Module</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white/90 tracking-tight" style={{ fontFamily: "'Sora', sans-serif" }}>
              {conf.label} Terminal
            </h1>
            <p className="text-sm text-white/40 mt-1">{conf.welcome}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase font-mono text-white/30">{new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
            <p className="text-[10px] text-emerald-400/50 uppercase font-bold tracking-widest mt-1 text-right">System Optimal</p>
          </div>
        </div>

        {/* Content specific to the role */}
        <Outlet />

      </main>
    </div>
  );
};

export default TDPCLShell;
