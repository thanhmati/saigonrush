import React, { useState } from 'react';
import { useGameStore } from './store/useGameStore';
import MainMenu from './components/MainMenu';
import HUD from './components/HUD';
import GameOverScreen from './components/GameOverScreen';
import LoadingScreen from './components/LoadingScreen';
import GameCanvas from './game/GameCanvas';

function App() {
  const gameState = useGameStore((state) => state.gameState);
  const [loading, setLoading] = useState(true);

  if (loading) {
    return <LoadingScreen onFinished={() => setLoading(false)} />;
  }

  return (
    <div className="game-container">
      {/* 3D Game Canvas Area (Phase 2) */}
      <GameCanvas />

      {/* React UI / HUD Overlay */}
      <div className="ui-overlay">
        {gameState === 'MENU' && <MainMenu />}
        {gameState === 'PLAYING' && <HUD />}
        {gameState === 'GAMEOVER' && <GameOverScreen />}
      </div>
    </div>
  );
}

export default App;
