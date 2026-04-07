import { useShipContext } from '../context/ShipContext';
import { ShipCard } from './ShipCard';
import { Loader2 } from 'lucide-react';

export function Dashboard({ loading }) {
  const { ships, filterRisk } = useShipContext();

  return (
    <div className="h-full w-full overflow-y-auto bg-background/95 backdrop-blur-3xl px-12 py-10">
      <div className="max-w-7xl mx-auto h-full flex flex-col">
        <header className="mb-10 pb-6 border-b border-white/5 flex gap-8 justify-between items-end relative z-10">
          <div>
            <h1 className="text-4xl justify-center font-bold text-white mb-2 tracking-tight">Active Intel Feed</h1>
            <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">
              {filterRisk 
                ? `Isolating: ${filterRisk} priority targets` 
                : 'Indian Ocean sector scanning'}
            </p>
          </div>
          <div className="flex flex-col text-right">
             <span className="text-3xl font-mono relative text-white">{ships.length}</span>
             <span className="text-xs text-blue-500 font-mono tracking-widest uppercase">Contacts Found</span>
          </div>
        </header>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-6" />
            <p className="font-mono text-sm tracking-[0.2em] uppercase animate-pulse">Initializing Database Uplink...</p>
          </div>
        ) : ships.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 border border-white/5 rounded-3xl bg-black/20">
             <div className="w-16 h-16 rounded-full border border-slate-700 flex items-center justify-center mb-4">
                <span className="block w-2 h-2 rounded-full bg-slate-500"></span>
             </div>
            <p className="text-slate-400 font-mono text-sm uppercase tracking-widest">Sector Clear / No targets matching criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 lg:mx-20 xl:grid-cols-2 gap-6 pb-20">
            {ships.map(ship => (
              <ShipCard key={ship.ship_id} ship={ship} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
