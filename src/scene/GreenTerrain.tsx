import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  COURSE_HALF_WIDTH,
  COURSE_MAX_Z,
  COURSE_MIN_Z,
  getSurfaceType,
  getTerrainGradient,
  getTerrainHeight,
} from '../engine/terrain';
import { useGameStore } from '../store/gameStore';

const GRID_MIN_X = -4.0;
const GRID_MAX_X = 4.0;
const GRID_MIN_Z = -6.0;
const GRID_MAX_Z = 2.0;
const GRID_STEP = 1.0;

export function GreenTerrain() {
  const showGrid = useGameStore((s) => s.showGrid);
  const dotsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const courseLength = COURSE_MAX_Z - COURSE_MIN_Z;
  const centerZ = (COURSE_MIN_Z + COURSE_MAX_Z) / 2;

  // Build striped fairway + green + sand bunkers terrain geometry
  const terrainGeo = useMemo(() => {
    const segX = 90;
    const segZ = 150;
    const geo = new THREE.PlaneGeometry(
      COURSE_HALF_WIDTH * 2,
      courseLength,
      segX,
      segZ
    );
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, centerZ);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cGreenLight = new THREE.Color('#53d62b');
    const cGreenDark = new THREE.Color('#3ab81e');
    const cFairwayLight = new THREE.Color('#47c728');
    const cFairwayDark = new THREE.Color('#35ad1b');
    const cBunker = new THREE.Color('#fde68a');
    const cRough = new THREE.Color('#258519');

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      const surface = getSurfaceType(x, z);
      const stripe = Math.floor((z + 30) * 0.9) % 2 === 0;
      let col = cRough;
      if (surface === 'green') {
        col = stripe ? cGreenLight : cGreenDark;
      } else if (surface === 'fairway') {
        col = stripe ? cFairwayLight : cFairwayDark;
      } else if (surface === 'bunker') {
        col = cBunker;
      }

      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [courseLength, centerZ]);

  // Build glowing neon-green slope grid lines on the putting green
  const gridGeo = useMemo(() => {
    const pts: number[] = [];
    const subSteps = 24;

    for (let x = GRID_MIN_X; x <= GRID_MAX_X + 0.001; x += GRID_STEP) {
      for (let i = 0; i < subSteps; i++) {
        const z0 = GRID_MIN_Z + ((GRID_MAX_Z - GRID_MIN_Z) * i) / subSteps;
        const z1 = GRID_MIN_Z + ((GRID_MAX_Z - GRID_MIN_Z) * (i + 1)) / subSteps;
        pts.push(x, getTerrainHeight(x, z0) + 0.015, z0);
        pts.push(x, getTerrainHeight(x, z1) + 0.015, z1);
      }
    }

    for (let z = GRID_MIN_Z; z <= GRID_MAX_Z + 0.001; z += GRID_STEP) {
      for (let i = 0; i < subSteps; i++) {
        const x0 = GRID_MIN_X + ((GRID_MAX_X - GRID_MIN_X) * i) / subSteps;
        const x1 = GRID_MIN_X + ((GRID_MAX_X - GRID_MIN_X) * (i + 1)) / subSteps;
        pts.push(x0, getTerrainHeight(x0, z) + 0.015, z);
        pts.push(x1, getTerrainHeight(x1, z) + 0.015, z);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, []);

  const dotSeeds = useMemo(() => {
    const seeds: { x: number; z: number; phase: number }[] = [];
    for (let x = GRID_MIN_X + 0.5; x < GRID_MAX_X; x += GRID_STEP) {
      for (let z = GRID_MIN_Z + 0.5; z < GRID_MAX_Z; z += GRID_STEP) {
        seeds.push({
          x,
          z,
          phase: ((x * 3.1 + z * 5.7) % 1 + 1) % 1,
        });
      }
    }
    return seeds;
  }, []);

  useFrame(({ clock }) => {
    if (!dotsRef.current || !showGrid) return;
    const t = clock.getElapsedTime();

    dotSeeds.forEach((seed, idx) => {
      const { gx, gz } = getTerrainGradient(seed.x, seed.z);
      const cycle = (t * 0.55 + seed.phase) % 1;
      const offset = (cycle - 0.5) * 0.65;
      const px = seed.x - gx * offset * 14;
      const pz = seed.z - gz * offset * 14;
      const py = getTerrainHeight(px, pz) + 0.025;

      dummy.position.set(px, py, pz);
      const scale = Math.sin(cycle * Math.PI) * 1.1;
      dummy.scale.setScalar(Math.max(0.25, scale));
      dummy.updateMatrix();
      dotsRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    dotsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Main Course Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>

      {/* Outer Grass Surround */}
      <mesh position={[0, -0.15, centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#1f7515" roughness={0.95} />
      </mesh>

      {/* Slope Grid & Moving White Dots on Green */}
      {showGrid && (
        <>
          <lineSegments geometry={gridGeo}>
            <lineBasicMaterial
              color="#9eff6b"
              transparent
              opacity={0.48}
              depthWrite={false}
            />
          </lineSegments>
          <instancedMesh
            ref={dotsRef}
            args={[undefined, undefined, dotSeeds.length]}
          >
            <sphereGeometry args={[0.024, 8, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
          </instancedMesh>
        </>
      )}
    </group>
  );
}
