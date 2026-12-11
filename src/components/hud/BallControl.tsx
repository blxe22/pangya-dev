import { useRef } from 'react';
import { ArrowDown, ArrowUp, Grid3X3, Video } from 'lucide-react';
import { CLUBS } from '../../engine/clubs';
import { useGameStore } from '../../store/gameStore';

export function BallControl() {
  const spin = useGameStore((s) => s.spin);
  const setSpin = useGameStore((s) => s.setSpin);
  const showGrid = useGameStore((s) => s.showGrid);
  const toggleGrid = useGameStore((s) => s.toggleGrid);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const cycleCameraMode = useGameStore((s) => s.cycleCameraMode);
  const clubId = useGameStore((s) => s.clubId);
  const cycleClub = useGameStore((s) => s.cycleClub);
  const loftOffsetDeg = useGameStore((s) => s.loftOffsetDeg);
  const adjustLoft = useGameStore((s) => s.adjustLoft);

  const club = CLUBS[clubId];
  const totalLoft = club.baseLoftDeg + loftOffsetDeg;

  const ballRef = useRef<HTMLDivElement>(null);

  const handleBallPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 && e.type !== 'pointerdown') return;
    if (!ballRef.current) return;
    const rect = ballRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    setSpin(nx, ny);
  };

  return (
    <div className="pointer-events-auto absolute bottom-3 right-3 flex items-end gap-2.5 z-20">
      {/* Height / Loft (สูง/ต่ำ) Control */}
      {clubId !== 'PT' && (
        <div className="flex flex-col items-center bg-slate-900/55 backdrop-blur-sm px-2 py-1.5 rounded-2xl border border-white/30 shadow-lg">
          <button
            onClick={() => adjustLoft(2.5)}
            title="เพิ่มความสูงวิถีลูก (W)"
            className="w-7 h-6 rounded-lg bg-sky-500/80 hover:bg-sky-400 text-white flex items-center justify-center active:scale-95 transition"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-bold text-amber-300 leading-tight mt-0.5">
            สูง {totalLoft.toFixed(0)}°
          </span>
          <span className="text-[9px] text-slate-200 leading-none mb-0.5">
            {loftOffsetDeg > 2 ? 'ลูกโด่ง' : loftOffsetDeg < -2 ? 'ลูกเรียด' : 'ปกติ'}
          </span>
          <button
            onClick={() => adjustLoft(-2.5)}
            title="ลดความสูงวิถีลูก (S)"
            className="w-7 h-6 rounded-lg bg-sky-500/80 hover:bg-sky-400 text-white flex items-center justify-center active:scale-95 transition"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toggle Slope Grid Button */}
      <button
        onClick={toggleGrid}
        title="เปิด/ปิด เส้นตารางอ่านไลน์"
        className={`w-11 h-11 rounded-full border-2 border-white shadow-lg flex items-center justify-center transition hover:scale-105 active:scale-95 ${
          showGrid
            ? 'bg-gradient-to-b from-emerald-400 to-teal-600 text-white'
            : 'bg-slate-700/80 text-slate-300'
        }`}
      >
        <Grid3X3 className="w-5 h-5" />
      </button>

      {/* Main 3D-Style Golf Ball Spin Widget */}
      <div className="relative flex flex-col items-center">
        {/* Clickable Club Selector above Ball */}
        <button
          onClick={cycleClub}
          title="คลิกเพื่อเปลี่ยนไม้กอล์ฟ (Q/E)"
          className="mb-1 px-2.5 py-0.5 rounded-full bg-slate-900/65 hover:bg-slate-800 border border-cyan-300/80 text-[11px] font-bold text-white flex items-center gap-1 shadow cursor-pointer active:scale-95 transition"
        >
          <span>{club.icon}</span>
          <span>
            {club.label} ({club.maxDist}m)
          </span>
        </button>

        {/* PT Badge */}
        <div className="absolute top-6 -right-1 z-10 w-7 h-7 rounded-full bg-gradient-to-br from-lime-300 to-emerald-500 border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-900 shadow">
          PT
        </div>

        {/* Golf Ball Hit-Point Selector */}
        <div
          ref={ballRef}
          onPointerDown={handleBallPointer}
          onPointerMove={handleBallPointer}
          title="คลิกหรือลากบนลูกกอล์ฟเพื่อปรับ Spin / Curve"
          className="relative w-24 h-24 rounded-full border-2 border-cyan-200/80 shadow-[0_6px_18px_rgba(0,0,0,0.45)] cursor-crosshair overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 35% 30%, #ffffff 0%, #e2e8f0 58%, #94a3b8 100%)',
          }}
        >
          {/* Subtle dimple texture */}
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(#64748b 1.2px, transparent 1.2px)',
              backgroundSize: '8px 8px',
            }}
          />

          {/* PANGYA Logo Band across ball */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
            <span className="text-sm font-black tracking-widest text-sky-500/85 italic drop-shadow-sm">
              PANGYA
            </span>
          </div>

          {/* Hit Point Red Dot */}
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-white shadow-md -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${(spin.x * 0.4 + 0.5) * 100}%`,
              top: `${(-spin.y * 0.4 + 0.5) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Camera / Drone View Toggle Button */}
      <button
        onClick={cycleCameraMode}
        title={`สลับมุมกล้อง (ปัจจุบัน: ${cameraMode})`}
        className="w-11 h-11 rounded-full bg-gradient-to-b from-cyan-400 to-blue-600 border-2 border-white shadow-lg flex flex-col items-center justify-center text-white hover:scale-105 active:scale-95 transition"
      >
        <Video className="w-4 h-4" />
        <span className="text-[8px] font-bold uppercase leading-none mt-0.5">
          {cameraMode}
        </span>
      </button>
    </div>
  );
}
