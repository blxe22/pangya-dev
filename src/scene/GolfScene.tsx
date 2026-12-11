import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { useGameStore } from '../store/gameStore';
import { GreenTerrain } from './GreenTerrain';
import { PinHole } from './PinHole';
import { Golfer } from './Golfer';
import { MascotCaddie } from './MascotCaddie';
import { PropsBackdrop } from './PropsBackdrop';
import { BallVFX } from './BallVFX';

function SceneController() {
  const { camera } = useThree();
  const targetLookAt = useRef(new THREE.Vector3(0, 0.3, -2));

  useFrame((_, dt) => {
    const state = useGameStore.getState();
    state.tick(dt);

    const [bx, by, bz] = state.ballPos;
    const [hx, hy, hz] = state.holePos;
    const aim = state.aimAngle;

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();

    if (state.cameraMode === 'top') {
      const dist = Math.hypot(bx - hx, bz - hz);
      const height = Math.max(7.5, dist * 0.65);
      desiredPos.set((bx + hx) / 2, height, (bz + hz) / 2 + 2.5);
      desiredLook.set((bx + hx) / 2, 0, (bz + hz) / 2);
    } else if (state.cameraMode === 'pin') {
      desiredPos.set(hx + 1.4, hy + 1.6, hz + 3.0);
      desiredLook.set(hx, hy + 0.15, hz);
    } else {
      // 'follow' camera: behind golfer/ball looking toward hole
      const camDist = state.phase === 'rolling' ? 3.8 : 3.2;
      const camHeight = state.phase === 'rolling' ? 1.85 : 1.4;
      desiredPos.set(
        bx - Math.sin(aim) * camDist,
        by + camHeight,
        bz + Math.cos(aim) * camDist
      );
      desiredLook.set(
        bx + Math.sin(aim) * 2.8,
        Math.max(0.2, by * 0.6 + 0.4),
        bz - Math.cos(aim) * 2.8
      );
    }

    camera.position.lerp(desiredPos, 1 - Math.exp(-5.5 * dt));
    targetLookAt.current.lerp(desiredLook, 1 - Math.exp(-6.5 * dt));
    camera.lookAt(targetLookAt.current);
  });

  return null;
}

export function GolfScene() {
  const adjustAim = useGameStore((s) => s.adjustAim);
  const adjustLoft = useGameStore((s) => s.adjustLoft);
  const cycleClub = useGameStore((s) => s.cycleClub);
  const handleGaugeAction = useGameStore((s) => s.handleGaugeAction);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        adjustAim(0.035);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        adjustAim(-0.035);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        adjustLoft(2.5);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        adjustLoft(-2.5);
      } else if (e.code === 'KeyQ' || e.code === 'KeyE') {
        cycleClub();
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleGaugeAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adjustAim, adjustLoft, cycleClub, handleGaugeAction]);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 1.4, 5.1], fov: 46, near: 0.1, far: 120 }}
      className="w-full h-full"
    >
      <color attach="background" args={['#7dd3fc']} />
      <fog attach="fog" args={['#bae6fd', 18, 45]} />

      <Sky sunPosition={[12, 18, 10]} turbidity={4} rayleigh={1.2} />

      <ambientLight intensity={0.7} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />

      <SceneController />
      <GreenTerrain />
      <PinHole />
      <Golfer />
      <BallVFX />
      <MascotCaddie />
      <PropsBackdrop />
    </Canvas>
  );
}
