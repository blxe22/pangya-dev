import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SurfaceType } from '../engine/terrain';
import { useGameStore } from '../store/gameStore';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: THREE.Color;
  size: number;
}

const MAX_TRAIL_PTS = 28;
const MAX_PARTICLES = 64;

const SURFACE_COLORS: Record<SurfaceType, string> = {
  bunker: '#fde047',
  fairway: '#86efac',
  green: '#bef264',
  rough: '#4ade80',
};

export function BallVFX() {
  const phase = useGameStore((s) => s.phase);
  const isPangya = useGameStore((s) => s.isPangya);
  const skillActive = useGameStore((s) => s.skillActive);
  const hitEvent = useGameStore((s) => s.hitEvent);
  const bounceEvent = useGameStore((s) => s.bounceEvent);

  // Trail buffer
  const trailPtsRef = useRef<THREE.Vector3[]>([]);
  const trailLineRef = useRef<THREE.Line>(null);
  const trailGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(MAX_TRAIL_PTS * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setDrawRange(0, 0);
    return geo;
  }, []);

  // Particle pool
  const particlesRef = useRef<Particle[]>([]);
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Expanding shockwave ring on Pangya hit
  const ringRef = useRef<THREE.Mesh>(null);
  const ringAgeRef = useRef<number>(99);

  // Clear trail when aiming or resetting
  useEffect(() => {
    if (phase === 'aiming') {
      trailPtsRef.current = [];
      trailGeo.setDrawRange(0, 0);
    }
  }, [phase, trailGeo]);

  // Spawn Impact Burst
  useEffect(() => {
    if (!hitEvent) return;
    const [x, y, z] = hitEvent.pos;
    const count = hitEvent.isPangya ? 22 : 10;
    const baseColor = hitEvent.isPangya ? '#fde047' : '#7dd3fc';

    if (hitEvent.isPangya && ringRef.current) {
      ringRef.current.position.set(x, y + 0.04, z);
      ringAgeRef.current = 0;
    }

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const spd = (hitEvent.isPangya ? 2.8 : 1.4) + Math.random() * 1.4;
      particlesRef.current.push({
        x,
        y: y + 0.02,
        z,
        vx: Math.cos(a) * spd,
        vy: 1.0 + Math.random() * 2.2,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: hitEvent.isPangya ? 0.65 : 0.4,
        color: new THREE.Color(i % 2 === 0 ? baseColor : '#ffffff'),
        size: hitEvent.isPangya ? 0.055 : 0.032,
      });
    }
    if (particlesRef.current.length > MAX_PARTICLES) {
      particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
    }
  }, [hitEvent]);

  // Spawn Surface Bounce Particles (sand / grass)
  useEffect(() => {
    if (!bounceEvent) return;
    const [x, y, z] = bounceEvent.pos;
    const col = SURFACE_COLORS[bounceEvent.surface];
    const count = bounceEvent.surface === 'bunker' ? 16 : 8;

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 1.5;
      particlesRef.current.push({
        x,
        y: y + 0.02,
        z,
        vx: Math.cos(a) * spd,
        vy: 1.2 + Math.random() * 1.8,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.48,
        color: new THREE.Color(col),
        size: bounceEvent.surface === 'bunker' ? 0.045 : 0.03,
      });
    }
    if (particlesRef.current.length > MAX_PARTICLES) {
      particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
    }
  }, [bounceEvent]);

  useFrame((_, dt) => {
    const state = useGameStore.getState();

    // Update Ball Trail
    if (state.phase === 'rolling') {
      const [bx, by, bz] = state.ballPos;
      const pts = trailPtsRef.current;
      const last = pts[pts.length - 1];
      if (!last || last.distanceToSquared(new THREE.Vector3(bx, by, bz)) > 0.025) {
        pts.push(new THREE.Vector3(bx, by, bz));
        if (pts.length > MAX_TRAIL_PTS) pts.shift();

        const attr = trailGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pts.length; i++) {
          attr.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
        }
        attr.needsUpdate = true;
        trailGeo.setDrawRange(0, pts.length);
      }
    }

    // Update Pangya Shockwave Ring
    if (ringRef.current && ringAgeRef.current < 0.55) {
      ringAgeRef.current += dt;
      const p = ringAgeRef.current / 0.55;
      ringRef.current.visible = true;
      ringRef.current.scale.setScalar(1 + p * 8.5);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.85 * (1 - p));
    } else if (ringRef.current) {
      ringRef.current.visible = false;
    }

    // Update Particles
    if (instancedRef.current) {
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const pt = list[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          list.splice(i, 1);
          continue;
        }
        pt.vy -= 6.5 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.z += pt.vz * dt;
      }

      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (i < list.length) {
          const pt = list[i];
          const fade = 1 - pt.life / pt.maxLife;
          dummy.position.set(pt.x, pt.y, pt.z);
          dummy.scale.setScalar(pt.size * fade);
          dummy.rotation.set(pt.life * 6, pt.life * 4, 0);
          dummy.updateMatrix();
          instancedRef.current.setMatrixAt(i, dummy.matrix);
          instancedRef.current.setColorAt(i, pt.color);
        } else {
          dummy.position.set(0, -50, 0);
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          instancedRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
      if (instancedRef.current.instanceColor) {
        instancedRef.current.instanceColor.needsUpdate = true;
      }
    }
  });

  const trailColor = isPangya || skillActive ? '#fde047' : '#38bdf8';

  useEffect(() => {
    if (trailLineRef.current) {
      const mat = trailLineRef.current.material as THREE.LineBasicMaterial;
      mat.color.set(trailColor);
    }
  }, [trailColor]);

  return (
    <group>
      {/* Ball Flight Trail */}
      <primitive
        object={useMemo(
          () =>
            new THREE.Line(
              trailGeo,
              new THREE.LineBasicMaterial({
                color: trailColor,
                transparent: true,
                opacity: 0.85,
              })
            ),
          [trailGeo]
        )}
        ref={trailLineRef}
      />

      {/* Pangya Shockwave Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.08, 0.14, 32]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Instanced Sparkle / Sand / Grass Particles */}
      <instancedMesh
        ref={instancedRef}
        args={[undefined, undefined, MAX_PARTICLES]}
        frustumCulled={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial />
      </instancedMesh>
    </group>
  );
}
