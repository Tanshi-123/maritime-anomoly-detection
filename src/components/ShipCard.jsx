import { Navigation, Activity, Radar, Skull } from 'lucide-react';
import { useEffect } from 'react';

const RISK_STYLES = {
  CRITICAL: { 
    border: 'border-critical/30', 
    text: 'text-critical', 
    glow: 'shadow-[0_0_40px_rgba(255,42,95,0.15)] hover:shadow-[0_0_60px_rgba(255,42,95,0.3)]',
    bgIcon: 'bg-critical/10 text-critical',
    bgPanel: 'bg-gradient-to-br from-critical/5 to-transparent'
  },
  HIGH: { 
    border: 'border-high/30', 
    text: 'text-high', 
    glow: 'shadow-[0_0_30px_rgba(255,138,0,0.1)] hover:shadow-[0_0_50px_rgba(255,138,0,0.2)]',
    bgIcon: 'bg-high/10 text-high',
    bgPanel: 'bg-gradient-to-br from-high/5 to-transparent'
  },
  MEDIUM: { 
    border: 'border-medium/30', 
    text: 'text-medium', 
    glow: 'hover:shadow-[0_0_30px_rgba(251,191,36,0.1)]',
    bgIcon: 'bg-medium/10 text-medium',
    bgPanel: 'bg-gradient-to-br from-medium/5 to-transparent'
  },
  LOW: { 
    border: 'border-white/5', 
    text: 'text-low', 
    glow: 'hover:shadow-[0_0_30px_rgba(0,229,255,0.05)]',
    bgIcon: 'bg-white/5 text-slate-400',
    bgPanel: 'bg-white/[0.02]'
  },
};

export function ShipCard({ ship }) {
  const styles = RISK_STYLES[ship.risk_level] || RISK_STYLES.LOW;

  useEffect(() => {
    if (ship.risk_level === 'CRITICAL') {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.1);
      } catch (e) {
        // audio context might be blocked
      }
    }
  }, [ship.risk_level]);

  return (
    <div className={`relative p-1 rounded-2xl bg-gradient-to-b from-white/10 to-transparent transition-all duration-500 hover:-translate-y-1 ${styles.glow}`}>
      <div className={`h-full rounded-xl bg-black/80 backdrop-blur-3xl border ${styles.border} ${styles.bgPanel} p-6 flex flex-col`}>
        
        {/* Header HUD */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border border-white/5 ${styles.bgIcon}`}>
              {ship.risk_level === 'CRITICAL' ? <Skull size={20} /> : <Radar size={20} />}
            </div>
            <div>
              <h3 className="text-2xl font-mono font-bold tracking-tight text-white leading-none">
                {ship.ship_id}
              </h3>
              <div className="flex gap-2 items-center mt-2">
                <div className={`w-2 h-2 rounded-full ${ship.risk_level === 'CRITICAL' ? 'bg-critical animate-pulse' : ship.risk_level === 'HIGH' ? 'bg-high' : ship.risk_level === 'MEDIUM' ? 'bg-medium' : 'bg-low'}`}></div>
                <span className={`text-[10px] uppercase font-mono tracking-widest ${styles.text}`}>
                  {ship.risk_level} THREAT
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">Last Contact</p>
            <p className="text-sm font-mono text-slate-300">
              {ship.timestamp.split(' ')[1] || ship.timestamp}
            </p>
          </div>
        </div>

        {/* AI Insight Reason - Premium Display */}
        {ship.insight && ship.insight !== 'Normal traffic pattern' && (
          <div className="mb-6 bg-red-900/10 rounded-xl p-4 border border-red-500/10 flex-1">
            <div className="flex items-start gap-3">
              <Activity className={`w-4 h-4 mt-0.5 ${styles.text}`} />
              <p className="text-sm text-slate-300 font-sans leading-relaxed tracking-wide">
                <span className="text-white font-medium mr-2">Anomaly Detected:</span>
                {ship.insight}
              </p>
            </div>
          </div>
        )}

        {/* Minimal Telemetry Ribbon */}
        <div className="mt-auto grid grid-cols-3 gap-2 border-t border-white/5 pt-4">
          <div>
            <p className="text-[9px] font-mono tracking-[0.2em] text-slate-500 uppercase mb-1">Velocity</p>
            <p className="font-mono text-lg text-white">
              {ship.speed.toFixed(1)} <span className="text-[10px] text-slate-500">KN</span>
            </p>
          </div>
          <div>
            <p className="text-[9px] font-mono tracking-[0.2em] text-slate-500 uppercase mb-1">Heading</p>
            <p className="font-mono text-lg text-white flex items-center gap-1">
              <Navigation size={12} className="text-slate-400" style={{ transform: `rotate(${ship.course}deg)` }}/> 
              {ship.course.toFixed(0)}°
            </p>
          </div>
          <div>
            <p className="text-[9px] font-mono tracking-[0.2em] text-slate-500 uppercase mb-1">Position</p>
            <p className="font-mono text-xs mt-2 text-slate-300 leading-tight">
              {ship.lat.toFixed(4)}<br/>{ship.lon.toFixed(4)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
