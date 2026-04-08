# Smart Traffic Management System

A full-stack AI-based smart traffic management system configured for rapid emergency response. This system provides real-time route optimization, traffic signal control simulation, and targeted views for different emergency stakeholders.

## Features

- **Role-Based Dashboards**: Dedicated interfaces for Ambulance, Police, Hospital, and Admin users.
- **Real-Time GPS Tracking**: Live location and status updates powered by WebSockets (`Socket.io`).
- **AI Traffic Control**: A rule-based AI engine simulating smart path optimization and traffic signal overrides to prioritize emergency vehicles.

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Setup & Installation

You need to install dependencies for both the frontend and backend projects. 

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

## Running the Project

To easily start the entire environment, a PowerShell script is provided in the root directory. Execute the script to launch both servers simultaneously:

```powershell
.\run.ps1
```

Alternatively, you can run them manually in separate terminal windows:
- **Backend:** `cd backend` and `npm start` (or `node server.js`)
- **Frontend:** `cd frontend` and `npm run dev`

**Once started:**
- **Frontend App** will be available at: `http://localhost:5173`
- **Backend API** runs on: `http://localhost:5000`

## Environment Variables

Local configuration belongs in `.env` files. Ensure you have the corresponding `.env` setup in the `backend/` and `frontend/` folders. These files are ignored by default in Git (`.gitignore`).

## Architecture

- **Frontend**: React (built with Vite)
- **Backend**: Node.js / Express.js
- **WebSockets**: Socket.io for real-time bidirectional event-based communication
