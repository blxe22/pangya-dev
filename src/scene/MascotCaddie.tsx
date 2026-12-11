import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getTerrainHeight } from '../engine/terrain';
import { useGameStore } from '../store/gameStore';

/**
 * Floating Paper-Bag Mascot Caddie (inspired by Bongdari / Papel in the reference)
 */
export function MascotCaddie() {
  const stancePos = useGameStore((s) => s.stancePos);
  const groupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const baseX = stancePos[0] + 1.35;
  const baseZ = stancePos[2] - 0.35;
  const groundY = getTerrainHeight(baseX, baseZ);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = groundY + 0.72 + Math.sin(t * 2.4) * 0.09;
      groupRef.current.rotation.z = Math.sin(t * 1.6) * 0.07 - 0.08;
      groupRef.current.rotation.y = -0.35 + Math.sin(t * 1.1) * 0.1;
    }
    if (shadowRef.current) {
      const s = 1 - Math.sin(t * 2.4) * 0.08;
      shadowRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* Floating Paper Bag Body */}
      <group ref={groupRef} position={[baseX, groundY + 0.72, baseZ]}>
        {/* Main Bag */}
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.44, 0.26]} />
          <meshStandardMaterial color="#f5d5c6" roughness={0.75} />
        </mesh>

        {/* Folded Top Flap */}
        <mesh position={[0, 0.23, 0]} castShadow>
          <boxGeometry args={[0.36, 0.06, 0.24]} />
          <meshStandardMaterial color="#eab8a2" roughness={0.8} />
        </mesh>

        {/* Little Handle Tab */}
        <mesh position={[0, 0.27, 0.04]}>
          <boxGeometry args={[0.08, 0.04, 0.04]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>

        {/* Cute Face (^ w ^) */}
        <mesh position={[-0.08, 0.05, 0.132]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#3f2e26" />
        </mesh>
        <mesh position={[0.08, 0.05, 0.132]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#3f2e26" />
        </mesh>
        <mesh position={[0, 0.02, 0.132]}>
          <boxGeometry args={[0.05, 0.016, 0.01]} />
          <meshBasicMaterial color="#3f2e26" />
        </mesh>
      </group>

      {/* Ground Shadow */}
      <mesh
        ref={shadowRef}
        position={[baseX, groundY + 0.015, baseZ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.24, 20]} />
        <meshBasicMaterial color="#14532d" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}
