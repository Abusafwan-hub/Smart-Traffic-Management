import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { SocketContext } from '../context/SocketContext';
import LiveMap from '../components/LiveMap';
import { HeartPulse, Clock, Activity, Users } from 'lucide-react';

const HospitalDashboard = () => {
  const { socket } = useContext(SocketContext);
  const [incoming, setIncoming] = useState({});

  useEffect(() => {
    axios.get('http://localhost:5000/api/emergencies/active')
      .then(res => {
        const emergenciesMap = {};
        res.data.forEach(em => {
          emergenciesMap[em._id] = em;
        });
        setIncoming(emergenciesMap);
      })
      .catch(err => console.error(err));

    if (socket) {
      socket.on('hospital_alert', (data) => {
        setIncoming(prev => ({
          ...prev,
          [data.emergency_id]: { 
             ...prev[data.emergency_id], 
             ...data 
          }
        }));
      });

      socket.on('emergency_resolved', (data) => {
        setIncoming(prev => {
           const newAll = { ...prev };
           delete newAll[data.emergency_id];
           return newAll;
        });
      });
    }
  }, [socket]);

  const emergencyArray = Object.keys(incoming).map(key => incoming[key]);

  return (
    <div className="h-full flex flex-col gap-6">
      <header className="flex justify-between items-center bg-emerald-900/40 p-6 rounded-2xl border border-emerald-500/30 shadow-lg relative overflow-hidden">
        <div className="absolute top-[-50%] right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl mix-blend-screen"></div>
        
        <div className="flex flex-col z-10">
          <h1 className="text-3xl font-bold text-emerald-50 flex items-center gap-3">
            <HeartPulse className="w-8 h-8 text-emerald-400" />
            Emergency Receiving
          </h1>
          <p className="text-emerald-200/70 mt-1">Prepare ER and staff for incoming trauma units</p>
        </div>
        <div className="bg-emerald-950 px-6 py-4 rounded-xl flex items-center gap-6 shadow-inner z-10 border border-emerald-800">
           <div className="text-center">
             <div className="text-emerald-500 text-xs font-bold uppercase tracking-wider mb-1">Incoming</div>
             <div className="text-3xl font-bold text-white">{emergencyArray.length}</div>
           </div>
           <div className="h-10 w-px bg-emerald-800"></div>
           <div className="text-center">
             <div className="text-emerald-500 text-xs font-bold uppercase tracking-wider mb-1">Status</div>
             <div className="text-lg font-bold text-emerald-400">READY</div>
           </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        
        {/* Alerts & ETA Panel */}
        <div className="col-span-1 lg:col-span-1 glass-card p-4 overflow-y-auto flex flex-col gap-4 bg-slate-800/80">
           <h3 className="font-bold border-b border-slate-700 pb-2 text-slate-200">
             Inbound Units
           </h3>
           
           {emergencyArray.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-500 pt-10">
               <Activity className="w-12 h-12 mb-3 opacity-20" />
               <p>No incoming units</p>
             </div>
           ) : (
             emergencyArray.map((em, idx) => (
                <div key={idx} className="bg-slate-900 border border-emerald-500/20 rounded-xl p-4 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                  <div className="flex justify-between items-start mb-2 pl-2">
                     <span className="text-white font-semibold flex items-center gap-2">
                       Unit #{em.emergency_id?.slice(-4) || em._id?.slice(-4)}
                     </span>
                  </div>
                  
                  <div className="mt-4 pl-2 grid grid-cols-2 gap-2">
                     <div className="bg-slate-800 rounded-lg p-2 border border-slate-700 flex flex-col items-center justify-center">
                       <Clock className="w-4 h-4 text-cyan-400 mb-1" />
                       <span className="text-lg font-bold text-white leading-none">{em.eta || '--'}</span>
                       <span className="text-[10px] text-slate-400 mt-1 uppercase">ETA</span>
                     </div>
                     <div className="bg-slate-800 rounded-lg p-2 border border-slate-700 flex flex-col items-center justify-center text-center">
                       <Users className="w-4 h-4 text-rose-400 mb-1" />
                       <span className="text-xs font-semibold text-white leading-tight">Trauma Team</span>
                       <span className="text-[10px] text-emerald-400 mt-1 uppercase">Alerted</span>
                     </div>
                  </div>
                </div>
             ))
           )}
        </div>

        {/* Live Map Full View */}
        <div className="col-span-1 lg:col-span-3 glass-card p-1 relative h-[600px] lg:h-auto border-emerald-500/20">
           {/* If multiple emergencies exist, we show the first one for simplicity in this demo */}
           <LiveMap 
             route={emergencyArray[0]?.route || []} 
             ambulanceCoords={emergencyArray[0]?.ambulance_location || emergencyArray[0]?.current_location} 
             hospitalCoords={{ lat: 12.9816, lng: 77.6046 }} // Example hospital fixed coordinate
           />
        </div>
      </div>
    </div>
  );
};

export default HospitalDashboard;
