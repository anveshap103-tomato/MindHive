import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { RefreshCw, MapPin, Zap, Users, Globe, Navigation } from 'lucide-react';
import { fetchISSLocation, fetchAstronauts, getLocationName } from '../services/iss';
import { calculateSpeed } from '../utils/haversine';
import './ISSTracker.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const issIcon = L.divIcon({
  className: '',
  html: `<div style="font-size:34px;filter:drop-shadow(0 0 10px #60a5fa);animation:iss-spin 8s linear infinite;">🛸</div>`,
  iconSize: [38, 38],
  iconAnchor: [19, 19],
});

function MapUpdater({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo([position.latitude, position.longitude], map.getZoom(), { duration: 1.5 });
  }, [position, map]);
  return null;
}

const FETCH_INTERVAL_MS = 15000;
const MAX_POSITIONS = 15;

function StatCard({ icon, label, value, loading }) {
  return (
    <div className="glass-card stat-card">
      <div className="stat-label">{icon} {label}</div>
      {loading
        ? <div className="skeleton skeleton-stat"></div>
        : <p className="stat-value">{value}</p>
      }
    </div>
  );
}

export default function ISSTracker({ onDataUpdate, onAstrosUpdate, onSpeedUpdate }) {
  const [positions,     setPositions]     = useState([]);
  const [currentPos,    setCurrentPos]    = useState(null);
  const [speed,         setSpeed]         = useState(0);
  const [locationName,  setLocationName]  = useState('Fetching…');
  const [astros,        setAstros]        = useState({ count: 0, people: [] });
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const prevPosRef  = useRef(null);
  const intervalRef = useRef(null);

  const fetchLocation = useCallback(async (isManual = false) => {
    try {
      const pos = await fetchISSLocation();
      let spd = 0;
      if (prevPosRef.current) {
        spd = calculateSpeed(prevPosRef.current, pos);
        if (spd > 30000 || spd < 0) spd = 27600; // sanity clamp
      }
      prevPosRef.current = pos;
      setSpeed(spd);
      setCurrentPos(pos);
      setPositions(prev => [...prev.slice(-(MAX_POSITIONS - 1)), pos]);

      const locName = await getLocationName(pos.latitude, pos.longitude);
      setLocationName(locName);

      onDataUpdate({ latitude: pos.latitude, longitude: pos.longitude, speed: spd, locationName: locName });
      onSpeedUpdate(new Date(pos.timestamp * 1000).toLocaleTimeString(), spd);

      setError(null);
      setLoading(false);
      if (isManual) toast.success('ISS location refreshed!');
    } catch {
      setError('Unable to reach ISS API. Retrying…');
      setLoading(false);
      if (isManual) toast.error('Failed to refresh ISS location');
    }
  }, [onDataUpdate, onSpeedUpdate]);

  const fetchAstros = useCallback(async () => {
    try {
      const data = await fetchAstronauts();
      setAstros(data);
      onAstrosUpdate(data);
    } catch { /* silent */ }
  }, [onAstrosUpdate]);

  useEffect(() => {
    fetchLocation();
    fetchAstros();
    intervalRef.current = setInterval(fetchLocation, FETCH_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [fetchLocation, fetchAstros]);

  const polylinePositions = positions.map(p => [p.latitude, p.longitude]);

  return (
    <div className="iss-root">
      {/* Header */}
      <div className="section-header">
        <div className="section-title">
          <span className="live-indicator"></span>
          <h2>ISS Live Tracker</h2>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => fetchLocation(true)}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="btn btn-secondary" onClick={() => fetchLocation(true)}>Retry</button>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon={<MapPin size={16} className="icon-blue" />}    label="Latitude"          value={currentPos ? currentPos.latitude.toFixed(4)  + '°' : '—'} loading={loading && !currentPos} />
        <StatCard icon={<Navigation size={16} className="icon-green" />} label="Longitude"         value={currentPos ? currentPos.longitude.toFixed(4) + '°' : '—'} loading={loading && !currentPos} />
        <StatCard icon={<Zap size={16} className="icon-yellow" />}     label="Speed"             value={speed ? speed.toFixed(0) + ' km/h' : '—'}               loading={loading && !currentPos} />
        <StatCard icon={<Globe size={16} className="icon-purple" />}   label="Positions Tracked" value={positions.length.toString()}                             loading={loading && !currentPos} />
      </div>

      {/* Location banner */}
      <div className="glass-card location-banner">
        <MapPin size={18} className="icon-rose" />
        <div>
          <p className="location-label">Currently Over</p>
          {loading && !currentPos
            ? <div className="skeleton skeleton-location"></div>
            : <p className="location-name">{locationName}</p>
          }
        </div>
      </div>

      {/* Map + Astronauts */}
      <div className="map-astro-grid">
        {/* Map */}
        <div className="glass-card map-card">
          <MapContainer
            center={currentPos ? [currentPos.latitude, currentPos.longitude] : [0, 0]}
            zoom={3}
            style={{ height: '100%', width: '100%', borderRadius: '1rem' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            {currentPos && (
              <>
                <Marker position={[currentPos.latitude, currentPos.longitude]} icon={issIcon}>
                  <Popup>
                    <strong>🛸 ISS Current Position</strong><br />
                    Lat: {currentPos.latitude.toFixed(4)}°<br />
                    Lon: {currentPos.longitude.toFixed(4)}°<br />
                    Speed: {speed.toFixed(0)} km/h<br />
                    Over: {locationName}
                  </Popup>
                </Marker>
                <MapUpdater position={currentPos} />
              </>
            )}
            {polylinePositions.length > 1 && (
              <Polyline
                positions={polylinePositions}
                pathOptions={{ color: '#60a5fa', weight: 2.5, opacity: 0.75, dashArray: '7 5' }}
              />
            )}
          </MapContainer>
        </div>

        {/* Astronauts */}
        <div className="glass-card astro-panel">
          <div className="astro-header">
            <Users size={18} className="icon-indigo" />
            <h3>People in Space</h3>
          </div>
          <div className="astro-count">{astros.count}</div>
          <p className="astro-subtitle">astronauts in space right now</p>
          <div className="astro-list">
            {astros.people.map((p, i) => (
              <div key={i} className="astro-item">
                <div className="astro-avatar">{p.name.charAt(0)}</div>
                <div>
                  <p className="astro-name">{p.name}</p>
                  <p className="astro-craft">{p.craft}</p>
                </div>
              </div>
            ))}
            {astros.people.length === 0 && (
              <p className="astro-loading">Loading astronaut data…</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
