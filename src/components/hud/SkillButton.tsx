import { useGameStore } from '../../store/gameStore';

export function SkillButton() {
  const skillCharge = useGameStore((s) => s.skillCharge);
  const skillActive = useGameStore((s) => s.skillActive);
  const toggleSkill = useGameStore((s) => s.toggleSkill);

  const canUse = skillCharge >= 50;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - skillCharge / 100);

  return (
    <div className="pointer-events-auto absolute bottom-4 left-4 z-20">
      <button
        onClick={toggleSkill}
        disabled={!canUse}
        title={canUse ? 'เปิดใช้งานทักษะพิเศษ (เพิ่มแรงส่ง +12%)' : 'สะสมเกจให้ถึง 50% เพื่อใช้ Skill'}
        className={`relative w-22 h-22 flex items-center justify-center rounded-full transition-transform ${
          canUse ? 'hover:scale-105 active:scale-95 cursor-pointer' : 'opacity-70 cursor-not-allowed'
        }`}
      >
        {/* Outer Charge Ring */}
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 90 90">
          <circle
            cx="45"
            cy="45"
            r={radius}
            fill="rgba(15, 23, 42, 0.35)"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="6"
          />
          <circle
            cx="45"
            cy="45"
            r={radius}
            fill="none"
            stroke={skillActive ? '#fde047' : '#8b5cf6'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>

        {/* Inner Button */}
        <div
          className={`absolute inset-2.5 rounded-full border-2 border-white flex flex-col items-center justify-center shadow-lg ${
            skillActive
              ? 'bg-gradient-to-b from-amber-300 to-orange-500 text-slate-900 animate-pulse'
              : 'bg-gradient-to-b from-emerald-400/90 to-teal-700/90 text-white'
          }`}
        >
          <span className="text-sm font-extrabold tracking-wider italic text-stroke-dark">
            SKILL
          </span>
          <span className="text-[10px] font-semibold opacity-90">
            {skillCharge}%
          </span>
        </div>
      </button>
    </div>
  );
}
