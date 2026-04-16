import React, { createContext, useState, useEffect, useRef, useCallback } from "react";

// ─── Constants & Mock Data ────────────────────────────────────────────────────
const BENGALURU_JUNCTIONS = [
  { id: "j1", name: "Silk Board Junction", lat: 12.9170, lng: 77.6227, congestion: 0.85 },
  { id: "j2", name: "Hebbal Flyover", lat: 13.0358, lng: 77.5970, congestion: 0.62 },
  { id: "j3", name: "KR Puram", lat: 13.0012, lng: 77.6882, congestion: 0.74 },
  { id: "j4", name: "Marathahalli Bridge", lat: 12.9591, lng: 77.7010, congestion: 0.58 },
  { id: "j5", name: "Whitefield Main", lat: 12.9698, lng: 77.7500, congestion: 0.45 },
  { id: "j6", name: "Electronic City", lat: 12.8456, lng: 77.6603, congestion: 0.71 },
  { id: "j7", name: "Majestic", lat: 12.9767, lng: 77.5713, congestion: 0.80 },
  { id: "j8", name: "Koramangala 4th Block", lat: 12.9352, lng: 77.6245, congestion: 0.66 },
];

const INITIAL_HOSPITALS = [
  { id: "h1", name: "Apollo Hospital", area: "Bannerghatta", lat: 12.8917, lng: 77.5975, beds: 12, eta: null, status: "AVAILABLE" },
  { id: "h2", name: "Manipal Hospital", area: "HAL Airport Rd", lat: 12.9594, lng: 77.6472, beds: 8, eta: null, status: "AVAILABLE" },
  { id: "h3", name: "Fortis Hospital", area: "Cunningham Rd", lat: 12.9892, lng: 77.5862, beds: 15, eta: null, status: "AVAILABLE" },
  { id: "h4", name: "Narayana Health", area: "Bommasandra", lat: 12.8130, lng: 77.6840, beds: 20, eta: null, status: "AVAILABLE" },
  { id: "h5", name: "Columbia Asia", area: "Hebbal", lat: 13.0350, lng: 77.5940, beds: 6, eta: null, status: "AVAILABLE" },
];

const SIGNAL_STATES = ["RED", "GREEN", "AMBER", "PRIORITY_GREEN"];

const loadPersisted = (key, defaultVal) => {
   try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : defaultVal; } 
   catch { return defaultVal; }
};

// ─── Qdrant-style Vector DB Simulation ────────────────────────────────────────
const QdrantDB = {
  collections: loadPersisted("qdrant_db", {
    traffic_vectors: [],
    route_embeddings: [],
    incident_history: [],
  }),
  insert(collection, point) {
    this.collections[collection].push({ ...point, id: crypto.randomUUID(), timestamp: Date.now() });
    localStorage.setItem("qdrant_db", JSON.stringify(this.collections));
  },
  search(collection, filter = {}) {
    return this.collections[collection].filter(p => {
      return Object.entries(filter).every(([k, v]) => p.payload?.[k] === v);
    });
  },
  getAll(collection) {
    return this.collections[collection];
  }
};

export const TDPCLContext = createContext();

export const TDPCLProvider = ({ children }) => {
  const [junctions, setJunctions] = useState([]);
  const [hospitals, setHospitals] = useState(() => loadPersisted("tdpcl_hospitals", INITIAL_HOSPITALS));
  const [analytics, setAnalytics] = useState(() => loadPersisted("tdpcl_analytics", {
    totalDispatches: 0,
    avgResponseTime: 5.2,
    corridorsActivated: 0,
    signalOverrides: 0,
    congestionReduction: 15.4,
    livePrediction: 88,
  }));
  const [events, setEvents] = useState(() => loadPersisted("tdpcl_events", []));
  const [ambulances, setAmbulances] = useState(() => loadPersisted("tdpcl_ambulances", []));
  const [systemState, setSystemState] = useState("NORMAL");
  const [wsStatus, setWsStatus] = useState({ connected: false, latency: 0 });
  const [activeDispatch, setActiveDispatch] = useState(() => loadPersisted("tdpcl_active_dispatch", null));

  // Sync state to local storage
  useEffect(() => localStorage.setItem("tdpcl_hospitals", JSON.stringify(hospitals)), [hospitals]);
  useEffect(() => localStorage.setItem("tdpcl_analytics", JSON.stringify(analytics)), [analytics]);
  useEffect(() => localStorage.setItem("tdpcl_events", JSON.stringify(events)), [events]);
  useEffect(() => localStorage.setItem("tdpcl_ambulances", JSON.stringify(ambulances)), [ambulances]);
  useEffect(() => localStorage.setItem("tdpcl_active_dispatch", JSON.stringify(activeDispatch)), [activeDispatch]);
  
  const tickRef = useRef(null);

  const addEvent = useCallback((message, type = "info", eventRole = null, badge = null) => {
    const colors = { info: "#6366f1", dispatch: "#ef4444", override: "#f59e0b", success: "#22c55e", alert: "#f43f5e" };
    setEvents(prev => [{
      message,
      time: new Date().toLocaleTimeString(),
      color: colors[type] || colors.info,
      role: eventRole,
      type,
      badge,
    }, ...prev].slice(0, 50));
  }, []);

  // Polling loop
  useEffect(() => {
    // Initial Seed if completely empty
    if (events.length === 0) {
       const seeds = [
         { msg: "System initialized — Smart Traffic OS online", type: "success" },
         { msg: "System Data Records connected and synced", type: "info" },
         { msg: "Live tracking stream established — active tracking mode", type: "success" },
       ];
       seeds.forEach((s, i) => setTimeout(() => addEvent(s.msg, s.type), i * 400));
    }

    const loadData = () => {
      // Simulate Junction Updates
      setJunctions(BENGALURU_JUNCTIONS.map(j => ({
        ...j,
        congestion: Math.min(1, Math.max(0, j.congestion + (Math.random() - 0.5) * 0.15)),
        signalState: SIGNAL_STATES[Math.floor(Math.random() * 3)],
        vehicleCount: Math.floor(Math.random() * 80) + 10,
        avgWaitTime: (Math.random() * 120 + 15).toFixed(0),
      })));

      // Simulate Hospital dynamic ETAs (but keep user-modified beds/status intact)
      setHospitals(prev => prev.map(h => ({
        ...h,
        eta: (Math.random() * 20 + 5).toFixed(1),
        // If it's forced full by the hospital admin, keep it full
        status: h.beds === 0 ? "FULL" : h.status,
      })));

      setAnalytics(prev => ({
        ...prev,
        totalDispatches: QdrantDB.getAll("incident_history").length + 20,
        avgResponseTime: (Math.random() * 8 + 4).toFixed(1),
        signalOverrides: QdrantDB.getAll("traffic_vectors").length * 3 + 12,
      }));

      // Simulate live ETA countdowns
      setAmbulances(prev => {
         const remaining = [];
         let newlyArrived = [];
         
         prev.forEach(a => {
            const rawEta = parseFloat(a.eta);
            if (!isNaN(rawEta) && rawEta > 0) {
               // Decrement ETA by 0.2 min every 3s (so a 5 min ETA takes 75 seconds real time to demo)
               const newEta = rawEta - 0.2;
               if (newEta <= 0) {
                  newlyArrived.push(a);
               } else {
                  remaining.push({ ...a, eta: newEta.toFixed(1) });
               }
            } else {
               newlyArrived.push(a);
            }
         });

         if (newlyArrived.length > 0) {
             setTimeout(() => {
                 newlyArrived.forEach(a => {
                     addEvent(`✅ Ambulance ${a.dispatchId} reached destination safely. Tracking deactivated.`, "success", "PARAMEDIC", "COMPLETED");
                 });
                 setSystemState("RECOVERY");
                 setActiveDispatch(null);
                 setTimeout(() => setSystemState("NORMAL"), 8000);
             }, 0);
         }

         return remaining;
      });

      setWsStatus({ connected: true, latency: Math.floor(Math.random() * 30) + 5 });
    };

    loadData();
    tickRef.current = setInterval(loadData, 3000);
    return () => clearInterval(tickRef.current);
  }, [addEvent]);

  // Actions
  const dispatchAmbulance = async (data) => {
    // Simulate API Call
    await new Promise(r => setTimeout(r, 300));
    const dispatchId = `AMB-${Date.now().toString(36).toUpperCase()}`;
    
    QdrantDB.insert("incident_history", {
      vector: [Math.random(), Math.random(), Math.random()],
      payload: { type: "dispatch", ...data, status: "ACTIVE" }
    });

    const result = { success: true, dispatchId, eta: data.eta };

    // Update State
    setActiveDispatch({ ...result, ...data, hospital: data.hospital.name, hospitalId: data.hospital.id, junction: data.junction.name });
    setAmbulances(prev => [...prev, { ...result, hospital: data.hospital.name, hospitalId: data.hospital.id, junction: data.junction.name, eta: data.hospital.eta, junctionIds: [data.junction.id] }]);
    setSystemState("PRIORITY");
    
    addEvent(`🚨 Ambulance ${dispatchId} dispatched: ${data.junction.name} → ${data.hospital.name}`, "dispatch", "PARAMEDIC", "DISPATCHED");
    addEvent(`⚠️ ALERT: ${data.hospital.name} & Traffic Control, prepare for incoming Ambulance ${dispatchId}`, "alert", "PARAMEDIC", "URGENT");
    
    // Trigger Priority Corridor implicitly
    overrideSignal([data.junction.id], "SYSTEM");

    return result;
  };

  const overrideSignal = async (junctionIds, triggeredBy = "POLICE") => {
    await new Promise(r => setTimeout(r, 200));
    QdrantDB.insert("traffic_vectors", {
      vector: junctionIds.map(() => Math.random()),
      payload: { type: "priority_corridor", junctions: junctionIds }
    });
    setAnalytics(prev => ({ ...prev, corridorsActivated: prev.corridorsActivated + 1 }));
    addEvent(`Traffic naturally cleared for ${junctionIds.length} junction(s) — emergency paths secured`, "override", triggeredBy, "PRIORITY");
  };

  const updateHospitalStatus = (hospitalId, statusUpdate) => {
    let updateMsg = "";
    setHospitals(prev => prev.map(h => {
      if (h.id === hospitalId) {
        const newH = { ...h, ...statusUpdate };
        if (newH.beds === 0) newH.status = "FULL";
        else if (newH.beds > 0 && newH.status === "FULL") newH.status = "AVAILABLE";
        if (statusUpdate.beds !== undefined) {
          updateMsg = `🏥 ${newH.name} adjusted bed capacity to ${newH.beds}`;
        }
        return newH;
      }
      return h;
    }));
    if (updateMsg) {
      addEvent(updateMsg, "info", "HOSPITAL", "CAPACITY");
    }
  };

  const issueHospitalAlert = (hospitalName, message) => {
    addEvent(`🏥 ${hospitalName} ALERT: ${message}`, "alert", "HOSPITAL", "URGENT");
  };

  return (
    <TDPCLContext.Provider value={{
      junctions, hospitals, analytics, events, ambulances, systemState, wsStatus, activeDispatch,
      dispatchAmbulance, overrideSignal, updateHospitalStatus, issueHospitalAlert, addEvent, QdrantDB
    }}>
      {children}
    </TDPCLContext.Provider>
  );
};
