import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { SocketContext } from '../context/SocketContext';
import LiveMap from '../components/LiveMap';
import { ShieldAlert, AlertTriangle, Radio } from 'lucide-react';

const PoliceDashboard = () => {
  const { socket } = useContext(SocketContext);
  const [activeEmergencies, setActiveEmergencies] = useState({});

  useEffect(() => {
    // Initial fetch of active emergencies
    axios.get('http://localhost:5000/api/emergencies/active')
      .then(res => {
        const emergenciesMap = {};
        res.data.forEach(em => {
          emergenciesMap[em._id] = em;
        });
        setActiveEmergencies(emergenciesMap);
      })
      .catch(err => console.error(err));

    if (socket) {
      socket.on('police_alert', (data) => {
        setActiveEmergencies(prev => ({
          ...prev,
          [data.emergency_id]: { 
             ...prev[data.emergency_id], 
             ...data 
          }
        }));
      });

      socket.on('emergency_resolved', (data) => {
        setActiveEmergencies(prev => {
           const newAll = { ...prev };
           delete newAll[data.emergency_id];
           return newAll;
        });
      });
    }
  }, [socket]);

  const emergencyArray = Object.keys(activeEmergencies).map(key => activeEmergencies[key]);

  return (
    <div className="h-full flex flex-col gap-6">
      <header className="flex justify-between items-center bg-slate-800/80 p-6 rounded-2xl border border-slate-700/50 shadow-lg">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-blue-500" />
            Traffic Control Command
          </h1>
          <p className="text-slate-400 mt-1">Monitor live corridors and manage intersections overrides</p>
        </div>
        <div className="bg-slate-900 px-6 py-3 rounded-xl border border-slate-700 flex items-center gap-4 shadow-inner">
           <div className={`w-3 h-3 rounded-full ${emergencyArray.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
           <span className="font-semibold text-slate-300">
             {emergencyArray.length} Active {emergencyArray.length === 1 ? 'Alert' : 'Alerts'}
           </span>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        
        {/* Alerts Panel */}
        <div className="col-span-1 glass-card p-4 overflow-y-auto flex flex-col gap-4">
           <h3 className="font-bold border-b border-slate-700 pb-2 text-slate-200 sticky top-0 bg-slate-800/90 py-2 z-10 backdrop-blur">
             Active Overrides
           </h3>
           
           {emergencyArray.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-48 text-slate-500">
               <Radio className="w-12 h-12 mb-3 opacity-20" />
               <p>No active emergencies</p>
             </div>
           ) : (
             emergencyArray.map((em, idx) => (
                <div key={idx} className="bg-slate-800 border border-red-500/30 rounded-xl p-4 shadow-lg shadow-red-900/10">
                  <div className="flex justify-between items-start mb-3">
                     <span className="bg-red-500/20 text-red-400 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">High Priority</span>
                     <span className="text-xs text-slate-400">ID: {em.emergency_id?.slice(-4) || em._id?.slice(-4)}</span>
                  </div>
                  <div className="text-sm text-slate-300 mb-4">
                     Ambulance unit tracking through requested corridor. AI Traffic management engaged.
                  </div>
                  
                  <div className="space-y-2">
                     <h4 className="text-xs font-semibold text-slate-500 uppercase">Clearance Directives</h4>
                     {em.cleared_signals?.map((sig, sidx) => (
                       <div key={sidx} className="flex items-center gap-2 text-sm bg-slate-900 p-2 rounded border border-slate-700">
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                          <span className="text-slate-200">{sig.id}</span>
                          <span className="ml-auto text-emerald-400 font-medium">OVERRIDE: {sig.status}</span>
                       </div>
                     ))}
                  </div>
                </div>
             ))
           )}
        </div>

        {/* Live Map Full View */}
        <div className="col-span-1 lg:col-span-2 glass-card p-1 relative h-[600px] lg:h-auto">
           {/* If multiple emergencies exist, we show the first one for simplicity in this demo */}
           <LiveMap 
             route={emergencyArray[0]?.route || []} 
             ambulanceCoords={emergencyArray[0]?.ambulance_location || emergencyArray[0]?.current_location} 
           />
        </div>
      </div>
    </div>
  );
};

export default PoliceDashboard;
