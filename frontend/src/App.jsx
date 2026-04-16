import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import { TDPCLProvider } from './context/TDPCLContext';
import Login from './pages/Login';
import AmbulanceDashboard from './pages/AmbulanceDashboard';
import PoliceDashboard from './pages/PoliceDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TDPCLShell from './components/TDPCLShell';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="h-screen w-full flex items-center justify-center text-white" style={{ background: "linear-gradient(145deg, #050608 0%, #0a0d14 40%, #0d1017 100%)" }}>Loading Modular OS...</div>;

  if (!user) return <Navigate to="/" replace />;
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Layout wrapper for all protected routes
const AppLayout = () => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/" replace />;
  
  return (
      <TDPCLShell />
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        
        {/* All authenticated dashboard routes use the unified TDPCL UI */}
        <Route element={<AppLayout />}>
          <Route 
            path="/ambulance" 
            element={
              <ProtectedRoute allowedRoles={['ambulance']}>
                <AmbulanceDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/police" 
            element={
              <ProtectedRoute allowedRoles={['police']}>
                <PoliceDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/hospital" 
            element={
              <ProtectedRoute allowedRoles={['hospital']}>
                <HospitalDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
