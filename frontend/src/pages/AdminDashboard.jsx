import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, Activity, Users, Database } from 'lucide-react';

const AdminDashboard = () => {
  const [emergencies, setEmergencies] = useState([]);
  
  useEffect(() => {
    // Admin checks all active for analytics in demo
    axios.get('http://localhost:5000/api/emergencies/active')
      .then(res => {
        setEmergencies(res.data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="h-full flex flex-col gap-6">
      <header className="flex flex-col">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-300 flex items-center gap-3">
            <Shield className="w-8 h-8 text-purple-500" />
            System Administration
          </h1>
          <p className="text-slate-400 mt-1">Platform analytics and system health</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 border-t-2 border-purple-500 flex items-center gap-4">
           <div className="p-3 bg-purple-500/20 rounded-xl">
              <Activity className="w-8 h-8 text-purple-400" />
           </div>
           <div>
             <div className="text-sm text-slate-400 font-medium">Active Emergencies</div>
             <div className="text-3xl font-bold text-white tracking-tight">{emergencies.length}</div>
           </div>
        </div>
        
        <div className="glass-card p-6 border-t-2 border-blue-500 flex items-center gap-4">
           <div className="p-3 bg-blue-500/20 rounded-xl">
              <Users className="w-8 h-8 text-blue-400" />
           </div>
           <div>
             <div className="text-sm text-slate-400 font-medium">System Users</div>
             <div className="text-3xl font-bold text-white tracking-tight">24</div>
           </div>
        </div>

        <div className="glass-card p-6 border-t-2 border-emerald-500 flex items-center gap-4">
           <div className="p-3 bg-emerald-500/20 rounded-xl">
              <Database className="w-8 h-8 text-emerald-400" />
           </div>
           <div>
             <div className="text-sm text-slate-400 font-medium">API Health</div>
             <div className="text-3xl font-bold text-emerald-400 tracking-tight">99.9%</div>
           </div>
        </div>
      </div>

      <div className="glass-card mt-2 flex-1 p-6 overflow-hidden flex flex-col">
         <h3 className="text-xl font-bold text-white mb-4">Live Traffic Event Logs</h3>
         
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="border-b border-slate-700 text-slate-400 text-sm">
                   <th className="pb-3 pt-2 px-4 font-semibold">Event ID</th>
                   <th className="pb-3 pt-2 px-4 font-semibold">Ambulance Unit</th>
                   <th className="pb-3 pt-2 px-4 font-semibold">Status</th>
                   <th className="pb-3 pt-2 px-4 font-semibold">Start Time</th>
                   <th className="pb-3 pt-2 px-4 font-semibold">Corridors Overridden</th>
                 </tr>
               </thead>
               <tbody>
                  {emergencies.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-8 text-slate-500">No active event logs recorded today.</td>
                    </tr>
                  ) : emergencies.map((em, idx) => (
                    <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-4 text-slate-300 font-mono text-xs">{em._id}</td>
                      <td className="py-4 px-4 text-white">Unit Alpha-1</td>
                      <td className="py-4 px-4">
                        <span className="bg-red-500/20 text-red-400 outline-1 outline-red-500/50 px-2 py-1 rounded text-xs">ACTIVE</span>
                      </td>
                      <td className="py-4 px-4 text-slate-400">{new Date(em.start_time).toLocaleTimeString()}</td>
                      <td className="py-4 px-4 text-emerald-400 font-medium">{em.cleared_signals?.length || 0} Points</td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
