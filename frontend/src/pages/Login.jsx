import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity, ShieldAlert, HeartPulse, Shield } from 'lucide-react';

const Login = () => {
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('ambulance');
  const [error, setError] = useState('');

  const handleDemoFill = (demoRole) => {
    setEmail(`${demoRole}@demo.com`);
    setPassword('demo123');
    setRole(demoRole);
    setName(`Demo ${demoRole.charAt(0).toUpperCase() + demoRole.slice(1)}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    let res;
    if (isLogin) {
      res = await login(email, password);
    } else {
      res = await register(name, email, password, role);
    }

    if (res.success) {
      navigate(`/${res.role}`);
    } else {
      setError(res.msg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-3xl mix-blend-screen"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/20 rounded-full blur-3xl mix-blend-screen"></div>

      <div className="glass-card w-full max-w-md p-8 relative z-10">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Activity className="text-white w-8 h-8" />
          </div>
        </div>
        
        <h2 className="text-3xl font-bold text-center text-white mb-2 tracking-tight">Smart Traffic System</h2>
        <p className="text-slate-400 text-center mb-8">AI-Powered Emergency Routing</p>

        {error && <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm mb-4 text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
              <input 
                type="text" 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-slate-500"
                placeholder="Enter your name"
                value={name}
                onChange={e => setName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input 
              type="email" 
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-slate-500"
              placeholder="user@demo.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-slate-500"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
              <select 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="ambulance">Ambulance</option>
                <option value="police">Police</option>
                <option value="hospital">Hospital</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full py-3 mt-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl font-medium shadow-lg shadow-blue-500/25 transition-all active:scale-95"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 border-t border-slate-700/50 pt-6">
          <p className="text-xs text-slate-400 text-center uppercase tracking-wider mb-4">Quick Demo Login</p>
          <div className="grid grid-cols-4 gap-2">
            <button onClick={() => handleDemoFill('ambulance')} type="button" className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-slate-800/80 transition-colors border border-transparent hover:border-slate-700 group">
              <Activity className="w-5 h-5 text-red-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] text-slate-300">Ambulance</span>
            </button>
            <button onClick={() => handleDemoFill('police')} type="button" className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-slate-800/80 transition-colors border border-transparent hover:border-slate-700 group">
              <ShieldAlert className="w-5 h-5 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] text-slate-300">Police</span>
            </button>
            <button onClick={() => handleDemoFill('hospital')} type="button" className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-slate-800/80 transition-colors border border-transparent hover:border-slate-700 group">
              <HeartPulse className="w-5 h-5 text-emerald-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] text-slate-300">Hospital</span>
            </button>
            <button onClick={() => handleDemoFill('admin')} type="button" className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-slate-800/80 transition-colors border border-transparent hover:border-slate-700 group">
              <Shield className="w-5 h-5 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] text-slate-300">Admin</span>
            </button>
          </div>
        </div>



        <p className="mt-6 text-center text-sm text-slate-400">
          {isLogin ? "Need a demo account? " : "Already have an account? "}
          <button 
            type="button"
            onClick={() => setIsLogin(!isLogin)} 
            className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </p>

      </div>
    </div>
  );
};

export default Login;
