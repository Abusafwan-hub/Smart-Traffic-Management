import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { TDPCLProvider } from './context/TDPCLContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <SocketProvider>
        <TDPCLProvider>
          <App />
        </TDPCLProvider>
      </SocketProvider>
    </AuthProvider>
  </StrictMode>
);
