import { useGameStore } from '../../store/gameStore';

const PORTRAITS = [
  { name: 'Nuri', bg: 'from-slate-700 to-slate-900', hair: '#1e293b', accent: '#ef4444' },
  { name: 'Kooh', bg: 'from-purple-400 to-indigo-600', hair: '#c4b5fd', accent: '#f472b6' },
  { name: 'Lucia', bg: 'from-sky-400 to-cyan-600', hair: '#0284c7', accent: '#38bdf8' },
];

const HOLE_BADGES = [1, 2, 3, 5];

export function TopLeftPanel() {
  const strokes = useGameStore((s) => s.strokes);
  const pt = useGameStore((s) => s.pt);
  const maxPt = useGameStore((s) => s.maxPt);
  const activeCharacter = useGameStore((s) => s.activeCharacter);
  const setActiveCharacter = useGameStore((s) => s.setActiveCharacter);

  return (
    <div className="pointer-events-auto absolute top-3 left-3 flex flex-col gap-2.5 z-20">
      {/* Top row: Hole/Shot badges + PT counter */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          {HOLE_BADGES.map((num, idx) => {
            const isActive = idx === 0;
            return (
              <div
                key={num}
                className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold border shadow-sm ${
                  isActive
                    ? 'bg-emerald-400 text-slate-900 border-white'
                    : 'bg-teal-600/80 text-white border-teal-300/60'
                }`}
              >
                {num}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900/35 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/25">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-300 to-teal-500 border border-white flex items-center justify-center text-[10px] font-extrabold text-slate-900 shadow">
            PT
          </div>
          <span className="text-sm font-bold text-white text-stroke-dark tracking-wide">
            {pt}/{maxPt}
          </span>
        </div>

        <div className="px-2 py-0.5 rounded-full bg-amber-400/90 text-slate-900 text-xs font-bold border border-white shadow">
          Shot {strokes}
        </div>
      </div>

      {/* Vertical Stack of 3 Character Portraits */}
      <div className="flex flex-col gap-2 mt-1">
        {PORTRAITS.map((char, idx) => {
          const selected = activeCharacter === idx;
          return (
            <button
              key={char.name}
              onClick={() => setActiveCharacter(idx as 0 | 1 | 2)}
              title={`เลือกตัวละคร ${char.name}`}
              className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 transition-transform ${
                selected
                  ? 'border-cyan-300 scale-105 shadow-[0_0_12px_rgba(34,211,238,0.8)]'
                  : 'border-white/70 opacity-85 hover:opacity-100'
              } bg-gradient-to-b ${char.bg}`}
            >
              {/* Stylized Anime Portrait SVG */}
              <svg viewBox="0 0 48 48" className="w-full h-full">
                <circle cx="24" cy="24" r="14" fill="#fde2cf" />
                <path
                  d="M10 22 C10 10, 38 10, 38 22 L40 36 L8 36 Z"
                  fill={char.hair}
                  opacity="0.92"
                />
                <circle cx="24" cy="25" r="10.5" fill="#fde2cf" />
                <path
                  d="M12 20 Q24 11 36 20 Q32 14 24 14 Q16 14 12 20 Z"
                  fill={char.hair}
                />
                {/* Eyes */}
                <ellipse cx="20" cy="25.5" rx="1.8" ry="2.4" fill="#1e293b" />
                <ellipse cx="28" cy="25.5" rx="1.8" ry="2.4" fill="#1e293b" />
                <circle cx="20.6" cy="24.6" r="0.7" fill="#ffffff" />
                <circle cx="28.6" cy="24.6" r="0.7" fill="#ffffff" />
                {/* Blush */}
                <ellipse cx="17.5" cy="28" rx="1.8" ry="0.9" fill="#fca5a5" opacity="0.7" />
                <ellipse cx="30.5" cy="28" rx="1.8" ry="0.9" fill="#fca5a5" opacity="0.7" />
                {/* Outfit collar */}
                <path d="M14 42 Q24 35 34 42 L34 48 L14 48 Z" fill={char.accent} />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
