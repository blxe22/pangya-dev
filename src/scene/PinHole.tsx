import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  CUP_RADIUS,
  HOLE_XZ,
  getDistanceToHole,
  getElevationDeltaToHole,
  getTerrainHeight,
} from '../engine/terrain';
import { useGameStore } from '../store/gameStore';

export function PinHole() {
  const beamRef = useRef<THREE.Mesh>(null);
  const ballPos = useGameStore((s) => s.ballPos);
  const holeY = getTerrainHeight(HOLE_XZ[0], HOLE_XZ[1]);

  const dist = getDistanceToHole(ballPos[0], ballPos[2]);
  const elev = getElevationDeltaToHole(ballPos[0], ballPos[2]);

  useFrame(({ clock }) => {
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.28 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08;
    }
  });

  return (
    <group position={[HOLE_XZ[0], holeY, HOLE_XZ[1]]}>
      {/* Dark Cup Interior */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[CUP_RADIUS, 32]} />
        <meshBasicMaterial color="#111827" />
      </mesh>

      {/* White Cup Rim */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[CUP_RADIUS * 0.88, CUP_RADIUS * 1.06, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>

      {/* Vertical Glowing Green Light Beam (matches reference) */}
      <mesh ref={beamRef} position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.045, 0.085, 4.4, 16, 1, true]} />
        <meshBasicMaterial
          color="#4ade80"
          transparent
          opacity={0.32}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Floating Pin Distance & Elevation Badge */}
      <Html position={[0, 1.35, 0]} center distanceFactor={6}>
        <div className="pointer-events-none flex flex-col items-center select-none">
          <div className="flex items-center gap-1.5">
            {/* Inverted triangle pin marker with red flag */}
            <div className="relative flex flex-col items-center">
              <div className="w-6 h-5 bg-emerald-500/85 border border-white/80 rounded-sm flex items-center justify-center shadow-md">
                <span className="text-[11px]">🚩</span>
              </div>
              <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[7px] border-l-transparent border-r-transparent border-t-emerald-400" />
            </div>
            <span className="text-xs font-semibold text-white text-stroke-dark whitespace-nowrap">
              ◀ {elev >= 0 ? `+${elev.toFixed(2)}` : elev.toFixed(2)}m
            </span>
          </div>
          <div className="mt-0.5 text-sm font-bold text-white text-stroke-dark tracking-tight">
            {dist.toFixed(2)}m
          </div>
        </div>
      </Html>
    </group>
  );
}
