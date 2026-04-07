import { useState } from 'react';
import { useShipContext } from '../context/ShipContext';
import { ShieldAlert, AlertTriangle, Shield, CheckCircle2, List, Map as MapIcon, CloudSun, Compass, Ship } from 'lucide-react';

export function Sidebar({ onToggleMap, mapOpen }) {
  const { stats, filterRisk, setFilterRisk, ships } = useShipContext();
  const [showPriorityList, setShowPriorityList] = useState(false);

  const handleFilter = (level) => {
    setFilterRisk(filterRisk === level ? '' : level);
    setShowPriorityList(true); // Open the sub-list when filter is selected
  };

  const filteredShips = filterRisk ? ships.filter(s => s.risk_level === filterRisk) : [];

  return (
    <aside className="w-80 h-full bg-slate-900 border-r border-slate-800 p-5 flex flex-col z-50 text-slate-200 overflow-y-auto">
      <div className="flex items-center gap-3 mb-8">
        <Ship className="text-blue-500 w-8 h-8" />
        <h1 className="font-bold text-xl tracking-tight text-white leading-tight">Maritime Anomaly Detection</h1>
      </div>

      <div className="space-y-6 flex-1">
        {/* Priority Filter Section */}
        <div>
          <h2 className="text-[11px] uppercase font-mono tracking-widest text-slate-500 mb-4 inline-flex items-center gap-2">
            <Shield className="w-3 h-3"/> Monitoring Priorities
          </h2>
          
          <div className="grid gap-2 mb-4">
            <StatCard 
              icon={ShieldAlert} title="Critical Alerts" count={stats?.risk_counts?.CRITICAL || 0} 
              color="text-red-500" bg="bg-red-500/10 border-red-500/20"
              active={filterRisk === 'CRITICAL'} onClick={() => handleFilter('CRITICAL')}
            />
            <StatCard 
              icon={AlertTriangle} title="High Priority" count={stats?.risk_counts?.HIGH || 0} 
              color="text-orange-500" bg="bg-orange-500/10 border-orange-500/20"
              active={filterRisk === 'HIGH'} onClick={() => handleFilter('HIGH')}
            />
            <StatCard 
              icon={Shield} title="Medium Risk" count={stats?.risk_counts?.MEDIUM || 0} 
              color="text-yellow-500" bg="bg-yellow-500/10 border-yellow-500/20"
              active={filterRisk === 'MEDIUM'} onClick={() => handleFilter('MEDIUM')}
            />
            <StatCard 
              icon={CheckCircle2} title="Normal" count={stats?.risk_counts?.LOW || 0} 
              color="text-green-500" bg="bg-green-500/10 border-green-500/20"
              active={filterRisk === 'LOW'} onClick={() => handleFilter('LOW')}
            />
          </div>

          {/* Priority List Display */}
          {showPriorityList && filterRisk && (
            <div className="mt-4 bg-slate-800/50 rounded-xl p-3 border border-slate-700/50 max-h-48 overflow-y-auto">
               <div className="flex justify-between items-center mb-2 px-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Ships - {filterRisk}</span>
                  <button onClick={() => setShowPriorityList(false)} className="text-[10px] text-blue-400">Close</button>
               </div>
               <div className="space-y-2">
                 {filteredShips.length > 0 ? (
                   filteredShips.map(s => (
                     <div key={s.ship_id} className="p-2 bg-slate-900/50 border border-slate-700/50 rounded text-xs">
                        <div className="font-bold flex justify-between items-center mb-1">
                           <span className="text-white">ID: {s.ship_id}</span>
                           <span className="text-[9px] text-slate-500 font-mono italic">Anomaly</span>
                        </div>
                        <p className="text-slate-400 leading-tight italic truncate" title={s.insight}>{s.insight}</p>
                     </div>
                   ))
                 ) : (
                   <p className="text-[10px] text-slate-500 text-center py-4 italic">No active contacts in this priority.</p>
                 )}
               </div>
            </div>
          )}
        </div>

        {/* MISSION SECTOR INTEL */}
        <div className="pt-6 border-t border-slate-700">
          <h2 className="text-[12px] uppercase font-bold tracking-[0.2em] text-blue-400 mb-5 inline-flex items-center gap-2">
            <Compass className="w-4 h-4"/> MISSION SECTOR INTEL
          </h2>
          
          <div className="bg-blue-600/10 p-4 border border-blue-500/30 rounded-2xl shadow-lg">
             <div className="flex items-center gap-2 mb-2">
               <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
               <span className="text-[10px] text-blue-400 uppercase font-black tracking-widest">Active Zonal Boundary</span>
             </div>
             <p className="text-sm text-white font-bold mb-1">North Indian Ocean Patrolling Area</p>
             <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 mt-2 bg-black/40 p-2 rounded-lg">
                <span>LAT: 0-37°N</span>
                <span className="text-slate-600">|</span>
                <span>LON: 60-100°E</span>
             </div>
          </div>
        </div>

        {/* METEOROLOGICAL DATA - Sector 4 Info */}
        <div className="pt-6 border-t border-slate-700">
          <div className="bg-yellow-600/10 p-4 border border-yellow-500/30 rounded-2xl shadow-lg">
             <div className="flex items-center gap-2 mb-3">
               <CloudSun size={18} className="text-yellow-400" />
               <span className="text-[10px] text-yellow-500 uppercase font-black tracking-widest">MET DATA - Sector 4 (Goa Zone)</span>
             </div>
             <div className="flex items-end gap-3 justify-between">
                <div>
                  <span className="text-3xl font-bold text-white leading-none">28°C</span>
                  <p className="text-[11px] font-bold text-slate-100 uppercase mt-1">Clear Skies</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-mono block">Humidity: 65%</span>
                  <span className="text-[10px] text-blue-400 font-mono block">Wind: 14kn SW</span>
                </div>
             </div>
             <p className="text-[9px] mt-2 text-slate-500 italic">Note: Click any vessel to see weather at its exact position.</p>
          </div>
        </div>
      </div>

      <div className="pt-6 relative z-10">
        <button 
          onClick={onToggleMap}
          className={`w-full flex items-center justify-center gap-3 py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-300 ${
            mapOpen ? 'bg-slate-800 text-slate-400 border border-slate-700' : 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
          }`}
        >
          {mapOpen ? <List size={16}/> : <MapIcon size={16}/>}
          {mapOpen ? 'Intel Feed' : 'Tactical Map'}
        </button>
      </div>
    </aside>
  );
}

function StatCard({ icon: Icon, title, count, color, bg, border, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${bg} ${
        active 
          ? `border-current ${color} shadow-lg shadow-current/10 bg-opacity-20 translate-x-1 ring-1 ring-current` 
          : `${border} text-slate-400 hover:bg-slate-800/50`
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={16} className={color} />
        <span className="font-semibold text-xs text-slate-200">{title}</span>
      </div>
      <span className={`font-mono font-bold text-lg ${color}`}>{count > 999 ? '999+' : count}</span>
    </button>
  );
}
