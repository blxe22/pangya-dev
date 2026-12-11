// Lightweight Web Audio API sound effects (no external audio files needed)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainVal = 0.14,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

export const sound = {
  click() {
    playTone(680, 920, 0.06, 'triangle', 0.09);
  },
  gaugeStart() {
    playTone(440, 660, 0.09, 'sine', 0.1);
  },
  powerLock() {
    playTone(587, 880, 0.1, 'triangle', 0.12);
  },
  pangyaImpact() {
    // Bright arcade chord
    playTone(523.25, 1046.5, 0.22, 'triangle', 0.14, 0);
    playTone(659.25, 1318.5, 0.24, 'sine', 0.12, 0.04);
    playTone(783.99, 1567.98, 0.28, 'sine', 0.12, 0.08);
  },
  puttHit() {
    playTone(220, 95, 0.08, 'sine', 0.16);
  },
  holeIn() {
    // Cup rattle + cheerful fanfare
    playTone(300, 180, 0.07, 'square', 0.07, 0);
    playTone(523.25, 523.25, 0.12, 'triangle', 0.14, 0.08);
    playTone(659.25, 659.25, 0.12, 'triangle', 0.14, 0.2);
    playTone(783.99, 783.99, 0.14, 'triangle', 0.14, 0.32);
    playTone(1046.5, 1046.5, 0.38, 'triangle', 0.16, 0.45);
  },
  skillActivate() {
    playTone(392, 1174, 0.28, 'sine', 0.13);
  },
};
