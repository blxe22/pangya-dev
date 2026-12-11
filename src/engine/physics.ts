import { CLUBS, ClubId } from './clubs';
import {
  COURSE_HALF_WIDTH,
  COURSE_MAX_Z,
  COURSE_MIN_Z,
  CUP_RADIUS,
  HOLE_XZ,
  SurfaceType,
  getSurfaceType,
  getTerrainGradient,
  getTerrainHeight,
} from './terrain';

export const BALL_RADIUS = 0.045;
const GRAVITY = 9.81;

const SURFACE_FRICTION: Record<SurfaceType, number> = {
  green: 0.88,
  fairway: 1.45,
  rough: 2.8,
  bunker: 4.8,
};

const SURFACE_RESTITUTION: Record<SurfaceType, number> = {
  green: 0.42,
  fairway: 0.48,
  rough: 0.25,
  bunker: 0.08,
};

export interface StepBallParams {
  pos: [number, number, number];
  vel: [number, number, number];
  spin: { x: number; y: number };
  wind: { angle: number; speed: number };
  dt: number;
}

export interface StepBallResult {
  pos: [number, number, number];
  vel: [number, number, number];
  settled: boolean;
  holed: boolean;
  outOfBounds: boolean;
  bouncedSurface?: SurfaceType;
}

/**
 * Computes 3D launch velocity [vx, vy, vz] for either a putt (PT) or an airborne shot (1W/5I/PW).
 */
export function computeInitialShotVelocity(
  clubId: ClubId,
  power: number,
  aimAngle: number,
  loftOffsetDeg: number,
  impactAccuracyOffset: number,
  isPangya: boolean,
  skillActive: boolean,
  spin: { x: number; y: number }
): [number, number, number] {
  const club = CLUBS[clubId];
  const errorAngle = isPangya ? 0 : impactAccuracyOffset * 0.24;
  const finalAngle = aimAngle + errorAngle;
  const skillMult = skillActive ? 1.15 : 1.0;

  if (clubId === 'PT') {
    const targetDist = Math.max(0.25, power * club.maxDist);
    const spinFactor = 1 + spin.y * 0.08;
    const speed = Math.sqrt(2 * SURFACE_FRICTION.green * targetDist) * spinFactor * skillMult;
    return [Math.sin(finalAngle) * speed, 0, -Math.cos(finalAngle) * speed];
  }

  // Airborne ballistics: range R ≈ v^2 * sin(2*theta) / g  => calibrated for club.maxDist
  const totalLoftDeg = Math.max(5, Math.min(68, club.baseLoftDeg + loftOffsetDeg));
  const loftRad = (totalLoftDeg * Math.PI) / 180;

  // Calibrate launch speed so at power=1 and baseLoft, carry + roll ≈ club.maxDist
  const carryFraction = 0.84;
  const baseLoftRad = (club.baseLoftDeg * Math.PI) / 180;
  const maxLaunchSpeed = Math.sqrt(
    (club.maxDist * carryFraction * GRAVITY) / Math.max(0.25, Math.sin(2 * baseLoftRad))
  );

  const speed = Math.max(1.5, power * maxLaunchSpeed * skillMult);
  const horizSpeed = speed * Math.cos(loftRad);
  const vy = speed * Math.sin(loftRad);

  return [
    Math.sin(finalAngle) * horizSpeed,
    vy,
    -Math.cos(finalAngle) * horizSpeed,
  ];
}

/**
 * Advances the golf ball by dt seconds (handles both 3D flight and ground bounce/roll).
 */
export function stepBallPhysics({
  pos,
  vel,
  spin,
  wind,
  dt,
}: StepBallParams): StepBallResult {
  let [x, y, z] = pos;
  let [vx, vy, vz] = vel;

  const clampedDt = Math.min(dt, 0.033);
  const groundY = getTerrainHeight(x, z) + BALL_RADIUS;
  const isAirborne = y > groundY + 0.008 || vy > 0.08;
  let bouncedSurface: SurfaceType | undefined;

  if (isAirborne) {
    // 3D Flight Physics
    vy -= GRAVITY * clampedDt;

    // Air drag
    const drag = 0.045 * clampedDt;
    vx *= 1 - drag;
    vz *= 1 - drag;

    // Wind effect in mid-air
    const windAccel = wind.speed * 0.22;
    vx += Math.sin(wind.angle) * windAccel * clampedDt;
    vz -= Math.cos(wind.angle) * windAccel * clampedDt;

    // Curve (Magnus effect) from side spin
    const horizSpeed = Math.hypot(vx, vz);
    if (horizSpeed > 0.2 && Math.abs(spin.x) > 0.02) {
      const nx = -vz / horizSpeed;
      const nz = vx / horizSpeed;
      const curveAccel = spin.x * 1.45;
      vx += nx * curveAccel * clampedDt;
      vz += nz * curveAccel * clampedDt;
    }

    x += vx * clampedDt;
    y += vy * clampedDt;
    z += vz * clampedDt;

    const newGroundY = getTerrainHeight(x, z) + BALL_RADIUS;
    if (y <= newGroundY) {
      y = newGroundY;
      const surface = getSurfaceType(x, z);
      const restitution = SURFACE_RESTITUTION[surface];

      if (vy < -0.75) {
        bouncedSurface = surface;
        vy = -vy * restitution;
        // Backspin (spin.y < 0) checks/slows forward bounce; Topspin (spin.y > 0) kicks forward
        const spinRollFactor = Math.max(0.45, Math.min(1.15, 0.82 + spin.y * 0.25));
        vx *= spinRollFactor;
        vz *= spinRollFactor;
      } else {
        vy = 0;
      }
    }
  } else {
    // Ground Rolling Physics
    y = groundY;
    vy = 0;

    const speed = Math.hypot(vx, vz);
    const distToHole = Math.hypot(x - HOLE_XZ[0], z - HOLE_XZ[1]);
    if (distToHole <= CUP_RADIUS * 0.95 && speed < 2.8) {
      const holeY = getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]);
      return {
        pos: [HOLE_XZ[0], holeY - 0.06, HOLE_XZ[1]],
        vel: [0, 0, 0],
        settled: true,
        holed: true,
        outOfBounds: false,
      };
    }

    if (distToHole <= CUP_RADIUS && speed >= 2.8) {
      vx *= 0.82;
      vz *= 0.82;
    }

    const { gx, gz } = getTerrainGradient(x, z);
    const slopeFactor = GRAVITY * 0.52;
    vx -= gx * slopeFactor * clampedDt;
    vz -= gz * slopeFactor * clampedDt;

    const surface = getSurfaceType(x, z);
    const friction = SURFACE_FRICTION[surface];
    const newSpeed = Math.hypot(vx, vz);

    if (newSpeed > 0.0001) {
      const decel = friction * clampedDt;
      if (newSpeed <= decel && Math.hypot(gx, gz) < 0.04) {
        vx = 0;
        vz = 0;
      } else {
        const scale = Math.max(0, newSpeed - decel) / newSpeed;
        vx *= scale;
        vz *= scale;
      }
    }

    x += vx * clampedDt;
    z += vz * clampedDt;
    y = getTerrainHeight(x, z) + BALL_RADIUS;
  }

  // Check cup capture after movement
  const nextDistToHole = Math.hypot(x - HOLE_XZ[0], z - HOLE_XZ[1]);
  const nextHorizSpeed = Math.hypot(vx, vz);
  if (
    y <= getTerrainHeight(x, z) + BALL_RADIUS + 0.08 &&
    nextDistToHole <= CUP_RADIUS * 0.92 &&
    nextHorizSpeed < 2.8
  ) {
    const holeY = getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]);
    return {
      pos: [HOLE_XZ[0], holeY - 0.06, HOLE_XZ[1]],
      vel: [0, 0, 0],
      settled: true,
      holed: true,
      outOfBounds: false,
    };
  }

  const outOfBounds =
    Math.abs(x) > COURSE_HALF_WIDTH - 0.4 ||
    z < COURSE_MIN_Z + 0.4 ||
    z > COURSE_MAX_Z - 0.4;

  const settled = !isAirborne && Math.abs(vy) < 0.05 && nextHorizSpeed < 0.05;

  return {
    pos: [x, y, z],
    vel: settled ? [0, 0, 0] : [vx, vy, vz],
    settled,
    holed: false,
    outOfBounds,
    bouncedSurface,
  };
}

/**
 * Estimates recommended gauge power (0..1) for the red flag marker on the shot bar.
 */
export function getRecommendedPower(
  x: number,
  z: number,
  clubId: ClubId
): number {
  const club = CLUBS[clubId];
  const dist = Math.hypot(x - HOLE_XZ[0], z - HOLE_XZ[1]);
  const elevDelta =
    getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]) - getTerrainHeight(x, z);
  const effectiveDist = Math.max(0.3, dist + elevDelta * 2.5);
  return Math.min(0.98, effectiveDist / club.maxDist);
}

/**
 * Predicts initial flight arc points for visual aiming preview (non-putter clubs).
 */
export function predictFlightArc(
  startPos: [number, number, number],
  clubId: ClubId,
  aimAngle: number,
  loftOffsetDeg: number,
  recommendedPower: number
): [number, number, number][] {
  if (clubId === 'PT') return [];
  const vel = computeInitialShotVelocity(
    clubId,
    Math.max(0.2, recommendedPower),
    aimAngle,
    loftOffsetDeg,
    0,
    true,
    false,
    { x: 0, y: 0 }
  );

  const pts: [number, number, number][] = [];
  let [x, y, z] = startPos;
  let [vx, vy, vz] = vel;
  const dt = 0.05;

  for (let i = 0; i < 65; i++) {
    pts.push([x, y, z]);
    vy -= GRAVITY * dt;
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    const gy = getTerrainHeight(x, z) + BALL_RADIUS;
    if (y <= gy && i > 2) {
      pts.push([x, gy, z]);
      break;
    }
  }
  return pts;
}
