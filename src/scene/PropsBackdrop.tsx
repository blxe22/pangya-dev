import { getTerrainHeight } from '../engine/terrain';

function WoodenFence({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[-0.7, 0.35, 0]} castShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#d6b48c" roughness={0.85} />
      </mesh>
      <mesh position={[0.7, 0.35, 0]} castShadow>
        <boxGeometry args={[0.12, 0.7, 0.12]} />
        <meshStandardMaterial color="#d6b48c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[1.65, 0.1, 0.07]} />
        <meshStandardMaterial color="#e5c7a3" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[1.65, 0.1, 0.07]} />
        <meshStandardMaterial color="#e5c7a3" roughness={0.85} />
      </mesh>
    </group>
  );
}

function WoodenCart({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -0.35, 0]}>
      {/* Cart Bed */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.1, 0.34, 0.72]} />
        <meshStandardMaterial color="#b47b48" roughness={0.8} />
      </mesh>
      {/* Wheels */}
      <mesh position={[-0.35, 0.22, 0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 16]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0.35, 0.22, 0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 16]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Handles */}
      <mesh position={[-0.78, 0.36, -0.22]} rotation={[0, 0, -0.15]} castShadow>
        <boxGeometry args={[0.65, 0.06, 0.06]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh position={[-0.78, 0.36, 0.22]} rotation={[0, 0, -0.15]} castShadow>
        <boxGeometry args={[0.65, 0.06, 0.06]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
    </group>
  );
}

function SakuraBush({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <sphereGeometry args={[0.55, 14, 14]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.75} />
      </mesh>
      <mesh position={[0.42, 0.3, 0.18]} castShadow>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshStandardMaterial color="#fbcfe8" roughness={0.75} />
      </mesh>
      <mesh position={[-0.38, 0.28, 0.2]} castShadow>
        <sphereGeometry args={[0.38, 12, 12]} />
        <meshStandardMaterial color="#f472b6" roughness={0.75} />
      </mesh>
    </group>
  );
}

function FantasyTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.8, 10]} />
        <meshStandardMaterial color="#7c4a2d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <sphereGeometry args={[1.05, 16, 16]} />
        <meshStandardMaterial color="#22c55e" roughness={0.8} />
      </mesh>
      <mesh position={[0.55, 1.85, 0.3]} castShadow>
        <sphereGeometry args={[0.68, 14, 14]} />
        <meshStandardMaterial color="#4ade80" roughness={0.8} />
      </mesh>
    </group>
  );
}

function FantasyCottage({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0.18, 0]}>
      {/* Walls */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[3.2, 2.2, 2.4]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      {/* Timber framing */}
      <mesh position={[0, 1.1, 1.22]}>
        <boxGeometry args={[3.25, 0.14, 0.05]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0.6, 1.22]}>
        <boxGeometry args={[0.65, 1.2, 0.06]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.55, 1.4, 4]} />
        <meshStandardMaterial color="#b45309" roughness={0.75} />
      </mesh>
    </group>
  );
}

function WoodenBillboard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -0.35, 0]}>
      <mesh position={[-0.55, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 1.4, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0.55, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.08, 1.4, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[1.6, 1.0, 0.12]} />
        <meshStandardMaterial color="#b47b48" />
      </mesh>
      <mesh position={[0, 1.25, 0.07]}>
        <planeGeometry args={[1.38, 0.8]} />
        <meshStandardMaterial color="#fef3c7" />
      </mesh>
    </group>
  );
}

export function PropsBackdrop() {
  const yBack = getTerrainHeight(0, -6.2);

  return (
    <group>
      {/* Wooden Fences along back-left */}
      <WoodenFence position={[-3.2, yBack, -5.8]} rotationY={0.12} />
      <WoodenFence position={[-1.4, yBack, -6.1]} rotationY={-0.06} />

      {/* Wooden Cart behind the hole (matches reference) */}
      <WoodenCart position={[0.9, yBack, -5.6]} />

      {/* Pink Sakura Bushes */}
      <SakuraBush position={[-5.2, yBack, -6.4]} scale={1.1} />
      <SakuraBush position={[-2.2, yBack, -6.8]} scale={0.9} />
      <SakuraBush position={[2.8, yBack, -6.5]} scale={1.0} />
      <SakuraBush position={[5.6, yBack, -6.0]} scale={1.15} />

      {/* Fantasy Trees */}
      <FantasyTree position={[-6.8, yBack, -8.5]} scale={1.3} />
      <FantasyTree position={[-3.6, yBack, -9.8]} scale={1.45} />
      <FantasyTree position={[4.2, yBack, -9.2]} scale={1.35} />
      <FantasyTree position={[7.4, yBack, -7.8]} scale={1.25} />

      {/* Cozy Cottage in Background */}
      <FantasyCottage position={[1.2, yBack - 0.1, -11.5]} />

      {/* Wooden Billboard on Top-Right */}
      <WoodenBillboard position={[5.2, yBack, -5.8]} />
    </group>
  );
}
