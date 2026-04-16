# Smart Traffic Management System — TDPCL Core

An advanced, AI-powered **Traffic Dynamic Priority Control Layer (TDPCL)** simulator designed to provide seamless emergency vehicle routing and real-time traffic signal priority control. This platform unites all critical emergency stakeholders into a beautifully designed, deeply connected unified interface.

## 🌟 Key Features

*   **TDPCL Unified Dashboard:** An immersive, high-fidelity dark-mode interface featuring dynamic metrics, network broadcasting, and live traffic canvases entirely built in React.
*   **Persistent System Data Records:** Advanced state tracking automatically serializes local events, dynamically created users, hospital modifications, and ambulance paths directly into `localStorage` and a local JSON backend, ensuring perfect cross-session tracking.
*   **Active Cross-Module Real-Time Tracking:** 
    *   **Ambulance Paramedics** can quickly dispatch vehicles, securing "Emergency Clear Paths".
    *   **Police Terminals** are immediately alerted with large, pulsing "Active Emergency Detected" cards featuring live, independently-ticking ETAs for oncoming ambulances across their sectors.
    *   **Hospitals** instantly receive "Incoming Emergency Response" indicators with dynamic incoming ETAs whenever a paramedic locks onto their facility.
    *   The **Admin Panel** features an expertly-organized, categorized tab-system for Master System Logs allowing admins to effortlessly filter logs originating from Ambulance, Hospital, or Police nodes.
*   **Role-Specific Security Routing:** A completely robust authentication bridge seamlessly decodes JWTs from the API and correctly tunnels authenticated admins, officers, and medics natively to their secured control terminals.

## ⚙️ Prerequisites

- Node.js (v18+ recommended)
- npm

## 🚀 Setup & Installation

You will need to install the dependencies for both the frontend client and the backend server.

1. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies:**
   ```bash
   cd frontend
   npm install
   ```

## 💻 Running the Application

To effortlessly start both the frontend and backend servers together, use the included PowerShell script located in the root directory:

```powershell
.\run.ps1
```

If you prefer to start them manually in separate terminals:
- **Backend**: `cd backend` -> `npm start`
- **Frontend**: `cd frontend` -> `npm run dev`

**Accessing the Application:**
- **Frontend Dashboard:** Available at `http://localhost:5173`
- **Backend API:** Available at `http://localhost:5000`

### Quick Demo Access
When visiting the login screen, you can use the **Quick Demo Login** buttons at the bottom to automatically populate the correct credentials for the Administrator, Paramedic, Hospital Administrator, or Traffic Police roles. *(The backend MongoDB database will be automatically seeded at startup with these demo user accounts!)*

## 🏗️ Architecture Stack

- **Frontend:** React (Vite), TailwindCSS, Lucide Icons, LocalStorage persistence integration, Custom TDPCL UI Components
- **Backend:** Node.js, Express.js, MongoDB Memory Server (w/ JSON file-persistence backup), JWT Authentication
- **State Management:** Secure React Context API, synced browser sessions to act as a synchronized dashboard simulator.

## 🔐 Environment Variables

Local configuration is managed via `.env` files matching `.env.example` (if provided). Please strictly maintain separate files inside both `backend/` and `frontend/` folders. (These are safely ignored within `.gitignore`).
