import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon path issues with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
  popupAnchor: [0, -25]
});

// Component to dynamically update map center
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

export const ISSMap = ({ issData, trajectory }) => {
  if (!issData) {
    return (
      <div className="w-full h-[400px] bg-surface rounded-2xl animate-pulse flex items-center justify-center border border-gray-200 dark:border-gray-800">
        <span className="text-textMuted">Loading Map...</span>
      </div>
    );
  }

  const center = [issData.lat, issData.lon];
  const positions = trajectory.map(pos => [pos.lat, pos.lon]);

  return (
    <div className="w-full h-[400px] rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-800 relative z-0">
      <MapContainer center={center} zoom={4} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center} />
        
        {trajectory.length > 1 && (
          <Polyline positions={positions} color="#3b82f6" weight={3} opacity={0.7} />
        )}

        <Marker position={center} icon={issIcon}>
          <Popup>
            <div className="text-center font-sans">
              <strong>ISS Current Location</strong><br/>
              Lat: {issData.lat.toFixed(4)}<br/>
              Lon: {issData.lon.toFixed(4)}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};
