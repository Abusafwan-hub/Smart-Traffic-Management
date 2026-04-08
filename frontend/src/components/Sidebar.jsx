import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Activity, Map, Shield, HeartPulse, ShieldAlert } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  const getMenuIcon = (role) => {
    switch(role) {
      case 'ambulance': return <Activity className="w-5 h-5" />;
      case 'police': return <ShieldAlert className="w-5 h-5" />;
      case 'hospital': return <HeartPulse className="w-5 h-5" />;
      case 'admin': return <Shield className="w-5 h-5" />;
      default: return <Map className="w-5 h-5" />;
    }
  };

  return (
    <div className="w-64 glass border-r border-slate-700/50 flex flex-col pt-6 pb-4">
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg">
          <Activity className="text-white w-5 h-5" />
        </div>
        <div className="font-bold text-white leading-tight">Smart<br/><span className="text-blue-400">Traffic</span></div>
      </div>

      <div className="px-4 flex-1">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">Role Panel</div>
        <NavLink 
          to={`/${user.role}`} 
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-blue-500/20 text-blue-400 font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}
        >
          {getMenuIcon(user.role)}
          <span className="capitalize">{user.role} Dashboard</span>
        </NavLink>
      </div>

      <div className="px-4 mt-auto">
        <div className="glass-card bg-slate-800/50 p-4 mb-4 flex items-center gap-3 border-slate-700/50">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center uppercase text-slate-300 font-bold border border-slate-600">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 overflow-hidden">
             <div className="text-sm font-medium text-white truncate">{user.name}</div>
             <div className="text-xs text-slate-400 capitalize">{user.role}</div>
          </div>
        </div>

        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
