import { RotateCcw, Shuffle, Trophy } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function GameOverlays() {
  const phase = useGameStore((s) => s.phase);
  const bannerText = useGameStore((s) => s.bannerText);
  const strokes = useGameStore((s) => s.strokes);
  const pt = useGameStore((s) => s.pt);
  const showInfo = useGameStore((s) => s.showInfo);
  const setShowInfo = useGameStore((s) => s.setShowInfo);
  const isPaused = useGameStore((s) => s.isPaused);
  const setPaused = useGameStore((s) => s.setPaused);
  const resetHole = useGameStore((s) => s.resetHole);

  return (
    <>
      {/* Center Action Banner (PANGYA! / SKILL READY!) */}
      {bannerText && phase !== 'holed' && (
        <div className="pointer-events-none fixed inset-x-0 top-24 flex justify-center z-30">
          <div className="px-6 py-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 border-2 border-white shadow-xl animate-bounce">
            <span className="text-2xl font-black italic tracking-wider text-slate-900">
              {bannerText}
            </span>
          </div>
        </div>
      )}

      {/* Hole Complete Modal */}
      {phase === 'holed' && (
        <div className="pointer-events-auto fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center z-40">
          <div className="w-[min(90vw,360px)] rounded-3xl bg-gradient-to-b from-sky-50 to-white border-4 border-cyan-400 p-6 shadow-2xl flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 border-2 border-white flex items-center justify-center shadow-lg mb-3">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-black text-sky-700">
              {strokes === 1 ? 'ONE PUTT! สุดยอด!' : 'CUP IN! ลงหลุมแล้ว!'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              ใช้ทั้งหมด <span className="font-bold text-slate-900">{strokes}</span> ช็อต · คะแนนสะสม{' '}
              <span className="font-bold text-teal-600">{pt} PT</span>
            </p>
            <div className="mt-5 w-full flex flex-col gap-2">
              <button
                onClick={() => resetHole(true)}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-bold border-2 border-white shadow-md hover:brightness-105 active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Shuffle className="w-4 h-4" />
                สุ่มระยะใหม่ (25–75m)
              </button>
              <button
                onClick={() => resetHole(false)}
                className="w-full py-2 rounded-full bg-sky-100 text-sky-800 font-bold hover:bg-sky-200 transition flex items-center justify-center gap-2 text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                เล่นระยะเดิม (40m)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Info Modal */}
      {showInfo && (
        <div className="pointer-events-auto fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center z-40">
          <div className="w-[min(90vw,400px)] rounded-3xl bg-white border-4 border-cyan-400 p-6 shadow-2xl">
            <h3 className="text-xl font-black text-sky-700 mb-3">
              วิธีเล่น Pangya 3D (Putting Green)
            </h3>
            <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
              <li>
                <b>เล็งทิศทาง:</b> กดปุ่ม <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">A</kbd> /{' '}
                <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">D</kbd> หรือปุ่มลูกศรซ้าย-ขวา
              </li>
              <li>
                <b>เปลี่ยนไม้กอล์ฟ:</b> กด <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">Q</kbd> /{' '}
                <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">E</kbd> หรือคลิกชื่อไม้เหนือลูกกอล์ฟ (1W / 5I / PW / PUTTER)
              </li>
              <li>
                <b>ปรับความสูง-ต่ำ (Loft):</b> กด <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">W</kbd> /{' '}
                <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">S</kbd> หรือปุ่ม ▲/▼ เพื่อตีลูกโด่งหรือลูกเรียด
              </li>
              <li>
                <b>ตีลูก (3-Click):</b> กด <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border">Space</kbd> หรือคลิกที่แถบเกจด้านล่าง
                <br />
                1) เริ่มวิ่งเกจ → 2) ล็อกความแรง (ดูธงแดงเป็นระยะแนะนำ) → 3) กดให้ตรงโซน <b>PANGYA</b>
              </li>
              <li>
                <b>อ่านไลน์กรีน:</b> จุดสีขาวบนตารางสีเขียวจะไหลไปตามทิศทางความลาดเอียง
              </li>
              <li>
                <b>Spin / Curve:</b> คลิกหรือลากจุดสีแดงบนลูกกอล์ฟมุมขวาล่าง
              </li>
            </ul>
            <button
              onClick={() => setShowInfo(false)}
              className="mt-5 w-full py-2 rounded-full bg-sky-500 text-white font-bold hover:bg-sky-600 transition"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {isPaused && (
        <div className="pointer-events-auto fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center z-40">
          <div className="w-[min(90vw,320px)] rounded-3xl bg-white border-4 border-emerald-400 p-6 shadow-2xl flex flex-col gap-3 text-center">
            <h3 className="text-xl font-black text-slate-800">หยุดเกมชั่วคราว</h3>
            <button
              onClick={() => setPaused(false)}
              className="py-2.5 rounded-full bg-emerald-500 text-white font-bold hover:bg-emerald-600 transition"
            >
              เล่นต่อ
            </button>
            <button
              onClick={() => resetHole(true)}
              className="py-2.5 rounded-full bg-sky-500 text-white font-bold hover:bg-sky-600 transition"
            >
              สุ่มระยะใหม่ (25–75m)
            </button>
            <button
              onClick={() => resetHole(false)}
              className="py-2.5 rounded-full bg-amber-400 text-slate-900 font-bold hover:bg-amber-500 transition"
            >
              เริ่มหลุมใหม่ (40m)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
