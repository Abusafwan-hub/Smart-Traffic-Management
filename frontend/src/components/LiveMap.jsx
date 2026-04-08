import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom Ambulence Icon
const ambulanceIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/883/883393.png',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
  popupAnchor: [0, -19]
});

// Custom Hospital Icon
const hospitalIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2966/2966327.png',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
  popupAnchor: [0, -19]
});

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center, map]);
  return null;
};

const LiveMap = ({ route = [], ambulanceCoords = null, hospitalCoords = null }) => {
  // Default bounds roughly pointing to a general city center, let's say Bangalore
  const defaultCenter = [12.9716, 77.5946];
  const center = ambulanceCoords || (route.length > 0 ? route[0] : null) || defaultCenter;

  const polylinePositions = route.map(point => [point.lat, point.lng]);

  return (
    <div className="w-full h-full min-h-[400px] rounded-xl overflow-hidden relative shadow-inner z-0">
      <MapContainer 
        center={[center.lat || center[0], center.lng || center[1]]} 
        zoom={13} 
        scrollWheelZoom={true} 
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Recenter map when ambulance moves */}
        {ambulanceCoords && <MapUpdater center={ambulanceCoords} />}

        {/* Route line */}
        {polylinePositions.length > 0 && (
          <Polyline positions={polylinePositions} color="#10b981" weight={6} opacity={0.7} />
        )}

        {/* Ambulance Marker */}
        {ambulanceCoords && (
          <Marker position={[ambulanceCoords.lat, ambulanceCoords.lng]} icon={ambulanceIcon}>
            <Popup>
              <div className="font-semibold text-slate-800">Ambulance Location</div>
            </Popup>
          </Marker>
        )}

        {/* Hospital Marker */}
        {hospitalCoords && (
          <Marker position={[hospitalCoords.lat, hospitalCoords.lng]} icon={hospitalIcon}>
            <Popup>
              <div className="font-semibold text-slate-800">Target Hospital</div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default LiveMap;
