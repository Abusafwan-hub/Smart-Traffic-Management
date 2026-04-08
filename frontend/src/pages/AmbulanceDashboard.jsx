import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import LiveMap from '../components/LiveMap';
import { Activity, MapPin, Zap } from 'lucide-react';

const AmbulanceDashboard = () => {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  
  const [status, setStatus] = useState('idle'); // idle, active
  const [emergencyId, setEmergencyId] = useState(null);
  const [route, setRoute] = useState([]);
  const [eta, setEta] = useState('--');
  const [clearedSignals, setClearedSignals] = useState([]);
  const [location, setLocation] = useState({ lat: 12.9716, lng: 77.5946 }); // default Bangalore
  
  // Simulation interval for movement
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    if (socket) {
      socket.on('route_update', (data) => {
        if (data.emergency_id === emergencyId) {
          setRoute(data.route);
          setEta(data.eta);
          setClearedSignals(data.cleared_signals);
        }
      });
      
      socket.on('emergency_resolved', (data) => {
         if (data.emergency_id === emergencyId) {
            setStatus('idle');
            setRoute([]);
            setEta('--');
            setClearedSignals([]);
            if (timer) clearInterval(timer);
         }
      });
    }
  }, [socket, emergencyId, timer]);

  const startEmergency = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/emergency/start-emergency', {
        ambulance_id: user.id,
        current_location: location
      });
      
      setStatus('active');
      setEmergencyId(res.data._id);
      setRoute(res.data.route);
      setEta(res.data.eta);
      setClearedSignals(res.data.cleared_signals);

      // Start simulating movement along the route
      let currentStep = 0;
      const simTimer = setInterval(() => {
        if (res.data.route && currentStep < res.data.route.length) {
           const newLoc = res.data.route[currentStep];
           setLocation(newLoc);
           axios.post('http://localhost:5000/api/location/update-location', {
             emergency_id: res.data._id,
             current_location: newLoc
           });
           currentStep++;
        } else {
           // Reached destination
           endEmergency(res.data._id);
           clearInterval(simTimer);
        }
      }, 5000); // Move every 5 secs for demo

      setTimer(simTimer);
    } catch (err) {
      console.error(err);
    }
  };

  const endEmergency = async (id = emergencyId) => {
    try {
      await axios.post('http://localhost:5000/api/emergency/end-emergency', {
        emergency_id: id
      });
      setStatus('idle');
      if (timer) clearInterval(timer);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
            Ambulance Command
          </h1>
          <p className="text-slate-400">Unit: {user.name}</p>
        </div>
        
        <button
          onClick={status === 'idle' ? startEmergency : () => endEmergency()}
          className={`px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition-all duration-300 flex items-center gap-3 active:scale-95
            ${status === 'idle' 
              ? 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white shadow-red-500/25' 
              : 'bg-slate-700 hover:bg-slate-600 text-white border border-slate-600'}`}
        >
          {status === 'idle' ? (
            <><Zap className="w-6 h-6 animate-pulse" /> START EMERGENCY TRACE</>
          ) : (
             'END EMERGENCY'
          )}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        
        <div className="lg:col-span-2 glass-card p-1 flex flex-col relative h-[600px] lg:h-auto">
           {status === 'active' && (
             <div className="absolute top-4 left-4 z-20 bg-emerald-500/90 backdrop-blur text-white px-4 py-2 rounded-lg font-semibold shadow-lg animate-bounce duration-1000">
               Live Routing Active
             </div>
           )}
           <LiveMap route={route} ambulanceCoords={location} />
        </div>
        
        <div className="glass-card p-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <h3 className="text-lg font-semibold text-slate-200 border-b border-slate-700 pb-2 mb-4">Status Overview</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                 <div className="text-sm text-slate-400 mb-1">Current State</div>
                 <div className={`font-bold text-xl flex items-center gap-2 ${status === 'active' ? 'text-red-400' : 'text-emerald-400'}`}>
                    <Activity className="w-5 h-5" /> 
                    {status === 'active' ? 'EMERGENCY' : 'STANDBY'}
                 </div>
              </div>
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                 <div className="text-sm text-slate-400 mb-1">ETA to Hospital</div>
                 <div className="font-bold text-xl text-cyan-400">{eta}</div>
              </div>
            </div>
          </div>

          {status === 'active' && (
            <div className="mt-4">
               <h3 className="text-lg font-semibold text-emerald-400 border-b border-emerald-900 pb-2 mb-4">AI Corridors Cleared</h3>
               <div className="space-y-3">
                 {clearedSignals.map((sig, idx) => (
                   <div key={idx} className="flex items-center justify-between bg-emerald-900/20 border border-emerald-500/20 p-3 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
                        <span className="text-emerald-100 font-medium">{sig.id}</span>
                      </div>
                      <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded">
                        {sig.status}
                      </span>
                   </div>
                 ))}
                 {clearedSignals.length === 0 && (
                   <div className="text-slate-500 italic text-sm">Calculating optimal clearances...</div>
                 )}
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AmbulanceDashboard;
