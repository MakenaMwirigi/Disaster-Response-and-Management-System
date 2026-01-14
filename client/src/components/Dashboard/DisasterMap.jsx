import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DisasterMap = ({ disasters, onReportDisaster }) => {
  console.log('✅ DisasterMap rendered with:', disasters);
  
  const disasterIcon = (severity) => {
    const iconColors = {
      LOW: 'green',
      MEDIUM: 'orange',
      HIGH: 'red',
      CRITICAL: 'purple'
    };

    return new L.Icon({
      iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${iconColors[severity]}.png`,
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
  };

  const LocationMarker = ({ onReport }) => {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        onReport({
          name: `Disaster at ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          type: 'UNSPECIFIED',
          severity: 'MEDIUM',
          latitude: lat,
          longitude: lng
        });
      }
    });

    return null;
  };

  return (
    <div className="map-wrapper">
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {disasters.map((disaster) => (
          <Marker
            key={disaster.id}
            position={[disaster.latitude, disaster.longitude]}
            icon={disasterIcon(disaster.severity)}
          >
            <Popup>
              <div className="disaster-popup">
                <h3>{disaster.name}</h3>
                <p><strong>Type:</strong> {disaster.type}</p>
                <p><strong>Severity:</strong> {disaster.severity}</p>
                <p><strong>Status:</strong> {disaster.status}</p>
                <p><strong>Reported:</strong> {new Date(disaster.createdAt).toLocaleString()}</p>
              </div>
            </Popup>
          </Marker>
        ))}
        <LocationMarker onReport={onReportDisaster} />
      </MapContainer>
    </div>
  );
};

export default DisasterMap;