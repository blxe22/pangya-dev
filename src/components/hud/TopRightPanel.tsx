import { Info, Pause, Shuffle } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function TopRightPanel() {
  const wind = useGameStore((s) => s.wind);
  const setShowInfo = useGameStore((s) => s.setShowInfo);
  const setPaused = useGameStore((s) => s.setPaused);
  const resetHole = useGameStore((s) => s.resetHole);

  const windDeg = (wind.angle * 180) / Math.PI;

  return (
    <div className="pointer-events-auto absolute top-3 right-3 flex flex-col items-end gap-2 z-20">
      {/* Shuffle Tee, Info & Pause Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => resetHole(true)}
          title="สุ่มจุดเริ่มตีใหม่ (25–75m)"
          className="w-10 h-10 rounded-full bg-gradient-to-b from-amber-300 to-orange-500 border-2 border-white shadow-lg flex items-center justify-center text-white hover:scale-105 active:scale-95 transition"
        >
          <Shuffle className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowInfo(true)}
          title="วิธีเล่น"
          className="w-10 h-10 rounded-full bg-gradient-to-b from-cyan-400 to-teal-600 border-2 border-white shadow-lg flex items-center justify-center text-white hover:scale-105 active:scale-95 transition"
        >
          <Info className="w-5 h-5" />
        </button>
        <button
          onClick={() => setPaused(true)}
          title="หยุดชั่วคราว / รีเซ็ต"
          className="w-10 h-10 rounded-full bg-gradient-to-b from-teal-400 to-emerald-600 border-2 border-white shadow-lg flex items-center justify-center text-white hover:scale-105 active:scale-95 transition"
        >
          <Pause className="w-5 h-5" />
        </button>
      </div>

      {/* Wind Indicator (Orange Arrow + Speed) */}
      <div className="flex flex-col items-center bg-slate-900/35 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-white/25 shadow-md">
        <div
          className="w-9 h-9 flex items-center justify-center transition-transform duration-500"
          style={{ transform: `rotate(${windDeg}deg)` }}
        >
          <svg viewBox="0 0 40 40" className="w-9 h-9 drop-shadow-md">
            <polygon
              points="20,3 33,31 20,24 7,31"
              fill="url(#windGrad)"
              stroke="#fff7ed"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <span className="text-xs font-bold text-white text-stroke-dark -mt-0.5">
          {wind.speed.toFixed(1)}m/s
        </span>
      </div>
    </div>
  );
}
