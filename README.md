# Smart Traffic Management System — TDPCL Core

An advanced, AI-powered **Traffic Dynamic Priority Control Layer (TDPCL)** simulator designed to provide seamless emergency vehicle routing and real-time traffic signal priority control. This platform unites all critical emergency stakeholders into a beautifully designed, deeply connected unified interface.

## 🌟 Key Features

*   **TDPCL Unified Dashboard:** An immersive, high-fidelity dark-mode interface featuring dynamic metrics, network broadcasting, and live traffic canvases.
*   **Vector DB Path Computation Simulation:** Emulates a `Qdrant` vector database that quickly computes optimal routes, storing traffic embeddings and incident history.
*   **Cross-Module Real-Time Alerting:** 
    *   Ambulance Paramedics can dispatch vehicles, sending explicit and targeted Urgent Alerts to hospitals and law enforcement.
    *   Hospitals can dynamically adjust bed availability, instantly updating the global routing engine, and can broadcast diversion alerts.
    *   The Admin panel offers a global activity feed capturing all cross-role interactions transparently.
*   **Role-Specific Terminals:** Each authenticated stakeholder logs into their tailored environment:
    1.  **System Administrator (`admin`)**: Access top-down analytics, global congestion matrix, live traffic visuals, and a universal activity feed.
    2.  **Emergency Medical Responder (`ambulance`)**: Select verified destination hospitals, initiate "Priority Corridor" dispatches, and receive live facility alerts.
    3.  **Facility Administrator (`hospital`)**: Update live bed availability directly impacting dynamic routing, and transmit custom network broadcast alerts.
    4.  **Traffic Control Officer (`police`)**: Monitor congested heatmaps, view incoming ambulance priority routes, and manually force "Clear Path" overrides for key junctions.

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
When visiting the login screen, you can use the **Quick Demo Login** buttons at the bottom to automatically populate the correct credentials for the Administrator, Paramedic, Hospital Administrator, or Traffic Police roles.

## 🏗️ Architecture Stack

- **Frontend:** React (Vite), TailwindCSS, Lucide Icons, Custom TDPCL UI Components
- **Backend:** Node.js / Express.js
- **State Management & Comms:** Context API, simulated WebSockets for real-time latency visualization, mocked Qdrant Vector DB for path simulation logic.

## 🔐 Environment Variables

Local configuration is managed via `.env` files matching `.env.example` (if provided). Please strictly maintain separate files inside both `backend/` and `frontend/` folders. (These are safely ignored within `.gitignore`).
