import * as THREE from 'three';

export const COURSE_HALF_WIDTH = 16.0;
export const COURSE_MIN_Z = -12.0;
export const COURSE_MAX_Z = 82.0;

// Default 40m approach hole: start at z=38, pin at z=-2
export const INITIAL_BALL_XZ: [number, number] = [0, 38.0];
export const HOLE_XZ: [number, number] = [0.0, -2.0];
export const CUP_RADIUS = 0.125;

export function getRandomTeeXZ(): [number, number] {
  const dist = 25 + Math.random() * 50; // 25m to 75m
  const x = Number(((Math.random() - 0.5) * 4.4).toFixed(2));
  const z = Number((HOLE_XZ[1] + dist).toFixed(2));
  return [x, z];
}

export type SurfaceType = 'green' | 'fairway' | 'bunker' | 'rough';

export function getSurfaceType(x: number, z: number): SurfaceType {
  // Green is an ellipse centered around the hole
  const gx = (x - HOLE_XZ[0]) / 7.2;
  const gz = (z - HOLE_XZ[1]) / 6.8;
  if (gx * gx + gz * gz <= 1.0) {
    return 'green';
  }

  // Two stylized sand bunkers flanking the green
  const b1 = ((x + 6.8) / 2.6) ** 2 + ((z - 2.0) / 3.2) ** 2;
  const b2 = ((x - 6.8) / 2.6) ** 2 + ((z + 0.5) / 3.0) ** 2;
  if (b1 <= 1.0 || b2 <= 1.0) {
    return 'bunker';
  }

  // Fairway corridor from tee to green (supports up to 75m tee)
  if (Math.abs(x) <= 5.2 && z >= 2.0 && z <= 77.0) {
    return 'fairway';
  }

  return 'rough';
}

/**
 * Computes terrain height h(x, z) for the 40m approach + putting green course.
 */
export function getTerrainHeight(x: number, z: number): number {
  // Gentle downhill slope toward the green
  const baseSlope = (z - HOLE_XZ[1]) * 0.015;
  // Subtle lateral undulation
  const lateralBreak =
    Math.sin(x * 0.42 + 0.4) * 0.035 + Math.cos(z * 0.25) * 0.025;

  // Slight dip for bunkers
  const b1 = Math.max(0, 1 - (((x + 6.8) / 2.6) ** 2 + ((z - 2.0) / 3.2) ** 2));
  const b2 = Math.max(0, 1 - (((x - 6.8) / 2.6) ** 2 + ((z + 0.5) / 3.0) ** 2));
  const bunkerDip = (b1 + b2) * -0.22;

  // Outer hills
  const edgeRise = Math.max(0, (x * x) / 140 - 0.55) * 0.35;

  return baseSlope + lateralBreak + bunkerDip + edgeRise - 0.02;
}

export function getTerrainNormal(x: number, z: number): THREE.Vector3 {
  const eps = 0.06;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);

  const dx = (hR - hL) / (2 * eps);
  const dz = (hU - hD) / (2 * eps);

  return new THREE.Vector3(-dx, 1, -dz).normalize();
}

export function getTerrainGradient(x: number, z: number): { gx: number; gz: number } {
  const eps = 0.06;
  const gx = (getTerrainHeight(x + eps, z) - getTerrainHeight(x - eps, z)) / (2 * eps);
  const gz = (getTerrainHeight(x, z + eps) - getTerrainHeight(x, z - eps)) / (2 * eps);
  return { gx, gz };
}

export function getDistanceToHole(x: number, z: number): number {
  return Math.hypot(x - HOLE_XZ[0], z - HOLE_XZ[1]);
}

export function getElevationDeltaToHole(x: number, z: number): number {
  return getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]) - getTerrainHeight(x, z);
}
