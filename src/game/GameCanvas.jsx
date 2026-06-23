import React, { Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import Lights from './Lights';
import Player from './Player';
import RoadManager from './RoadManager';
import ObstacleManager from './Obstacles';
import CollectibleManager from './Collectibles';
import Effects from './Effects';

  
  // Custom camera controller to lerp camera position and look target dynamically
  function CameraController() {
    const currentLane = useGameStore((state) => state.currentLane);
    const gameState = useGameStore((state) => state.gameState);
    
    useFrame((state, delta) => {
      const camera = state.camera;
      
      // target camera positioning for a 3rd person chase camera slightly above
      let targetX = currentLane * 2.5 * 0.45; // follow player lane switch partially
      let targetY = 3.6;
      let targetZ = 6.2;
      
      if (gameState === 'GAMEOVER') {
        // Slide back and tilt down for a dramatic crash shot
        targetX = currentLane * 2.5 * 0.6;
        targetY = 4.8;
        targetZ = 7.8;
      } else if (gameState === 'MENU') {
        // Showcase shot
        targetX = 0;
        targetY = 3.2;
        targetZ = 6.5;
      }
      
      // Limit delta to prevent camera jumping on lag spikes
      const dt = Math.min(delta, 0.1);
      
      // Smooth lerp
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 4 * dt);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 4 * dt);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 4 * dt);

      // Responsive FOV adjustment for portrait/mobile screen aspect ratio
      const aspect = state.size.width / state.size.height;
      if (aspect < 1) {
        camera.fov = 60 + (1 - aspect) * 28;
      } else {
        camera.fov = 60;
      }
      camera.updateProjectionMatrix();
      
      // Look point: slightly offset from current player lane
      const lookTarget = new THREE.Vector3(
        camera.position.x * 0.6,
        0.8,
        -2.5
      );
      camera.lookAt(lookTarget);
    });
    
    return null;
  }
  
  export default function GameCanvas() {
    return (
      <div className="game-canvas-container">
        <Canvas
          shadows
          camera={{ fov: 60, position: [0, 3.6, 6.2], near: 0.1, far: 100 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          {/* Background color matching index.css dark design token */}
          <color attach="background" args={['#080b11']} />
          
          {/* Fog: starts fading objects at 15m, completely fades to background at 75m */}
          <fog attach="fog" args={['#080b11', 15, 75]} />
          
          <Suspense fallback={null}>
            <Lights />
            <RoadManager />
            <Player />
            <ObstacleManager />
            <CollectibleManager />
            <Effects />
          </Suspense>
          
          <CameraController />
        </Canvas>
        
        <style>{`
          .game-canvas-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
          }
          canvas {
            display: block;
            width: 100%;
            height: 100%;
          }
        `}</style>
      </div>
    );
  }
  
