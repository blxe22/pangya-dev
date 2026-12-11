import { CLUBS } from '../../engine/clubs';
import { getRecommendedPower } from '../../engine/physics';
import {
  PANGYA_SWEET_SPOT,
  PANGYA_TOLERANCE,
  useGameStore,
} from '../../store/gameStore';

export function ShotGauge() {
  const phase = useGameStore((s) => s.phase);
  const power = useGameStore((s) => s.power);
  const impactCursor = useGameStore((s) => s.impactCursor);
  const ballPos = useGameStore((s) => s.ballPos);
  const clubId = useGameStore((s) => s.clubId);
  const handleGaugeAction = useGameStore((s) => s.handleGaugeAction);
  const adjustAim = useGameStore((s) => s.adjustAim);

  const club = CLUBS[clubId];
  const recommendedPower = getRecommendedPower(ballPos[0], ballPos[2], clubId);
  const sweetLeft = (PANGYA_SWEET_SPOT - PANGYA_TOLERANCE) * 100;
  const sweetWidth = PANGYA_TOLERANCE * 2 * 100;

  const actionLabel =
    phase === 'aiming'
      ? 'กด SPACE หรือคลิกเกจเพื่อเริ่มตี'
      : phase === 'charging'
      ? 'กดอีกครั้งเพื่อล็อกความแรง!'
      : phase === 'impact'
      ? 'กดตรงโซน PANGYA!'
      : phase === 'rolling'
      ? 'ลูกกำลังกลิ้ง...'
      : 'ลงหลุมแล้ว!';

  return (
    <div className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 w-[min(92vw,480px)]">
      {/* Aim Helper Buttons + Status Prompt */}
      <div className="flex items-center gap-2 mb-2">
        {phase === 'aiming' && (
          <button
            onClick={() => adjustAim(0.05)}
            className="px-2.5 py-0.5 rounded-full bg-slate-900/50 hover:bg-slate-900/75 text-white text-xs font-bold border border-white/30"
          >
            ◀ เล็งซ้าย (A)
          </button>
        )}
        <div className="px-3 py-0.5 rounded-full bg-slate-900/55 text-white text-xs font-semibold border border-white/25 backdrop-blur-sm">
          {actionLabel}
        </div>
        {phase === 'aiming' && (
          <button
            onClick={() => adjustAim(-0.05)}
            className="px-2.5 py-0.5 rounded-full bg-slate-900/50 hover:bg-slate-900/75 text-white text-xs font-bold border border-white/30"
          >
            เล็งขวา (D) ▶
          </button>
        )}
      </div>

      {/* Main Gauge Container */}
      <div
        onClick={handleGaugeAction}
        role="button"
        tabIndex={0}
        className="relative w-full h-11 cursor-pointer select-none group"
      >
        {/* Red Flag Recommended Power Marker above bar */}
        <div
          className="absolute -top-6 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-200"
          style={{ left: `${recommendedPower * 100}%` }}
        >
          <div className="w-6 h-6 rounded-full bg-slate-800/80 border border-white flex items-center justify-center shadow text-xs">
            🚩
          </div>
          <div className="w-0 h-0 border-l-[4px] border-r-[4px] border-t-[5px] border-l-transparent border-r-transparent border-t-white" />
        </div>

        {/* Chibi Mascot + PANGYA Badge above Sweet Spot */}
        <div
          className="absolute -top-11 -translate-x-1/2 flex flex-col items-center pointer-events-none"
          style={{ left: `${PANGYA_SWEET_SPOT * 100}%` }}
        >
          <div className="w-7 h-7 rounded-full bg-indigo-900 border-2 border-purple-300 flex items-center justify-center shadow-md text-[11px]">
            🎩
          </div>
          <div className="px-2 py-0.2 rounded-full bg-white border border-slate-700 text-[10px] font-extrabold text-slate-800 tracking-wider shadow -mt-1">
            PANGYA
          </div>
        </div>

        {/* Gauge Track */}
        <div className="relative w-full h-7 mt-2 rounded-full bg-slate-800/80 border-2 border-cyan-300/90 shadow-[0_4px_14px_rgba(0,0,0,0.45)] overflow-hidden">
          {/* Power Fill (Cyan) */}
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-400 via-sky-300 to-teal-300 transition-none"
            style={{ width: `${power * 100}%` }}
          />

          {/* Pangya Sweet Spot Zone (Yellow/Red) */}
          <div
            className="absolute inset-y-0 bg-gradient-to-r from-red-500 via-amber-300 to-red-500 opacity-95"
            style={{
              left: `${sweetLeft}%`,
              width: `${sweetWidth}%`,
            }}
          />

          {/* 12 Segment Dividers */}
          <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="border-r border-white/35 h-full" />
            ))}
          </div>

          {/* Impact Cursor (visible during impact phase) */}
          {(phase === 'impact' || phase === 'swinging') && (
            <div
              className="absolute top-0 bottom-0 w-2 -translate-x-1/2 bg-yellow-300 border border-slate-900 shadow-[0_0_10px_#fde047]"
              style={{ left: `${impactCursor * 100}%` }}
            />
          )}
        </div>

        {/* Distance Scale Labels */}
        <div className="flex justify-between text-[11px] font-bold text-white text-stroke-dark px-1 mt-0.5">
          <span>0m</span>
          <span>{(club.maxDist / 2).toFixed(1)}m</span>
          <span>{club.maxDist}m</span>
        </div>
      </div>
    </div>
  );
}
