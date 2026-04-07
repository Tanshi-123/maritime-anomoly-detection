import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MapView } from './components/Map';
import { ShipContext } from './context/ShipContext';

function App() {
  const [ships, setShips] = useState([]);
  const [stats, setStats] = useState(null);
  const [mapOpen, setMapOpen] = useState(true); // Default to map open as it's the premium view
  const [filterRisk, setFilterRisk] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    try {
      // Parallel fetch for speed
      const [statsRes, shipsRes] = await Promise.all([
        fetch('http://localhost:5000/api/stats'),
        fetch(`http://localhost:5000/api/ships?limit=100${filterRisk ? `&risk_level=${filterRisk}` : ''}`)
      ]);
      
      const statsData = await statsRes.json();
      const shipsData = await shipsRes.json();
      
      setStats(statsData);
      setShips(shipsData.ships || []);
      setLoading(false);
    } catch (error) {
      console.error('Data Sync Error:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 15000); 
    return () => clearInterval(interval);
  }, [filterRisk]);

  return (
    <ShipContext.Provider value={{ ships, stats, setFilterRisk, filterRisk, loading }}>
      <div className="flex h-screen w-full relative bg-background overflow-hidden text-slate-200">
        
        {/* Absolute Background Effects */}
        <div className="absolute inset-0 bg-subtle-grid pointer-events-none opacity-20"></div>
        <div className="absolute top-0 right-0 w-[800px] height-[800px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        <Sidebar onToggleMap={() => setMapOpen(!mapOpen)} mapOpen={mapOpen} />
        
        <main className="flex-1 relative h-screen w-full transition-all duration-500 ease-in-out">
          {mapOpen ? <MapView /> : <Dashboard loading={loading} />}
        </main>
      </div>
    </ShipContext.Provider>
  );
}

export default App;
