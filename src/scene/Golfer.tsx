import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import {
  BALL_RADIUS,
  getRecommendedPower,
  predictFlightArc,
} from '../engine/physics';
import { getTerrainHeight } from '../engine/terrain';
import { useGameStore } from '../store/gameStore';

const CHARACTER_PALETTES = [
  // 0: Dark-haired boy (red scarf)
  {
    hair: '#1e293b',
    hairHighlight: '#334155',
    eye: '#dc2626',
    top: '#334155',
    accent: '#ef4444',
    shorts: '#1e293b',
    shoe: '#ef4444',
    skin: '#fde2cf',
  },
  // 1: Lavender-haired girl
  {
    hair: '#a78bfa',
    hairHighlight: '#ddd6fe',
    eye: '#9333ea',
    top: '#a855f7',
    accent: '#f472b6',
    shorts: '#f8fafc',
    shoe: '#ec4899',
    skin: '#fde2cf',
  },
  // 2: Blue-haired girl (matches reference image)
  {
    hair: '#0284c7',
    hairHighlight: '#38bdf8',
    eye: '#0369a1',
    top: '#14b8a6',
    accent: '#f8fafc',
    shorts: '#f8fafc',
    shoe: '#0ea5e9',
    skin: '#fde2cf',
  },
];

export function Golfer() {
  const ballPos = useGameStore((s) => s.ballPos);
  const stancePos = useGameStore((s) => s.stancePos);
  const ballVel = useGameStore((s) => s.ballVel);
  const aimAngle = useGameStore((s) => s.aimAngle);
  const phase = useGameStore((s) => s.phase);
  const power = useGameStore((s) => s.power);
  const activeCharacter = useGameStore((s) => s.activeCharacter);
  const clubId = useGameStore((s) => s.clubId);
  const loftOffsetDeg = useGameStore((s) => s.loftOffsetDeg);

  const ballMeshRef = useRef<THREE.Mesh>(null);
  const clubPivotRef = useRef<THREE.Group>(null);
  const sparklesRef = useRef<THREE.Group>(null);

  const palette = CHARACTER_PALETTES[activeCharacter];

  // Smooth sculpted LatheGeometry for torso/jacket (no blocky edges)
  const torsoGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.115, 0.02),
      new THREE.Vector2(0.092, 0.14), // slim waist
      new THREE.Vector2(0.118, 0.28), // chest/shoulders
      new THREE.Vector2(0.085, 0.36), // collar base
      new THREE.Vector2(0.04, 0.39),  // neck opening
      new THREE.Vector2(0.0, 0.39),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  // Smooth flowing back-hair profile (LatheGeometry)
  const backHairGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.135, 0.03),
      new THREE.Vector2(0.155, 0.14),
      new THREE.Vector2(0.138, 0.28),
      new THREE.Vector2(0.095, 0.42),
      new THREE.Vector2(0.025, 0.50),
      new THREE.Vector2(0.0, 0.52),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  // Sparkle offsets around character
  const sparkleSeeds = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        angle: (i / 14) * Math.PI * 2,
        radius: 0.35 + (i % 3) * 0.14,
        yBase: 0.4 + (i % 5) * 0.25,
        speed: 0.8 + (i % 4) * 0.25,
      })),
    []
  );

  // Aiming line points along terrain
  const aimLinePoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const steps = 24;
    const maxLen = clubId === 'PT' ? 4.2 : 10.0;
    for (let i = 0; i <= steps; i++) {
      const d = (i / steps) * maxLen;
      const wx = ballPos[0] + Math.sin(aimAngle) * d;
      const wz = ballPos[2] - Math.cos(aimAngle) * d;
      const wy = getTerrainHeight(wx, wz) + 0.02;
      pts.push([wx, wy, wz]);
    }
    return pts;
  }, [ballPos, aimAngle, clubId]);

  // 3D Flight Arc preview when using Driver / Iron / Wedge
  const flightArcPoints = useMemo(() => {
    if (clubId === 'PT') return [];
    const rec = getRecommendedPower(ballPos[0], ballPos[2], clubId);
    return predictFlightArc(ballPos, clubId, aimAngle, loftOffsetDeg, rec);
  }, [ballPos, clubId, aimAngle, loftOffsetDeg]);

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime();

    // Rotate ball as it rolls
    if (ballMeshRef.current && phase === 'rolling') {
      const speed = Math.hypot(ballVel[0], ballVel[2]);
      if (speed > 0.01) {
        ballMeshRef.current.rotation.x -= (ballVel[2] * dt) / BALL_RADIUS;
        ballMeshRef.current.rotation.z -= (ballVel[0] * dt) / BALL_RADIUS;
      }
    }

    // Animate club swing: full golf swing for 1W/5I/PW, pendulum for Putter
    if (clubPivotRef.current) {
      const isFullSwing = clubId !== 'PT';
      const backScale = isFullSwing ? 1.55 : 0.65;
      const fwdScale = isFullSwing ? 1.45 : 0.55;
      let targetRotZ = 0;
      if (phase === 'charging') {
        targetRotZ = -0.25 - power * backScale;
      } else if (phase === 'impact') {
        targetRotZ = -0.32 - power * backScale;
      } else if (phase === 'swinging') {
        targetRotZ = 0.35 + power * fwdScale;
      } else if (phase === 'rolling') {
        targetRotZ = 0.25 + power * (isFullSwing ? 0.9 : 0.28);
      } else {
        targetRotZ = Math.sin(t * 2.2) * 0.02;
      }
      clubPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        clubPivotRef.current.rotation.z,
        targetRotZ,
        phase === 'swinging' ? 0.42 : 0.2
      );
      clubPivotRef.current.rotation.x = 0;
    }

    // Animate sparkles around golfer
    if (sparklesRef.current) {
      sparklesRef.current.children.forEach((child, idx) => {
        const s = sparkleSeeds[idx];
        const a = s.angle + t * s.speed;
        child.position.set(
          Math.cos(a) * s.radius,
          s.yBase + Math.sin(t * 2 + idx) * 0.12,
          Math.sin(a) * s.radius
        );
        const pulse = 0.65 + Math.sin(t * 5 + idx) * 0.35;
        child.scale.setScalar(pulse);
      });
    }
  });

  // Golfer stands to the left of the stancePos (stays planted while ball rolls)
  const golferOffsetX = -Math.cos(aimAngle) * 0.36;
  const golferOffsetZ = -Math.sin(aimAngle) * 0.36;
  const golferX = stancePos[0] + golferOffsetX;
  const golferZ = stancePos[2] + golferOffsetZ;
  const golferY = getTerrainHeight(golferX, golferZ);

  return (
    <group>
      {/* Golf Ball */}
      <mesh
        ref={ballMeshRef}
        position={ballPos}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[BALL_RADIUS, 24, 24]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.05} />
      </mesh>

      {/* Aiming Line, Trajectory Arc & Flame Indicator */}
      {phase === 'aiming' && (
        <>
          <Line
            points={aimLinePoints}
            color="#ffffff"
            lineWidth={2}
            transparent
            opacity={0.85}
          />
          {flightArcPoints.length > 1 && (
            <Line
              points={flightArcPoints}
              color="#38bdf8"
              lineWidth={2.5}
              dashed
              dashSize={0.45}
              gapSize={0.28}
              transparent
              opacity={0.9}
            />
          )}
          {/* Small glowing tee/flame indicator behind ball */}
          <mesh
            position={[
              ballPos[0],
              ballPos[1] + 0.08,
              ballPos[2],
            ]}
          >
            <coneGeometry args={[0.032, 0.16, 12]} />
            <meshBasicMaterial color="#bef264" transparent opacity={0.8} />
          </mesh>
        </>
      )}

      {/* Stylized Smooth Anime Golfer (stands to the left of the ball, facing the ball) */}
      <group
        position={[golferX, golferY, golferZ]}
        rotation={[0, Math.PI / 2 - aimAngle, 0]}
      >
        {/* Smooth Tapered Legs */}
        <group position={[-0.082, 0, 0]} rotation={[0.04, 0, -0.02]}>
          {/* Thigh */}
          <mesh position={[0, 0.49, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.2, 12, 24]} />
            <meshStandardMaterial color={palette.skin} roughness={0.55} />
          </mesh>
          {/* Calf */}
          <mesh position={[0, 0.25, -0.01]} castShadow>
            <capsuleGeometry args={[0.043, 0.22, 12, 24]} />
            <meshStandardMaterial color={palette.skin} roughness={0.55} />
          </mesh>
          {/* Ankle Sock */}
          <mesh position={[0, 0.11, -0.01]} castShadow>
            <cylinderGeometry args={[0.045, 0.047, 0.075, 24]} />
            <meshStandardMaterial color="#ffffff" roughness={0.6} />
          </mesh>
          {/* Rounded Sneaker */}
          <group position={[0, 0.045, 0.03]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.085, 12, 24]} />
              <meshStandardMaterial color={palette.shoe} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.049, 0.088, 10, 20]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          </group>
        </group>

        <group position={[0.082, 0, 0]} rotation={[-0.04, 0, 0.02]}>
          {/* Thigh */}
          <mesh position={[0, 0.49, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.2, 12, 24]} />
            <meshStandardMaterial color={palette.skin} roughness={0.55} />
          </mesh>
          {/* Cute Thigh Ribbon (like reference image) */}
          <mesh position={[0, 0.47, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.053, 0.01, 12, 28]} />
            <meshStandardMaterial color={palette.top} roughness={0.45} />
          </mesh>
          {/* Calf */}
          <mesh position={[0, 0.25, -0.01]} castShadow>
            <capsuleGeometry args={[0.043, 0.22, 12, 24]} />
            <meshStandardMaterial color={palette.skin} roughness={0.55} />
          </mesh>
          {/* Ankle Sock */}
          <mesh position={[0, 0.11, -0.01]} castShadow>
            <cylinderGeometry args={[0.045, 0.047, 0.075, 24]} />
            <meshStandardMaterial color="#ffffff" roughness={0.6} />
          </mesh>
          {/* Rounded Sneaker */}
          <group position={[0, 0.045, 0.03]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.085, 12, 24]} />
              <meshStandardMaterial color={palette.shoe} roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.049, 0.088, 10, 20]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Smooth Shorts / Skirt */}
        <mesh position={[0, 0.63, 0]} castShadow>
          <cylinderGeometry args={[0.118, 0.148, 0.19, 32]} />
          <meshStandardMaterial color={palette.shorts} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.145, 0.012, 12, 32]} />
          <meshStandardMaterial color={palette.accent} roughness={0.5} />
        </mesh>

        {/* Torso / Sporty Jacket (leaning gently forward in putting stance) */}
        <group position={[0, 0.68, 0]} rotation={[0.26, 0, 0]}>
          <mesh geometry={torsoGeo} scale={[1.04, 1, 0.85]} castShadow>
            <meshStandardMaterial color={palette.top} roughness={0.48} />
          </mesh>

          {/* Rounded Jacket Collar */}
          <mesh position={[0, 0.36, 0.01]} rotation={[Math.PI / 2 + 0.15, 0, 0]}>
            <torusGeometry args={[0.068, 0.022, 14, 28]} />
            <meshStandardMaterial color={palette.accent} roughness={0.45} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.41, 0.01]} castShadow>
            <cylinderGeometry args={[0.036, 0.042, 0.08, 20]} />
            <meshStandardMaterial color={palette.skin} roughness={0.55} />
          </mesh>

          {/* Anime Head & Detailed Face */}
          <group position={[0, 0.54, 0.025]} rotation={[0.16, 0, 0]}>
            {/* Smooth Head Sphere (slightly oval) */}
            <mesh scale={[0.96, 1.03, 0.96]} castShadow>
              <sphereGeometry args={[0.132, 32, 32]} />
              <meshStandardMaterial color={palette.skin} roughness={0.48} />
            </mesh>

            {/* Anime Eyes (Left & Right) */}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.046, -0.008, 0.115]} rotation={[0, side * 0.22, 0]}>
                {/* Sclera */}
                <mesh scale={[1, 1.25, 0.45]}>
                  <sphereGeometry args={[0.022, 16, 16]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* Colored Iris */}
                <mesh position={[0, -0.002, 0.006]} scale={[0.85, 1.15, 0.4]}>
                  <sphereGeometry args={[0.017, 16, 16]} />
                  <meshBasicMaterial color={palette.eye} />
                </mesh>
                {/* Pupil */}
                <mesh position={[0, -0.002, 0.01]} scale={[0.55, 0.75, 0.35]}>
                  <sphereGeometry args={[0.012, 12, 12]} />
                  <meshBasicMaterial color="#0f172a" />
                </mesh>
                {/* Eye Catchlight */}
                <mesh position={[side * 0.005, 0.007, 0.013]}>
                  <sphereGeometry args={[0.0045, 10, 10]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* Soft Blush */}
                <mesh position={[side * 0.015, -0.026, -0.002]} scale={[1.3, 0.65, 0.3]}>
                  <sphereGeometry args={[0.014, 12, 12]} />
                  <meshBasicMaterial color="#fda4af" transparent opacity={0.65} />
                </mesh>
              </group>
            ))}

            {/* Hair Crown */}
            <mesh position={[0, 0.028, -0.015]} scale={[1.05, 1.04, 1.06]} castShadow>
              <sphereGeometry args={[0.138, 32, 32]} />
              <meshStandardMaterial color={palette.hair} roughness={0.38} metalness={0.05} />
            </mesh>

            {/* Front Bangs (curved smooth locks) */}
            {[-0.065, -0.022, 0.022, 0.065].map((bx, i) => (
              <mesh
                key={i}
                position={[bx, 0.055, 0.105]}
                rotation={[0.35, bx * 1.4, -bx * 0.8]}
                castShadow
              >
                <capsuleGeometry args={[0.028, 0.075, 10, 16]} />
                <meshStandardMaterial color={palette.hair} roughness={0.38} />
              </mesh>
            ))}

            {/* Side Hair Locks framing the face */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.112, -0.07, 0.04]}
                rotation={[0.15, 0, side * 0.14]}
                castShadow
              >
                <capsuleGeometry args={[0.028, 0.17, 10, 18]} />
                <meshStandardMaterial color={palette.hair} roughness={0.38} />
              </mesh>
            ))}

            {/* Flowing Layered Back Hair (smooth LatheGeometry, no sharp cone) */}
            <mesh
              geometry={backHairGeo}
              position={[0, 0.06, -0.085]}
              rotation={[Math.PI + 0.24, 0, 0]}
              scale={[1.05, 1, 0.65]}
              castShadow
            >
              <meshStandardMaterial color={palette.hair} roughness={0.38} metalness={0.06} />
            </mesh>
            <mesh
              geometry={backHairGeo}
              position={[0, 0.02, -0.105]}
              rotation={[Math.PI + 0.32, 0, 0]}
              scale={[0.85, 0.85, 0.5]}
            >
              <meshStandardMaterial color={palette.hairHighlight} roughness={0.35} />
            </mesh>
          </group>

          {/* Arms + Hands + Putter Pivot */}
          <group ref={clubPivotRef} position={[0, 0.3, 0.07]}>
            {/* Left & Right Smooth Arms + White Stripes + Hands */}
            {[-1, 1].map((side) => (
              <group key={side}>
                <mesh
                  position={[side * 0.105, -0.17, 0.105]}
                  rotation={[-0.48, 0, side * 0.24]}
                  castShadow
                >
                  <capsuleGeometry args={[0.033, 0.26, 10, 18]} />
                  <meshStandardMaterial color={palette.top} roughness={0.48} />
                </mesh>
                {/* Hand gripping putter */}
                <mesh position={[side * 0.022, -0.31, 0.2]} castShadow>
                  <sphereGeometry args={[0.032, 16, 16]} />
                  <meshStandardMaterial color={palette.skin} roughness={0.5} />
                </mesh>
              </group>
            ))}

            {/* Putter Grip */}
            <mesh position={[0, -0.28, 0.195]} rotation={[-0.18, 0, 0]} castShadow>
              <cylinderGeometry args={[0.016, 0.015, 0.22, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.7} />
            </mesh>
            {/* Putter Shaft */}
            <mesh position={[0, -0.52, 0.23]} rotation={[-0.18, 0, 0]} castShadow>
              <cylinderGeometry args={[0.009, 0.011, 0.7, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
            </mesh>
            {/* Putter Head (rounded capsule/blade perpendicular to +X putting direction) */}
            <mesh
              position={[0, -0.86, 0.3]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <capsuleGeometry args={[0.022, 0.085, 10, 18]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* Green/Gold Sparkle Aura around Golfer */}
        <group ref={sparklesRef}>
          {sparkleSeeds.map((_, idx) => (
            <mesh key={idx}>
              <octahedronGeometry args={[0.022, 0]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#a3e635' : '#fde047'} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
