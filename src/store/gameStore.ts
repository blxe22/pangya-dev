import { create } from 'zustand';
import { CLUB_ORDER, ClubId } from '../engine/clubs';
import {
  BALL_RADIUS,
  computeInitialShotVelocity,
  stepBallPhysics,
} from '../engine/physics';
import { sound } from '../engine/sound';
import {
  HOLE_XZ,
  INITIAL_BALL_XZ,
  SurfaceType,
  getDistanceToHole,
  getRandomTeeXZ,
  getSurfaceType,
  getTerrainHeight,
} from '../engine/terrain';

export type GamePhase =
  | 'aiming'
  | 'charging'
  | 'impact'
  | 'swinging'
  | 'rolling'
  | 'holed';

export type CameraMode = 'follow' | 'top' | 'pin';

export const PANGYA_SWEET_SPOT = 0.85;
export const PANGYA_TOLERANCE = 0.045;

function pickBestClub(x: number, z: number): ClubId {
  if (getSurfaceType(x, z) === 'green') return 'PT';
  const dist = getDistanceToHole(x, z);
  if (dist <= 9.5) return 'PT';
  if (dist <= 23) return 'PW';
  if (dist <= 43) return '5I';
  return '1W';
}

interface GameState {
  phase: GamePhase;
  ballPos: [number, number, number];
  stancePos: [number, number, number];
  ballVel: [number, number, number];
  holePos: [number, number, number];
  clubId: ClubId;
  loftOffsetDeg: number; // -10 (low) to +15 (high)
  aimAngle: number;
  power: number;
  gaugeDir: 1 | -1;
  impactCursor: number;
  isPangya: boolean;
  spin: { x: number; y: number };
  strokes: number;
  pt: number;
  maxPt: number;
  skillCharge: number;
  skillActive: boolean;
  wind: { angle: number; speed: number };
  showGrid: boolean;
  cameraMode: CameraMode;
  activeCharacter: 0 | 1 | 2;
  showInfo: boolean;
  isPaused: boolean;
  bannerText: string | null;
  hitEvent: { id: number; pos: [number, number, number]; isPangya: boolean } | null;
  bounceEvent: { id: number; pos: [number, number, number]; surface: SurfaceType } | null;
  teeXZ: [number, number];

  // Actions
  adjustAim: (deltaRad: number) => void;
  setAimAngle: (angle: number) => void;
  adjustLoft: (deltaDeg: number) => void;
  cycleClub: () => void;
  setClub: (clubId: ClubId) => void;
  setSpin: (x: number, y: number) => void;
  toggleGrid: () => void;
  cycleCameraMode: () => void;
  toggleSkill: () => void;
  setActiveCharacter: (idx: 0 | 1 | 2) => void;
  setShowInfo: (show: boolean) => void;
  setPaused: (paused: boolean) => void;
  handleGaugeAction: () => void;
  tick: (dt: number) => void;
  resetHole: (randomizeTee?: boolean) => void;
}

const initialBallY = getTerrainHeight(INITIAL_BALL_XZ[0], INITIAL_BALL_XZ[1]) + BALL_RADIUS;
const initialHoleY = getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]);

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'aiming',
  ballPos: [INITIAL_BALL_XZ[0], initialBallY, INITIAL_BALL_XZ[1]],
  stancePos: [INITIAL_BALL_XZ[0], initialBallY, INITIAL_BALL_XZ[1]],
  ballVel: [0, 0, 0],
  holePos: [HOLE_XZ[0], initialHoleY, HOLE_XZ[1]],
  clubId: pickBestClub(INITIAL_BALL_XZ[0], INITIAL_BALL_XZ[1]),
  loftOffsetDeg: 0,
  aimAngle: 0,
  power: 0,
  gaugeDir: 1,
  impactCursor: 0,
  isPangya: false,
  spin: { x: 0, y: 0 },
  strokes: 1,
  pt: 1790,
  maxPt: 8000,
  skillCharge: 65,
  skillActive: false,
  wind: { angle: -0.6, speed: 2.4 },
  showGrid: true,
  cameraMode: 'follow',
  activeCharacter: 2,
  showInfo: false,
  isPaused: false,
  bannerText: null,
  hitEvent: null,
  bounceEvent: null,
  teeXZ: INITIAL_BALL_XZ,

  adjustAim: (deltaRad) =>
    set((s) => (s.phase === 'aiming' ? { aimAngle: s.aimAngle + deltaRad } : s)),

  setAimAngle: (angle) =>
    set((s) => (s.phase === 'aiming' ? { aimAngle: angle } : s)),

  adjustLoft: (deltaDeg) => {
    const s = get();
    if (s.phase !== 'aiming' || s.clubId === 'PT') return;
    sound.click();
    set({
      loftOffsetDeg: Math.max(-10, Math.min(15, s.loftOffsetDeg + deltaDeg)),
    });
  },

  cycleClub: () => {
    const s = get();
    if (s.phase !== 'aiming') return;
    sound.click();
    const next = CLUB_ORDER[(CLUB_ORDER.indexOf(s.clubId) + 1) % CLUB_ORDER.length];
    set({ clubId: next, loftOffsetDeg: 0 });
  },

  setClub: (clubId) => {
    const s = get();
    if (s.phase !== 'aiming') return;
    sound.click();
    set({ clubId, loftOffsetDeg: 0 });
  },

  setSpin: (x, y) =>
    set((s) => {
      if (s.phase !== 'aiming') return s;
      const len = Math.hypot(x, y);
      const clampedX = len > 1 ? x / len : x;
      const clampedY = len > 1 ? y / len : y;
      return { spin: { x: clampedX, y: clampedY } };
    }),

  toggleGrid: () => {
    sound.click();
    set((s) => ({ showGrid: !s.showGrid }));
  },

  cycleCameraMode: () => {
    sound.click();
    set((s) => {
      const order: CameraMode[] = ['follow', 'top', 'pin'];
      const next = order[(order.indexOf(s.cameraMode) + 1) % order.length];
      return { cameraMode: next };
    });
  },

  toggleSkill: () => {
    const s = get();
    if (s.phase !== 'aiming' || s.skillCharge < 50) return;
    sound.skillActivate();
    set({
      skillActive: !s.skillActive,
      bannerText: !s.skillActive ? 'SKILL READY!' : null,
    });
  },

  setActiveCharacter: (idx) => {
    sound.click();
    set({ activeCharacter: idx });
  },

  setShowInfo: (show) => {
    sound.click();
    set({ showInfo: show });
  },

  setPaused: (paused) => {
    sound.click();
    set({ isPaused: paused });
  },

  handleGaugeAction: () => {
    const s = get();
    if (s.isPaused || s.showInfo) return;

    if (s.phase === 'aiming') {
      sound.gaugeStart();
      set({
        phase: 'charging',
        power: 0.02,
        gaugeDir: 1,
        isPangya: false,
        bannerText: null,
      });
    } else if (s.phase === 'charging') {
      sound.powerLock();
      set({
        phase: 'impact',
        impactCursor: 1.0,
      });
    } else if (s.phase === 'impact') {
      const offset = s.impactCursor - PANGYA_SWEET_SPOT;
      const hitPangya = Math.abs(offset) <= PANGYA_TOLERANCE;
      if (hitPangya) {
        sound.pangyaImpact();
      } else {
        sound.puttHit();
      }

      const vel = computeInitialShotVelocity(
        s.clubId,
        s.power,
        s.aimAngle,
        s.loftOffsetDeg,
        offset,
        hitPangya,
        s.skillActive,
        s.spin
      );

      set({
        phase: 'swinging',
        isPangya: hitPangya,
        ballVel: vel,
        bannerText: hitPangya ? 'PANGYA!' : 'NICE SHOT',
        pt: Math.min(s.maxPt, s.pt + (hitPangya ? 350 : 120)),
        skillCharge: s.skillActive
          ? Math.max(0, s.skillCharge - 50)
          : Math.min(100, s.skillCharge + (hitPangya ? 25 : 10)),
      });

      setTimeout(() => {
        const curr = get();
        if (curr.phase === 'swinging') {
          sound.puttHit();
          set({
            phase: 'rolling',
            hitEvent: {
              id: Date.now(),
              pos: [...curr.ballPos] as [number, number, number],
              isPangya: curr.isPangya,
            },
          });
        }
      }, 280);
    }
  },

  tick: (dt) => {
    const s = get();
    if (s.isPaused) return;

    if (s.phase === 'charging') {
      const speed = 0.85;
      let nextPower = s.power + s.gaugeDir * speed * dt;
      let nextDir = s.gaugeDir;
      if (nextPower >= 1) {
        nextPower = 1;
        nextDir = -1;
      } else if (nextPower <= 0.02) {
        nextPower = 0.02;
        nextDir = 1;
      }
      set({ power: nextPower, gaugeDir: nextDir });
      return;
    }

    if (s.phase === 'impact') {
      const impactSpeed = 0.95;
      const nextCursor = s.impactCursor - impactSpeed * dt;
      if (nextCursor <= 0.05) {
        sound.puttHit();
        const vel = computeInitialShotVelocity(
          s.clubId,
          s.power,
          s.aimAngle,
          s.loftOffsetDeg,
          -0.25,
          false,
          s.skillActive,
          s.spin
        );
        set({
          phase: 'rolling',
          impactCursor: 0.05,
          isPangya: false,
          ballVel: vel,
          bannerText: 'MISS!',
        });
      } else {
        set({ impactCursor: nextCursor });
      }
      return;
    }

    if (s.phase === 'rolling') {
      const res = stepBallPhysics({
        pos: s.ballPos,
        vel: s.ballVel,
        spin: s.spin,
        wind: s.wind,
        dt,
      });

      if (res.holed) {
        sound.holeIn();
        set({
          phase: 'holed',
          ballPos: res.pos,
          ballVel: [0, 0, 0],
          skillActive: false,
          pt: Math.min(s.maxPt, s.pt + 600),
          bannerText: s.strokes === 1 ? 'HOLE IN ONE!' : 'CUP IN!',
        });
      } else if (res.outOfBounds) {
        const resetY =
          getTerrainHeight(s.teeXZ[0], s.teeXZ[1]) + BALL_RADIUS;
        const dx = HOLE_XZ[0] - s.teeXZ[0];
        const dz = HOLE_XZ[1] - s.teeXZ[1];
        set({
          phase: 'aiming',
          ballPos: [s.teeXZ[0], resetY, s.teeXZ[1]],
          stancePos: [s.teeXZ[0], resetY, s.teeXZ[1]],
          ballVel: [0, 0, 0],
          aimAngle: Math.atan2(dx, -dz),
          clubId: pickBestClub(s.teeXZ[0], s.teeXZ[1]),
          loftOffsetDeg: 0,
          strokes: s.strokes + 1,
          skillActive: false,
          bannerText: 'OUT OF BOUNDS',
        });
      } else if (res.settled) {
        const dx = HOLE_XZ[0] - res.pos[0];
        const dz = HOLE_XZ[1] - res.pos[2];
        const nextAim = Math.atan2(dx, -dz);
        set({
          phase: 'aiming',
          ballPos: res.pos,
          stancePos: res.pos,
          ballVel: [0, 0, 0],
          aimAngle: nextAim,
          clubId: pickBestClub(res.pos[0], res.pos[2]),
          loftOffsetDeg: 0,
          strokes: s.strokes + 1,
          skillActive: false,
          bannerText: null,
        });
      } else {
        set({
          ballPos: res.pos,
          ballVel: res.vel,
          ...(res.bouncedSurface
            ? {
                bounceEvent: {
                  id: Date.now() + Math.random(),
                  pos: res.pos,
                  surface: res.bouncedSurface,
                },
              }
            : {}),
        });
      }
    }
  },

  resetHole: (randomizeTee = false) => {
    sound.click();
    const tee = randomizeTee ? getRandomTeeXZ() : INITIAL_BALL_XZ;
    const y = getTerrainHeight(tee[0], tee[1]) + BALL_RADIUS;
    const dx = HOLE_XZ[0] - tee[0];
    const dz = HOLE_XZ[1] - tee[1];
    set({
      phase: 'aiming',
      teeXZ: tee,
      ballPos: [tee[0], y, tee[1]],
      stancePos: [tee[0], y, tee[1]],
      ballVel: [0, 0, 0],
      clubId: pickBestClub(tee[0], tee[1]),
      loftOffsetDeg: 0,
      aimAngle: Math.atan2(dx, -dz),
      power: 0,
      isPangya: false,
      spin: { x: 0, y: 0 },
      strokes: 1,
      skillActive: false,
      isPaused: false,
      bannerText: null,
      hitEvent: null,
      bounceEvent: null,
      wind: {
        angle: (Math.random() - 0.5) * Math.PI * 2,
        speed: Number((1.2 + Math.random() * 3.5).toFixed(1)),
      },
    });
  },
}));
