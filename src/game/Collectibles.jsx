import React, { useState, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { playSFX } from '../utils/audioManager';

// ==========================================
// 1. PROCEDURAL LOW-POLY MODELS FOR ITEMS
// ==========================================

// --- 1.1 Coffee Cup (Cà phê sữa đá) ---
function CoffeeCupModel() {
  return (
    <group>
      {/* Plastic Cup (Transparent Cylinder) */}
      <mesh castShadow position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.15, 0.11, 0.5, 12]} />
        <meshStandardMaterial 
          color="#f8fafc" 
          transparent 
          opacity={0.4} 
          roughness={0.1} 
          metalness={0.1}
        />
      </mesh>

      {/* Condensed Milk (Creamy yellow layer at the bottom) */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.115, 0.11, 0.1, 10]} />
        <meshStandardMaterial color="#fef08a" roughness={0.8} />
      </mesh>

      {/* Dark Iced Coffee Layer (Brown) */}
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.138, 0.118, 0.26, 10]} />
        <meshStandardMaterial color="#3f1e04" roughness={0.6} />
      </mesh>

      {/* Cup Lid (Flat clear cylinder) */}
      <mesh position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 12]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.6} roughness={0.1} />
      </mesh>

      {/* Green Straw */}
      <mesh position={[0.04, 0.44, 0.02]} rotation={[0.2, 0, -0.15]}>
        <cylinderGeometry args={[0.015, 0.015, 0.48, 6]} />
        <meshStandardMaterial color="#22c55e" roughness={0.5} />
      </mesh>

      {/* Ice Cubes (Small white boxes floating inside coffee) */}
      <mesh position={[-0.04, 0.28, 0.03]} rotation={[0.4, 0.2, 0.1]}>
        <boxGeometry args={[0.06, 0.06, 0.06]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.85} roughness={0.1} />
      </mesh>
      <mesh position={[0.04, 0.32, -0.04]} rotation={[-0.2, 0.5, 0.4]}>
        <boxGeometry args={[0.06, 0.06, 0.06]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.85} roughness={0.1} />
      </mesh>
    </group>
  );
}

// --- 1.2 Nón Lá (Shield Power-up) ---
function ShieldModel() {
  return (
    <group position={[0, 0.15, 0]}>
      {/* Conical Hat (Cone) */}
      <mesh castShadow rotation={[0.1, 0, 0]}>
        <coneGeometry args={[0.42, 0.25, 16]} />
        <meshStandardMaterial color="#eab308" roughness={0.9} /> {/* Golden leaf color */}
      </mesh>

      {/* Underneath Ribbon (Purple/Pink strap) */}
      <mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
        <meshStandardMaterial color="#ec4899" roughness={0.8} />
      </mesh>

      {/* Inner support ring */}
      <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.01, 8, 16]} />
        <meshStandardMaterial color="#b45309" roughness={0.8} />
      </mesh>
    </group>
  );
}

// --- 1.3 Bánh Mì (Magnet Power-up) ---
function MagnetModel() {
  return (
    <group position={[0, 0.18, 0]} rotation={[0, 0, Math.PI / 10]}>
      {/* Bread Loaf (Scaled golden brown sphere) */}
      <mesh castShadow scale={[0.16, 0.13, 0.44]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.6} /> {/* Golden Brown */}
      </mesh>

      {/* Bread Score/Cut Marks (Drawn using thin darker boxes on the crust) */}
      <mesh position={[0, 0.12, 0.08]} rotation={[0.1, 0.4, 0.1]}>
        <boxGeometry args={[0.08, 0.015, 0.1]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.12, -0.08]} rotation={[0.1, 0.4, 0.1]}>
        <boxGeometry args={[0.08, 0.015, 0.1]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>

      {/* Wrapper / Paper Bag detail */}
      <mesh position={[0, 0, 0.05]} scale={[0.17, 0.14, 0.16]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#fef08a" roughness={0.9} /> {/* Cream paper wrap */}
      </mesh>
    </group>
  );
}

// --- 1.4 Trà Đá (Multiplier Power-up) ---
function MultiplierModel() {
  return (
    <group>
      {/* Glass (Purple Glowing Cylinder) */}
      <mesh castShadow position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.16, 0.12, 0.54, 12]} />
        <meshStandardMaterial 
          color="#a855f7" 
          transparent 
          opacity={0.5} 
          roughness={0.1}
          metalness={0.1}
        />
      </mesh>

      {/* Tea Drink inside (Purple glowing layer) */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.15, 0.12, 0.44, 10]} />
        <meshStandardMaterial color="#d8b4fe" emissive="#c084fc" emissiveIntensity={0.8} />
      </mesh>

      {/* Floating 2X Sign on top of the glass */}
      <group position={[0, 0.72, 0]}>
        {/* Neon X */}
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.04, 0.22, 0.04]} />
          <meshStandardMaterial color="#c084fc" emissive="#c084fc" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.04, 0.22, 0.04]} />
          <meshStandardMaterial color="#c084fc" emissive="#c084fc" emissiveIntensity={1.5} />
        </mesh>
        {/* Neon 2 */}
        <mesh position={[-0.08, 0, 0]}>
          <boxGeometry args={[0.04, 0.2, 0.04]} />
          <meshStandardMaterial color="#c084fc" emissive="#c084fc" emissiveIntensity={1.5} />
        </mesh>
      </group>
    </group>
  );
}

// ==========================================
// 2. MAIN COLLECTIBLE ELEMENT COMPONENT (OBJECT POOLED)
// ==========================================
export function Collectible({ id, active, type, lane, zStart, yStart, onDestroy }) {
  const meshRef = useRef();
  
  // Zustand Store values
  const gameState = useGameStore((state) => state.gameState);
  const globalSpeed = useGameStore((state) => state.speed);
  const playerLane = useGameStore((state) => state.currentLane);
  const magnetActive = useGameStore((state) => state.powerups.magnet > 0);
  const collectCoffee = useGameStore((state) => state.collectCoffee);
  const activatePowerUp = useGameStore((state) => state.activatePowerUp);

  // Floating behavior offset
  const floatOffset = useRef(Math.random() * Math.PI * 2);

  // Set absolute position on activation/change to prevent React render resetting position.z
  const xPos = lane * 2.5;
  useEffect(() => {
    if (meshRef.current) {
      if (active) {
        meshRef.current.position.set(xPos, yStart, zStart);
      } else {
        meshRef.current.position.set(xPos, -1000, -1000);
      }
    }
  }, [active, xPos, yStart, zStart]);

  useFrame((state, delta) => {
    if (gameState !== 'PLAYING' || !active) return;

    if (meshRef.current) {
      const dt = Math.min(delta, 0.1);

      // 1. Spinning animation
      const spinSpeed = type === 'coffee' ? 1.5 : 2.5;
      meshRef.current.rotation.y += spinSpeed * dt;

      // 2. Floating animation
      const floatVal = Math.sin(state.clock.getElapsedTime() * 4.5 + floatOffset.current) * 0.12;

      // 3. Magnet Attraction Logic
      if (magnetActive && type === 'coffee' && meshRef.current.position.z > -26 && meshRef.current.position.z < 0.2) {
        const targetX = playerLane * 2.5;
        const targetY = 0.6;
        const targetZ = 0;

        // Rapidly pull the collectible towards the player using lerp
        meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 12 * dt);
        meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 12 * dt);
        meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, targetZ, 14 * dt);
      } else {
        // Normal Scrolling behavior
        meshRef.current.position.z += globalSpeed * dt;
        meshRef.current.position.y = yStart + floatVal;
      }

      // 4. Collision check with Player
      const player = state.scene.getObjectByName("player");
      if (player) {
        const pX = player.position.x;
        const pY = player.position.y;
        const pZ = 0;
        
        const pUserData = player.userData || {};
        const isSliding = pUserData.isSliding || false;
        
        const pWidth = 0.5;
        const pHeight = isSliding ? 0.45 : 1.3;
        const pDepth = 0.8;
        
        const iX = meshRef.current.position.x;
        const iY = meshRef.current.position.y;
        const iZ = meshRef.current.position.z;
        
        // Item bounding box (slightly larger to make collection feel forgiving)
        const iWidth = 0.6;
        const iHeight = 0.75;
        const iDepth = 0.6;
        
        const overlapX = Math.abs(pX - iX) < (pWidth + iWidth) / 2;
        const overlapY = Math.abs((pY + pHeight / 2) - (iY + iHeight / 2)) < (pHeight + iHeight) / 2;
        const overlapZ = Math.abs(pZ - iZ) < (pDepth + iDepth) / 2;
        
        if (overlapX && overlapY && overlapZ) {
          if (type === 'coffee') {
            playSFX('collect');
            window.dispatchEvent(
              new CustomEvent('game-effect', {
                detail: { type: 'coffee', position: [iX, iY, iZ] }
              })
            );
            collectCoffee();
          } else {
            playSFX('powerup');
            window.dispatchEvent(
              new CustomEvent('game-effect', {
                detail: { type: 'powerup', position: [iX, iY, iZ] }
              })
            );
            // Power-up durations: shield = 10s, magnet = 15s, multiplier = 12s
            const duration = type === 'shield' ? 10 : type === 'magnet' ? 15 : 12;
            activatePowerUp(type, duration);
          }
          onDestroy(id);
          return;
        }
      }

      // 5. Culling logic (remove once past the player)
      if (meshRef.current.position.z > 10) {
        onDestroy(id);
      }
    }
  });

  return (
    <group ref={meshRef} visible={active} name={active ? "collectible" : "inactive_collectible"}>
      {type === 'coffee' && <CoffeeCupModel />}
      
      {/* Power-up Items with pulsing glow rings */}
      {type === 'shield' && (
        <group>
          <ShieldModel />
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.15, 0]}>
            <torusGeometry args={[0.5, 0.015, 8, 24]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} transparent opacity={0.6} />
          </mesh>
        </group>
      )}
      
      {type === 'magnet' && (
        <group>
          <MagnetModel />
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.18, 0]}>
            <torusGeometry args={[0.5, 0.015, 8, 24]} />
            <meshStandardMaterial color="#fb923c" emissive="#fb923c" emissiveIntensity={0.5} transparent opacity={0.6} />
          </mesh>
        </group>
      )}

      {type === 'multiplier' && (
        <group>
          <MultiplierModel />
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.28, 0]}>
            <torusGeometry args={[0.5, 0.015, 8, 24]} />
            <meshStandardMaterial color="#c084fc" emissive="#c084fc" emissiveIntensity={0.5} transparent opacity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ==========================================
// 3. COLLECTIBLE MANAGER / SPAWNER COMPONENT
// ==========================================
const POOL_SIZE = 40;

export default function CollectibleManager() {
  const initialPool = Array.from({ length: POOL_SIZE }, (_, i) => ({
    id: i,
    active: false,
    type: 'coffee',
    lane: 0,
    z: -1000,
    y: 0
  }));

  const [collectiblePool, setCollectiblePool] = useState(initialPool);
  const gameState = useGameStore((state) => state.gameState);
  const speed = useGameStore((state) => state.speed);

  // Spawning variables
  const distanceAccumulator = useRef(0);
  const nextSpawnDistance = useRef(8); // Spawn first group early

  // Reset collectibles list when game restarts
  useEffect(() => {
    if (gameState === 'PLAYING') {
      setCollectiblePool(initialPool);
      distanceAccumulator.current = 0;
      nextSpawnDistance.current = 8;
    }
  }, [gameState]);

  const handleDestroyItem = (id) => {
    setCollectiblePool((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx === -1) return prev;
      const nextPool = [...prev];
      nextPool[idx] = {
        ...nextPool[idx],
        active: false,
        z: -1000
      };
      return nextPool;
    });
  };

  useFrame((state, delta) => {
    if (gameState !== 'PLAYING') return;

    const dt = Math.min(delta, 0.1);
    distanceAccumulator.current += speed * dt;

    if (distanceAccumulator.current >= nextSpawnDistance.current) {
      distanceAccumulator.current = 0;

      // Distance to next collectible spawn pattern
      nextSpawnDistance.current = THREE.MathUtils.randFloat(12, 24);

      spawnRandomCollectiblePattern();
    }
  });

  const spawnRandomCollectiblePattern = () => {
    const r = Math.random();
    const spawnZ = -120; // Spawn far in the distance
    const lane = THREE.MathUtils.randInt(-1, 1);

    if (r < 0.06) {
      // 1. Spawn a Power-up Item (rare: 6%)
      const powerupTypes = ['shield', 'magnet', 'multiplier'];
      const randomType = powerupTypes[THREE.MathUtils.randInt(0, 2)];
      addItem(randomType, lane, spawnZ, 0.5);
    } else if (r < 0.75) {
      // 2. Spawn a Line of Coffee Cups (69%)
      const count = THREE.MathUtils.randInt(3, 5);
      for (let i = 0; i < count; i++) {
        addItem('coffee', lane, spawnZ - (i * 3.5), 0.4);
      }
    } else {
      // 3. Spawn an Arc of Coffee Cups (25%)
      const count = 5;
      const zSpacing = 3.6;
      const heights = [0.4, 1.1, 1.8, 1.1, 0.4];
      
      for (let i = 0; i < count; i++) {
        addItem('coffee', lane, spawnZ - (i * zSpacing), heights[i]);
      }
    }
  };

  const addItem = (type, lane, z, y) => {
    setCollectiblePool((prev) => {
      const idx = prev.findIndex((item) => !item.active);
      if (idx === -1) return prev; // pool full
      const nextPool = [...prev];
      nextPool[idx] = {
        ...nextPool[idx],
        active: true,
        type,
        lane,
        z,
        y
      };
      return nextPool;
    });
  };

  return (
    <group name="collectiblesGroup">
      {collectiblePool.map((item) => (
        <Collectible
          key={item.id}
          id={item.id}
          active={item.active}
          type={item.type}
          lane={item.lane}
          zStart={item.z}
          yStart={item.y}
          onDestroy={handleDestroyItem}
        />
      ))}
    </group>
  );
}
