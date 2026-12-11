import { GolfScene } from './scene/GolfScene';
import { TopLeftPanel } from './components/hud/TopLeftPanel';
import { TopRightPanel } from './components/hud/TopRightPanel';
import { SkillButton } from './components/hud/SkillButton';
import { ShotGauge } from './components/hud/ShotGauge';
import { BallControl } from './components/hud/BallControl';
import { GameOverlays } from './components/hud/GameOverlays';

export function App() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-sky-300">
      {/* 3D Canvas */}
      <GolfScene />

      {/* Pangya-style HUD Overlay */}
      <div className="pointer-events-none absolute inset-0">
        <TopLeftPanel />
        <TopRightPanel />
        <SkillButton />
        <ShotGauge />
        <BallControl />
        <GameOverlays />
      </div>
    </div>
  );
}

export default App;
