import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon } from 'react-leaflet';
import L from 'leaflet';
import { useShipContext } from '../context/ShipContext';
import { Activity, Navigation, Info, CloudSun } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// marker icons based on user request: Red, Orange, Green
const createIcon = (color) => {
  return L.divIcon({
    className: 'custom-icon',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -7]
  });
};

const ICONS = {
  CRITICAL: createIcon('#ef4444'), // Red
  HIGH: createIcon('#f97316'),     // Orange
  MEDIUM: createIcon('#facc15'),   // Yellow
  LOW: createIcon('#22c55e'),      // Green
};

// Zonal boundary for North Indian Ocean
const INDIAN_OCEAN_BOUNDARY = [
  [0, 60], [37, 60], [37, 100], [0, 100], [0, 60]
];

export function MapView() {
  const { filterRisk, ships } = useShipContext();

  const [lastSeenIds, setLastSeenIds] = useState(new Set());

  // Buzzer for high emergency
  useEffect(() => {
    const criticalShipIds = ships
      .filter(s => s.risk_level === 'CRITICAL')
      .map(s => s.ship_id);
    
    // Detect 'New' critical alert (only beep if ID is not in lastSeenIds)
    const newCriticalShips = criticalShipIds.filter(id => !lastSeenIds.has(id));

    if (newCriticalShips.length > 0) {
      const playBuzzer = () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } catch (e) {}
      };
      playBuzzer();
      
      // Update the set of seen IDs
      setLastSeenIds(new Set([...lastSeenIds, ...newCriticalShips]));
    }
  }, [ships]);

  const [weatherMap, setWeatherMap] = useState({});

  const handleMarkerClick = async (ship) => {
    console.log("⚓ Tactical Intercept - Vessel ID:", ship?.ship_id);
    
    if (!ship || !ship.ship_id) return;

    // 1. Tactical Beep
    if (ship.risk_level === 'CRITICAL' || ship.risk_level === 'HIGH') {
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.05, ctx.currentTime);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
          }
        } catch (e) {
          console.error("Audio failed", e);
        }
    }

    // 2. Fetch Live Weather for ship location
    if (typeof ship.lat === 'number' && typeof ship.lon === 'number') {
        try {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${ship.lat}&longitude=${ship.lon}&current_weather=true`;
          const resp = await fetch(url);
          const data = await resp.json();
          if (data && data.current_weather) {
            setWeatherMap(prev => ({
              ...prev,
              [ship.ship_id]: {
                temp: data.current_weather.temperature,
                wind: data.current_weather.windspeed,
              }
            }));
          }
        } catch (e) {
          console.warn("Weather sync failed", e);
        }
    }
  };

  const center = [18.0, 78.0]; // Centered on India

  return (
    <div className="absolute inset-0 z-0 bg-slate-100">
      <MapContainer 
        center={center} 
        zoom={5} 
        style={{ height: '100%', width: '100%' }}
      >
        {/* Colorful Tile Layer - Voyager style for high-end look */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; CARTO &copy; OpenStreetMap contributors'
        />

        {/* Zonal Boundary */}
        <Polygon 
          positions={INDIAN_OCEAN_BOUNDARY} 
          pathOptions={{ color: '#3b82f6', weight: 3, fillOpacity: 0.1, dashArray: '10 10' }} 
        />

        {ships.map((ship) => (
          <Marker 
            key={ship.ship_id} 
            position={[ship.lat, ship.lon]}
            icon={ICONS[ship.risk_level] || ICONS.LOW}
            eventHandlers={{ click: () => handleMarkerClick(ship) }}
          >
            <Popup className="ship-popup">
              <div className="p-2 min-w-[180px]">
                <div className="flex items-center justify-between border-b pb-2 mb-2">
                  <h3 className="font-bold text-blue-600">ID: {ship.ship_id}</h3>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold text-white ${
                      ship.risk_level === 'CRITICAL' ? 'bg-red-500' : 
                      ship.risk_level === 'HIGH' ? 'bg-orange-500' : 'bg-green-500'
                    }`}>
                      {ship.risk_level}
                    </span>
                    <span className={`text-[8px] px-1 rounded uppercase font-mono ${
                      ship.sector_status === 'IN SECTOR' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600 border border-red-200'
                    }`}>
                      {ship.sector_status}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-1 text-sm text-gray-700">
                  <p className="flex justify-between">
                    <span className="font-semibold">Lat:</span> 
                    <span>{ship.lat.toFixed(4)}°N</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="font-semibold">Lon:</span> 
                    <span>{ship.lon.toFixed(4)}°E</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="font-semibold">Speed:</span> 
                    <span>{ship.speed.toFixed(1)} kn</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="font-semibold">Course:</span> 
                    <span className="flex items-center gap-1">
                       <Navigation size={12} style={{ transform: `rotate(${ship.course}deg)` }}/>
                       {ship.course.toFixed(0)}°
                    </span>
                  </p>
                </div>

                {weatherMap[ship.ship_id] && (
                  <div className="mt-3 p-2 bg-blue-50 border border-blue-100 rounded text-[10px]">
                     <div className="flex items-center gap-1 font-bold text-blue-700 mb-1">
                        <CloudSun size={12}/> LOCAL INTEL
                     </div>
                     <div className="flex justify-between">
                        <span>Temp: {weatherMap[ship.ship_id].temp}°C</span>
                        <span>Wind: {weatherMap[ship.ship_id].wind}km/h</span>
                     </div>
                  </div>
                )}

                {ship.insight && ship.insight !== 'Normal traffic pattern' && (
                  <div className="mt-3 p-2 bg-red-50 rounded text-[11px] border border-red-100 flex gap-2">
                    <Activity size={14} className="text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <span className="font-bold text-red-700">Anomaly:</span>
                        <p className="text-red-600 italic leading-tight">{ship.insight}</p>
                    </div>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
