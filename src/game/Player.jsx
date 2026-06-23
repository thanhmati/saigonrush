import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { playSFX } from '../utils/audioManager';

export default function Player() {
  const { currentLane, setLane, gameState, speed, powerups } = useGameStore();
  const shield = powerups?.shield || 0;

  const playerRef = useRef();
  const visualGroupRef = useRef();
  const nonLaRef = useRef();
  
  // Animation refs
  const isJumping = useRef(false);
  const jumpVelocity = useRef(0);
  const isSliding = useRef(false);
  const slideTimer = useRef(0);
  const lastDustTime = useRef(0);
  const lastExhaustTime = useRef(0);
  
  // Wheel refs to spin them
  const frontWheelRef = useRef();
  const backWheelRef = useRef();

  const gravity = 32; // m/s^2
  const jumpForce = 11.5; // Initial jump velocity
  const slideDuration = 0.75; // seconds

  // Handle inputs (Keyboard + Touch + Mouse Drag)
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    // Helper actions to avoid code duplication
    const triggerMoveLeft = () => {
      const nextLane = Math.max(-1, currentLane - 1);
      if (nextLane !== currentLane) {
        setLane(nextLane);
      }
    };

    const triggerMoveRight = () => {
      const nextLane = Math.min(1, currentLane + 1);
      if (nextLane !== currentLane) {
        setLane(nextLane);
      }
    };

    const triggerJump = () => {
      if (!isJumping.current) {
        if (isSliding.current) {
          isSliding.current = false;
          slideTimer.current = 0;
        }
        isJumping.current = true;
        jumpVelocity.current = jumpForce;
        if (playerRef.current) {
          playerRef.current.position.y = 0.05; // pop off the ground slightly
        }
        playSFX('jump');
      }
    };

    const triggerSlide = () => {
      if (isJumping.current) {
        isJumping.current = false;
        jumpVelocity.current = 0;
        if (playerRef.current) {
          playerRef.current.position.y = 0;
        }
      }
      isSliding.current = true;
      slideTimer.current = slideDuration;
      playSFX('slide');
    };

    // 1. Keyboard Controls
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();

      if (key === 'a' || e.key === 'ArrowLeft') {
        triggerMoveLeft();
      } else if (key === 'd' || e.key === 'ArrowRight') {
        triggerMoveRight();
      }

      if (key === 'w' || e.key === 'ArrowUp' || e.key === ' ') {
        e.preventDefault(); // Stop browser spacebar scrolling
        triggerJump();
      } else if (key === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        triggerSlide();
      }
    };

    // 2. Gesture Control Variables (Touch & Mouse)
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let isMouseDown = false;

    // Common helper to resolve swipe direction
    const handleSwipe = (endX, endY, duration) => {
      const minDistance = 35; // minimum swipe distance in px
      const maxTime = 400;    // maximum swipe duration in ms

      if (duration > maxTime) return;

      const diffX = endX - startX;
      const diffY = endY - startY;

      if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal Swipe
        if (Math.abs(diffX) >= minDistance) {
          if (diffX > 0) {
            triggerMoveRight();
          } else {
            triggerMoveLeft();
          }
        }
      } else {
        // Vertical Swipe
        if (Math.abs(diffY) >= minDistance) {
          if (diffY < 0) {
            triggerJump();
          } else {
            triggerSlide();
          }
        }
      }
    };

    // Touch Event Handlers
    const handleTouchStart = (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = Date.now();
    };

    const handleTouchMove = (e) => {
      // Prevent browser default pull-to-refresh or page bouncing while playing
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = (e) => {
      if (e.changedTouches.length === 0) return;
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const duration = Date.now() - startTime;
      handleSwipe(endX, endY, duration);
    };

    // Mouse Drag/Swipe Simulation (for easy desktop testing)
    const handleMouseDown = (e) => {
      // Only track left clicks
      if (e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      startTime = Date.now();
      isMouseDown = true;
    };

    const handleMouseUp = (e) => {
      if (!isMouseDown) return;
      isMouseDown = false;
      const endX = e.clientX;
      const endY = e.clientY;
      const duration = Date.now() - startTime;
      handleSwipe(endX, endY, duration);
    };

    const handleMouseLeave = () => {
      isMouseDown = false;
    };

    // Register event listeners
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: false });

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);

      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [gameState, currentLane, setLane]);

  // Frame animation loop
  useFrame((state, delta) => {
    if (!playerRef.current) return;
    const dt = Math.min(delta, 0.1); // clamp delta to avoid huge jumps

    // 1. Lane switching physics (X coordinate interpolation)
    const targetX = currentLane * 2.5;
    const prevX = playerRef.current.position.x;
    
    // Fast responsive lerp for X
    playerRef.current.position.x = THREE.MathUtils.lerp(prevX, targetX, 13 * dt);
    
    // Roll/tilt based on horizontal speed (leans into the turn)
    const horizontalDelta = playerRef.current.position.x - prevX;
    const targetRoll = -horizontalDelta * 1.5; // Lean angle in radians
    const targetYaw = -horizontalDelta * 0.9;   // Inverted Y rotation because visual is rotated 180 deg
    
    playerRef.current.rotation.z = THREE.MathUtils.lerp(playerRef.current.rotation.z, targetRoll, 10 * dt);
    playerRef.current.rotation.y = THREE.MathUtils.lerp(playerRef.current.rotation.y, targetYaw, 10 * dt);

    // 2. Jumping physics (Y coordinate gravity update)
    if (isJumping.current) {
      playerRef.current.position.y += jumpVelocity.current * dt;
      jumpVelocity.current -= gravity * dt;
      
      // Pitch tilt when jumping (inverted because visual is rotated 180 deg)
      const targetPitch = -jumpVelocity.current * 0.025;
      playerRef.current.rotation.x = THREE.MathUtils.lerp(playerRef.current.rotation.x, targetPitch, 8 * dt);

      // Landing detection
      if (playerRef.current.position.y <= 0) {
        playerRef.current.position.y = 0;
        isJumping.current = false;
        jumpVelocity.current = 0;
        playerRef.current.rotation.x = 0;
      }
    } else if (gameState !== 'GAMEOVER') {
      playerRef.current.rotation.x = THREE.MathUtils.lerp(playerRef.current.rotation.x, 0, 10 * dt);
    }

    // 3. Sliding / Squashing animation
    if (isSliding.current) {
      slideTimer.current -= dt;

      // Spawn dust particle event periodically
      const elapsed = state.clock.getElapsedTime();
      if (elapsed - lastDustTime.current > 0.08) {
        lastDustTime.current = elapsed;
        window.dispatchEvent(
          new CustomEvent('game-effect', {
            detail: {
              type: 'dust',
              position: [playerRef.current.position.x, 0.05, 0.4]
            }
          })
        );
      }

      if (slideTimer.current <= 0) {
        isSliding.current = false;
      }
    }

    // Apply squash and stretch scaling on sliding
    const targetScaleY = isSliding.current ? 0.45 : 1.0;
    const targetScaleXZ = isSliding.current ? 1.25 : 1.0;
    const targetVisualOffsetY = isSliding.current ? -0.22 : 0.0;

    visualGroupRef.current.scale.y = THREE.MathUtils.lerp(visualGroupRef.current.scale.y, targetScaleY, 15 * dt);
    visualGroupRef.current.scale.x = THREE.MathUtils.lerp(visualGroupRef.current.scale.x, targetScaleXZ, 15 * dt);
    visualGroupRef.current.scale.z = THREE.MathUtils.lerp(visualGroupRef.current.scale.z, targetScaleXZ, 15 * dt);
    visualGroupRef.current.position.y = THREE.MathUtils.lerp(visualGroupRef.current.position.y, targetVisualOffsetY, 15 * dt);

    // 4. Spin wheels based on road velocity
    const rotationIncrement = -speed * 1.5 * dt;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x += rotationIncrement;
    if (backWheelRef.current) backWheelRef.current.rotation.x += rotationIncrement;

    // 5. Game Over crash simulation (tips scooter over on its side)
    if (gameState === 'GAMEOVER') {
      playerRef.current.rotation.z = THREE.MathUtils.lerp(playerRef.current.rotation.z, Math.PI / 2.2, 5 * dt);
      playerRef.current.rotation.x = THREE.MathUtils.lerp(playerRef.current.rotation.x, -Math.PI / 8, 5 * dt);
      playerRef.current.position.y = THREE.MathUtils.lerp(playerRef.current.position.y, 0.1, 5 * dt);
    }

    // 6. Expose player state to Three.js scene graph for collision engine
    playerRef.current.userData = {
      isSliding: isSliding.current,
      isJumping: isJumping.current,
      yPos: playerRef.current.position.y,
      xPos: playerRef.current.position.x
    };

    // 7. Spin Nón Lá shield if active
    if (shield > 0 && nonLaRef.current) {
      nonLaRef.current.rotation.y += 4.5 * dt;
    }

    // 8. Continuous exhaust smoke from the tailpipe when playing
    if (gameState === 'PLAYING') {
      const elapsed = state.clock.getElapsedTime();
      if (elapsed - lastExhaustTime.current > 0.15) {
        lastExhaustTime.current = elapsed;
        
        // World coordinates of exhaust: visual local [-0.18, 0.15, -0.42] rotated 180 deg on Y is [0.18, 0.15, 0.42]
        const tx = playerRef.current.position.x + 0.18;
        const ty = playerRef.current.position.y + 0.15;
        const tz = playerRef.current.position.z + 0.42;
        
        window.dispatchEvent(
          new CustomEvent('game-effect', {
            detail: {
              type: 'dust',
              position: [tx, ty, tz]
            }
          })
        );
      }
    }
  });

  return (
    <group ref={playerRef} position={[0, 0, 0]} name="player">
      {/* Visual group rotated 180 degrees around Y so the shipper faces forward (-Z) */}
      <group ref={visualGroupRef} rotation={[0, Math.PI, 0]}>
        
        {/* --- SCOOTER BASE --- */}
        {/* Main Deck / Frame */}
        <mesh castShadow receiveShadow position={[0, 0.25, 0.0]}>
          <boxGeometry args={[0.42, 0.16, 1.2]} />
          <meshStandardMaterial color="#059669" roughness={0.4} metalness={0.2} /> {/* Tech Green */}
        </mesh>
        
        {/* Footboard / Floor Panel */}
        <mesh castShadow position={[0, 0.35, -0.05]}>
          <boxGeometry args={[0.38, 0.05, 0.7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>

        {/* Front Steer Column / Mudguard */}
        <mesh castShadow position={[0, 0.65, 0.45]}>
          <boxGeometry args={[0.35, 0.7, 0.16]} />
          <meshStandardMaterial color="#059669" roughness={0.4} />
        </mesh>

        {/* Handlebars */}
        <group position={[0, 0.98, 0.42]}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Left Handle Grip */}
          <mesh position={[-0.32, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.12, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
          {/* Right Handle Grip */}
          <mesh position={[0.32, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.12, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.8} />
          </mesh>
          {/* Side Mirrors */}
          <mesh position={[-0.26, 0.12, 0.02]} rotation={[0.2, -0.2, 0.1]}>
            <boxGeometry args={[0.1, 0.06, 0.03]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0.26, 0.12, 0.02]} rotation={[0.2, 0.2, -0.1]}>
            <boxGeometry args={[0.1, 0.06, 0.03]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>

        {/* Headlight */}
        <mesh position={[0, 0.9, 0.52]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 16]} />
          <meshStandardMaterial color="#f8fafc" emissive="#fde047" emissiveIntensity={1.2} />
        </mesh>

        {/* Tail Light */}
        <mesh position={[0, 0.45, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.15, 0.06, 0.05]} />
          <meshStandardMaterial color="#3f0f0f" emissive="#ef4444" emissiveIntensity={0.8} />
        </mesh>

        {/* Wheels */}
        {/* Front Wheel */}
        <group position={[0, 0.18, 0.48]}>
          <mesh ref={frontWheelRef} castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.14, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          {/* Wheel Hub */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.16, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} />
          </mesh>
        </group>

        {/* Back Wheel */}
        <group position={[0, 0.18, -0.46]}>
          <mesh ref={backWheelRef} castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.14, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          {/* Wheel Hub */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.16, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.6} />
          </mesh>
        </group>


        {/* --- SHIPPER CHARACTER --- */}
        {/* Torso / Jacket */}
        <mesh castShadow position={[0, 0.72, -0.05]}>
          <boxGeometry args={[0.34, 0.48, 0.24]} />
          <meshStandardMaterial color="#059669" roughness={0.6} /> {/* Green jacket */}
        </mesh>
        
        {/* Sleeves / Arms */}
        {/* Left Arm */}
        <mesh castShadow position={[-0.2, 0.8, 0.16]} rotation={[0.4, -0.2, -0.15]}>
          <boxGeometry args={[0.08, 0.28, 0.08]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
        {/* Right Arm */}
        <mesh castShadow position={[0.2, 0.8, 0.16]} rotation={[0.4, 0.2, 0.15]}>
          <boxGeometry args={[0.08, 0.28, 0.08]} />
          <meshStandardMaterial color="#059669" />
        </mesh>

        {/* Jeans / Legs (sitting position) */}
        <mesh castShadow position={[-0.14, 0.42, 0.08]} rotation={[0.2, 0, 0.05]}>
          <boxGeometry args={[0.1, 0.26, 0.2]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.8} /> {/* Blue jeans */}
        </mesh>
        <mesh castShadow position={[0.14, 0.42, 0.08]} rotation={[0.2, 0, -0.05]}>
          <boxGeometry args={[0.1, 0.26, 0.2]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
        </mesh>

        {/* Head */}
        <mesh castShadow position={[0, 1.05, -0.04]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.6} /> {/* Skin color */}
        </mesh>

        {/* Helmet (Green Tech Helmet) */}
        <group position={[0, 1.14, -0.04]}>
          {/* Dome */}
          <mesh castShadow>
            <sphereGeometry args={[0.15, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#047857" roughness={0.3} metalness={0.1} />
          </mesh>
          {/* Visor */}
          <mesh position={[0, -0.02, 0.08]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.22, 0.05, 0.14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} transparent opacity={0.8} />
          </mesh>
          {/* Strap */}
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[0.02, 0.1, 0.23]} />
            <meshStandardMaterial color="#090d16" />
          </mesh>
        </group>


        {/* --- DELIVERY BOX (Shipper Box) --- */}
        {/* Mounted on the rear rack */}
        <group position={[0, 0.72, -0.42]}>
          {/* Main orange box */}
          <mesh castShadow position={[0, 0, 0]}>
            <boxGeometry args={[0.54, 0.54, 0.54]} />
            <meshStandardMaterial color="#ea580c" roughness={0.5} /> {/* Saigon Orange */}
          </mesh>
          
          {/* Lid of the box */}
          <mesh castShadow position={[0, 0.28, 0]}>
            <boxGeometry args={[0.57, 0.06, 0.57]} />
            <meshStandardMaterial color="#c2410c" roughness={0.5} />
          </mesh>
          
          {/* Box Straps / Buckles (Black strap details) */}
          <mesh position={[-0.18, 0, 0.28]}>
            <boxGeometry args={[0.03, 0.52, 0.02]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.18, 0, 0.28]}>
            <boxGeometry args={[0.03, 0.52, 0.02]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>

        {/* --- EXHAUST PIPE (Rear Right from rider perspective) --- */}
        <group position={[-0.18, 0.15, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
          {/* Main pipe body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.44, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Muffler Tip */}
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 0.06, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} />
          </mesh>
        </group>

        {/* --- SHIELD POWER-UP VISUALS --- */}
        {shield > 0 && (
          <group position={[0, 0.65, 0]}>
            {/* Green energy bubble sphere (wireframe) */}
            <mesh>
              <sphereGeometry args={[0.9, 16, 16]} />
              <meshStandardMaterial 
                color="#4ade80" 
                emissive="#22c55e" 
                emissiveIntensity={0.8} 
                transparent 
                opacity={0.25} 
                wireframe
              />
            </mesh>
            {/* Pulsing outer boundary */}
            <mesh scale={[1.05, 1.05, 1.05]}>
              <sphereGeometry args={[0.9, 12, 12]} />
              <meshStandardMaterial 
                color="#22c55e" 
                transparent 
                opacity={0.06}
              />
            </mesh>
            {/* Small spinning Nón Lá above head */}
            <group position={[0, 0.62, 0.0]}>
              <mesh ref={nonLaRef} rotation={[0.15, 0, 0]}>
                <coneGeometry args={[0.3, 0.16, 12]} />
                <meshStandardMaterial 
                  color="#fbbf24" 
                  emissive="#ca8a04" 
                  emissiveIntensity={0.3} 
                  roughness={0.8}
                />
              </mesh>
            </group>
          </group>
        )}

      </group>
    </group>
  );
}
