import React, { useState, useRef, useEffect, useMemo, Suspense } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore } from "../store/useGameStore";
import { playSFX } from "../utils/audioManager";

// Preload GLB models at module level để tránh giật lag khi spawn lần đầu
useGLTF.preload("/assets/models/motorbike.glb");
useGLTF.preload("/assets/models/bus.glb");

// ==========================================
// 1. PROCEDURAL LOW-POLY MODELS FOR OBSTACLES
// ==========================================

// --- 1.1 Motorbike Obstacle Model (GLB với Procedural Fallback) ---

/** Procedural fallback cho Motorbike khi GLB chưa tải xong */
function MotorbikeProcedural({ isDynamic, color = "#dc2626" }) {
  const wheelRef1 = useRef();
  const wheelRef2 = useRef();

  useFrame((_state, delta) => {
    if (isDynamic && wheelRef1.current && wheelRef2.current) {
      const spinSpeed = -15 * delta;
      wheelRef1.current.rotation.x += spinSpeed;
      wheelRef2.current.rotation.x += spinSpeed;
    }
  });

  return (
    <group>
      <mesh castShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[0.35, 0.45, 1.1]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.58, -0.15]}>
        <boxGeometry args={[0.3, 0.08, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 0.65, 0.4]}>
        <boxGeometry args={[0.32, 0.6, 0.15]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.9, 0.38]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.82, 0.48]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fde047"
          emissiveIntensity={1.5}
        />
      </mesh>
      <group
        ref={wheelRef1}
        position={[0, 0.16, 0.42]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.12, 12]} />
          <meshStandardMaterial color="#090d16" roughness={0.9} />
        </mesh>
      </group>
      <group
        ref={wheelRef2}
        position={[0, 0.16, -0.42]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.12, 12]} />
          <meshStandardMaterial color="#090d16" roughness={0.9} />
        </mesh>
      </group>
      {isDynamic && (
        <group position={[0, 0.65, -0.05]}>
          <mesh castShadow position={[0, 0.25, 0]}>
            <boxGeometry args={[0.3, 0.4, 0.2]} />
            <meshStandardMaterial color="#2563eb" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[0, 0.52, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** GLB version - Load motorbike.glb, clone an toàn cho object pool */
function MotorbikeGLBInner({ isDynamic, color = "#dc2626" }) {
  const { scene } = useGLTF("/assets/models/motorbike.glb");
  const wheelFrontRef = useRef(null);
  const wheelBackRef = useRef(null);

  // Clone scene mỗi lần mount để đảm bảo mỗi instance trong pool độc lập
  const clone = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) child.material = child.material.clone();
      }
    });
    return cloned;
  }, [scene]);

  // Gán wheel refs sau khi clone sẵn sàng
  useEffect(() => {
    // Thử tìm node bánh xe theo nhiều tên phổ biến từ các phần mềm 3D khác nhau
    wheelFrontRef.current =
      clone.getObjectByName("WheelFront") ||
      clone.getObjectByName("wheel_front") ||
      clone.getObjectByName("Wheel_Front") ||
      clone.getObjectByName("FrontWheel") ||
      null;
    wheelBackRef.current =
      clone.getObjectByName("WheelBack") ||
      clone.getObjectByName("wheel_back") ||
      clone.getObjectByName("Wheel_Back") ||
      clone.getObjectByName("BackWheel") ||
      clone.getObjectByName("RearWheel") ||
      null;
  }, [clone]);

  useFrame((_state, delta) => {
    if (isDynamic) {
      const spinSpeed = -15 * delta;
      if (wheelFrontRef.current) wheelFrontRef.current.rotation.x += spinSpeed;
      if (wheelBackRef.current) wheelBackRef.current.rotation.x += spinSpeed;
    }
  });

  return (
    <primitive
      object={clone}
      // Tăng scale để xe máy GLB trông rõ và to hơn trong game world
      scale={[0.85, 0.85, 0.85]}
      rotation={[0, 0, 0]}
      position={[0, 0, 0]}
    />
  );
}

/** Component bọc ngoài với Suspense để hiển thị fallback khi chờ load */
function MotorbikeModel({ isDynamic, color = "#dc2626" }) {
  return (
    <Suspense
      fallback={<MotorbikeProcedural isDynamic={isDynamic} color={color} />}
    >
      <MotorbikeGLBInner isDynamic={isDynamic} color={color} />
    </Suspense>
  );
}

// --- 1.2 Saigon Bus Obstacle Model (GLB với Procedural Fallback) ---

/** Procedural fallback cho Bus khi GLB chưa tải xong */
function BusProcedural({ isDynamic }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
        <boxGeometry args={[1.7, 1.4, 5.8]} />
        <meshStandardMaterial color="#047857" roughness={0.5} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
        <boxGeometry args={[1.7, 0.6, 5.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh position={[-0.86, 1.5, 0]}>
        <boxGeometry args={[0.02, 0.7, 5.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0.86, 1.5, 0]}>
        <boxGeometry args={[0.02, 0.7, 5.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.5, 2.91]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[1.56, 0.8, 0.02]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.9} />
      </mesh>
      {[-0.8, 0.8].map((xSide, si) =>
        [1.8, -1.5, -1.95].map((zPos, zi) => (
          <mesh
            key={`${si}-${zi}`}
            castShadow
            position={[xSide, 0.28, zPos]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.28, 0.28, 0.18, 12]} />
            <meshStandardMaterial color="#090d16" roughness={0.9} />
          </mesh>
        )),
      )}
      <mesh position={[-0.6, 0.45, 2.91]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fde047"
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh position={[0.6, 0.45, 2.91]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fde047"
          emissiveIntensity={1.2}
        />
      </mesh>
      <group position={[0, 1.98, 2.82]}>
        <mesh>
          <boxGeometry args={[0.8, 0.18, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[0.76, 0.14, 0.01]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={0.6}
          />
        </mesh>
        <Text
          position={[0, 0, 0.035]}
          fontSize={0.09}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {isDynamic ? "150 CHO LON" : "04 BEN THANH"}
        </Text>
      </group>
    </group>
  );
}

/** GLB version - Load bus.glb, clone an toàn cho object pool */
function BusGLBInner({ isDynamic }) {
  const { scene } = useGLTF("/assets/models/bus.glb");

  const clone = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) child.material = child.material.clone();
      }
    });
    return cloned;
  }, [scene]);

  return (
    <group>
      {/* GLB model - scale để chiếm ~1 làn đường (width ~1.7 units) */}
      <primitive
        object={clone}
        scale={[1, 1, 1]}
        rotation={[0, 0, 0]}
        position={[0, 0, 0]}
      />
      {/* Gắn biển hiệu tuyến xe lên trên GLB model */}
      <group position={[0, 2.5, 2.0]}>
        <mesh>
          <boxGeometry args={[0.8, 0.18, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[0.76, 0.14, 0.01]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={0.6}
          />
        </mesh>
        <Text
          position={[0, 0, 0.035]}
          fontSize={0.09}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {isDynamic ? "150 CHO LON" : "04 BEN THANH"}
        </Text>
      </group>
    </group>
  );
}

/** Component bọc ngoài với Suspense để hiển thị fallback khi chờ load */
function BusModel({ isDynamic }) {
  return (
    <Suspense fallback={<BusProcedural isDynamic={isDynamic} />}>
      <BusGLBInner isDynamic={isDynamic} />
    </Suspense>
  );
}

// --- 1.3 Street Vendor / Hủ tiếu Food Cart Model ---
function StreetCartModel() {
  return (
    <group>
      {/* Cabinet Body */}
      <mesh castShadow position={[0, 0.4, 0]}>
        <boxGeometry args={[1.0, 0.6, 0.9]} />
        <meshStandardMaterial
          color="#d1d5db"
          metalness={0.7}
          roughness={0.2}
        />{" "}
        {/* Steel counter */}
      </mesh>
      {/* Wooden accents / lower skirt */}
      <mesh castShadow position={[0, 0.08, 0]}>
        <boxGeometry args={[0.96, 0.12, 0.86]} />
        <meshStandardMaterial color="#b45309" roughness={0.8} />
      </mesh>

      {/* Glass Counter Display */}
      <mesh position={[0, 0.85, 0.1]}>
        <boxGeometry args={[0.9, 0.3, 0.65]} />
        <meshStandardMaterial
          color="#93c5fd"
          transparent
          opacity={0.5}
          roughness={0.1}
        />
      </mesh>

      {/* Supporting Rods for Canopy */}
      <mesh position={[-0.45, 0.95, -0.4]}>
        <cylinderGeometry args={[0.015, 0.015, 1.1]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[0.45, 0.95, -0.4]}>
        <cylinderGeometry args={[0.015, 0.015, 1.1]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[-0.45, 0.95, 0.4]}>
        <cylinderGeometry args={[0.015, 0.015, 1.1]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>
      <mesh position={[0.45, 0.95, 0.4]}>
        <cylinderGeometry args={[0.015, 0.015, 1.1]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>

      {/* Canvas Canopy (Mái hiên bạt đỏ sọc trắng đặc trưng) */}
      <mesh castShadow position={[0, 1.5, 0]} rotation={[0.05, 0, 0]}>
        <boxGeometry args={[1.1, 0.06, 1.0]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.7} />
      </mesh>

      {/* Cart Handle */}
      <mesh position={[0, 0.72, -0.48]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      {/* Tiny Wheels */}
      <mesh position={[-0.38, 0.06, 0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.38, 0.06, 0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-0.38, 0.06, -0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.38, 0.06, -0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Soup Pot on counter (Nồi nước lèo) */}
      <mesh castShadow position={[0.2, 0.8, -0.2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.22, 10]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// --- 1.4 Construction Barrier Model ---
function BarrierModel() {
  const lightRef = useRef();

  useFrame((state) => {
    // Blinking warning light on top
    if (lightRef.current) {
      const blink = Math.sin(state.clock.getElapsedTime() * 12) > 0;
      lightRef.current.material.emissiveIntensity = blink ? 2.5 : 0;
    }
  });

  return (
    <group>
      {/* Left Leg support */}
      <mesh castShadow position={[-0.65, 0.3, 0]}>
        <boxGeometry args={[0.12, 0.6, 0.3]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      {/* Right Leg support */}
      <mesh castShadow position={[0.65, 0.3, 0]}>
        <boxGeometry args={[0.12, 0.6, 0.3]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      {/* Striped Board (Orange warning hurdle) */}
      <group position={[0, 0.52, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.32, 0.06]} />
          <meshStandardMaterial color="#ea580c" roughness={0.6} />{" "}
          {/* Orange base */}
        </mesh>
        {/* White Hazard Stripes (drawn using thin boxes) */}
        {[-0.5, -0.25, 0, 0.25, 0.5].map((xOffset, idx) => (
          <mesh
            key={idx}
            position={[xOffset, 0, 0.032]}
            rotation={[0, 0, Math.PI / 4]}
          >
            <boxGeometry args={[0.08, 0.42, 0.005]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Warning Beacon Light on top center */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh ref={lightRef} position={[0, 0.83, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial
          color="#eab308"
          emissive="#eab308"
          emissiveIntensity={2}
        />
      </mesh>
    </group>
  );
}

// --- 1.5 Hanging Wires Model ---
function HangingWiresModel() {
  return (
    <group>
      {/* Utility poles supporting the wire at both sides of the lane */}
      {/* Left side support pole */}
      <mesh castShadow position={[-1.28, 1.2, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 2.4, 8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {/* Right side support pole */}
      <mesh castShadow position={[1.28, 1.2, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 2.4, 8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      {/* Main black wire hanging low between the poles */}
      {/* Rendered as 3 segments to form a droop */}
      <group position={[0, 2.2, 0]}>
        {/* Drooping Segment 1 (Left slant) */}
        <mesh position={[-0.6, -0.15, 0]} rotation={[0, 0, 0.25]}>
          <boxGeometry args={[1.3, 0.02, 0.02]} />
          <meshStandardMaterial color="#090d16" />
        </mesh>
        {/* Drooping Segment 2 (Right slant) */}
        <mesh position={[0.6, -0.15, 0]} rotation={[0, 0, -0.25]}>
          <boxGeometry args={[1.3, 0.02, 0.02]} />
          <meshStandardMaterial color="#090d16" />
        </mesh>
      </group>

      {/* Warning/Hazard sign hanging in the center of the wire */}
      <group position={[0, 1.85, 0]}>
        {/* Metal frame */}
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.22, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Warning Board */}
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.58, 0.18, 0.01]} />
          <meshStandardMaterial
            color="#eab308"
            emissive="#ca8a04"
            emissiveIntensity={0.2}
          />
        </mesh>
        <Text
          position={[0, 0, 0.02]}
          fontSize={0.065}
          color="#000000"
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
        >
          CẨN THẬN DÂY
        </Text>
        {/* Tiny hanging ropes */}
        <mesh position={[-0.2, 0.16, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.1]} />
          <meshStandardMaterial color="#000" />
        </mesh>
        <mesh position={[0.2, 0.16, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.1]} />
          <meshStandardMaterial color="#000" />
        </mesh>
      </group>
    </group>
  );
}

// ==========================================
// 2. MAIN INDIVIDUAL OBSTACLE COMPONENT (OBJECT POOLED)
// ==========================================
export function Obstacle({ id, active, type, lane, zStart, onDestroy }) {
  const meshRef = useRef();
  const gameState = useGameStore((state) => state.gameState);
  const globalSpeed = useGameStore((state) => state.speed);
  const shield = useGameStore((state) => state.powerups.shield);
  const activatePowerUp = useGameStore((state) => state.activatePowerUp);
  const endGame = useGameStore((state) => state.endGame);

  // Set the self speed of the obstacle depending on type
  // Moving bus and motorbikes run in reverse, adding speed relative to player
  let selfSpeed = 0;
  if (type === "bus_dynamic") {
    selfSpeed = 12; // running towards player at 12m/s
  } else if (type === "motorbike_dynamic") {
    selfSpeed = 8; // running towards player at 8m/s
  }

  // Get bounding dimensions based on type
  const getObstacleSize = (type) => {
    switch (type) {
      case "motorbike_static":
      case "motorbike_dynamic":
        return { width: 0.6, height: 0.9, depth: 1.4, yOffset: 0.45 };
      case "bus_static":
      case "bus_dynamic":
        return { width: 1.8, height: 2.4, depth: 6.0, yOffset: 1.2 };
      case "street_cart":
        return { width: 1.2, height: 1.2, depth: 1.2, yOffset: 0.6 };
      case "construction_barrier":
        return { width: 1.6, height: 0.8, depth: 0.4, yOffset: 0.4 };
      case "wires":
        // Wire collision box hangs in the air, requiring slide
        return { width: 2.5, height: 0.4, depth: 0.2, yOffset: 1.35 };
      default:
        return { width: 1.0, height: 1.0, depth: 1.0, yOffset: 0.5 };
    }
  };

  // Set absolute position on activation/change to prevent React render resetting position.z
  const xPos = lane * 2.5;
  useEffect(() => {
    if (meshRef.current) {
      if (active) {
        meshRef.current.position.set(xPos, 0, zStart);
      } else {
        meshRef.current.position.set(xPos, -1000, -1000);
      }
    }
  }, [active, xPos, zStart]);

  useFrame((state, delta) => {
    if (gameState !== "PLAYING" || !active) return;

    if (meshRef.current) {
      const dt = Math.min(delta, 0.1);
      // Scroll the obstacle along the road towards +Z
      // Relative speed = global speed (road scroll) + obstacle self speed (against player)
      meshRef.current.position.z += (globalSpeed + selfSpeed) * dt;

      // Collision check with Player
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

        const obsSize = getObstacleSize(type);

        const oX = meshRef.current.position.x;
        const oY = meshRef.current.position.y;
        const oZ = meshRef.current.position.z;

        const overlapX = Math.abs(pX - oX) < (pWidth + obsSize.width) / 2;
        const overlapY =
          Math.abs(pY + pHeight / 2 - (oY + obsSize.yOffset)) <
          (pHeight + obsSize.height) / 2;
        const overlapZ = Math.abs(pZ - oZ) < (pDepth + obsSize.depth) / 2;

        if (overlapX && overlapY && overlapZ) {
          // Ngăn ngừa race condition: bỏ qua va chạm rác từ ván cũ khi vừa chơi lại
          const lastStartTime = useGameStore.getState().lastStartTime || 0;
          if (Date.now() - lastStartTime < 150) {
            return;
          }

          const crashY = oY + obsSize.yOffset;

          // Collision detected!
          if (shield > 0) {
            // Play shield break sound
            playSFX("shield_break");
            // Trigger crash particles
            window.dispatchEvent(
              new CustomEvent("game-effect", {
                detail: { type: "crash", position: [oX, crashY, oZ] },
              }),
            );
            // Shield protects: deactivate shield and destroy obstacle
            activatePowerUp("shield", 0);
            onDestroy(id);
          } else {
            // Play crash sound
            playSFX("crash");
            // Trigger crash particles
            window.dispatchEvent(
              new CustomEvent("game-effect", {
                detail: { type: "crash", position: [oX, crashY, oZ] },
              }),
            );
            // No shield: game over!
            endGame();
          }
          return;
        }
      }

      // Cull obstacle once it passes far behind the player (z > 10)
      if (meshRef.current.position.z > 10) {
        onDestroy(id);
      }
    }
  });

  return (
    <group
      ref={meshRef}
      visible={active}
      name={active ? "obstacle" : "inactive_obstacle"}
    >
      {type === "motorbike_static" && (
        <MotorbikeModel isDynamic={false} color="#dc2626" />
      )}
      {type === "motorbike_dynamic" && (
        <MotorbikeModel isDynamic={true} color="#2563eb" />
      )}
      {type === "bus_static" && <BusModel isDynamic={false} />}
      {type === "bus_dynamic" && <BusModel isDynamic={true} />}
      {type === "street_cart" && <StreetCartModel />}
      {type === "construction_barrier" && <BarrierModel />}
      {type === "wires" && <HangingWiresModel />}
    </group>
  );
}

// ==========================================
// 3. OBSTACLE MANAGER / SPAWNER COMPONENT
// ==========================================
const POOL_SIZE = 15;

export default function ObstacleManager() {
  const initialPool = Array.from({ length: POOL_SIZE }, (_, i) => ({
    id: i,
    active: false,
    type: "motorbike_static",
    lane: 0,
    z: -1000,
  }));

  const [obstaclePool, setObstaclePool] = useState(initialPool);
  const gameState = useGameStore((state) => state.gameState);
  const speed = useGameStore((state) => state.speed);

  // Distance tracking
  const distanceAccumulator = useRef(0);
  const nextSpawnDistance = useRef(15); // Spawn first obstacle early

  // Reset obstacles list when game restarts
  useEffect(() => {
    if (gameState === "PLAYING") {
      setObstaclePool(initialPool);
      distanceAccumulator.current = 0;
      nextSpawnDistance.current = 15; // first spawn after running 15 meters
    }
  }, [gameState]);

  const handleDestroyObstacle = (id) => {
    setObstaclePool((prev) => {
      const idx = prev.findIndex((obs) => obs.id === id);
      if (idx === -1) return prev;
      const nextPool = [...prev];
      nextPool[idx] = {
        ...nextPool[idx],
        active: false,
        z: -1000,
      };
      return nextPool;
    });
  };

  useFrame((state, delta) => {
    if (gameState !== "PLAYING") return;

    const dt = Math.min(delta, 0.1);
    distanceAccumulator.current += speed * dt;

    // Check if it's time to spawn a new obstacle group
    if (distanceAccumulator.current >= nextSpawnDistance.current) {
      distanceAccumulator.current = 0;

      // Set random interval for the next spawn (spacing between obstacles)
      const speedFactor = speed / 15; // ranges from 1.0 to ~2.3
      const minSpacing = 18 * speedFactor;
      const maxSpacing = 32 * speedFactor;
      nextSpawnDistance.current = THREE.MathUtils.randFloat(
        minSpacing,
        maxSpacing,
      );

      // Spawn pattern selector
      spawnRandomObstaclePattern();
    }
  });

  const spawnRandomObstaclePattern = () => {
    const r = Math.random();
    const spawnZ = -120; // Spawn far in the distance

    const pickType = () => {
      const typeRand = Math.random();
      if (typeRand < 0.2) return "motorbike_static";
      if (typeRand < 0.35) return "motorbike_dynamic";
      if (typeRand < 0.45) return "bus_static";
      if (typeRand < 0.55) return "bus_dynamic";
      if (typeRand < 0.7) return "street_cart";
      if (typeRand < 0.85) return "construction_barrier";
      return "wires";
    };

    // Ensure we don't block all three lanes!
    if (r < 0.4) {
      // Pattern A: Single obstacle in a random lane
      const lane = THREE.MathUtils.randInt(-1, 1);
      const type = pickType();
      addObstacle(type, lane, spawnZ);
    } else if (r < 0.75) {
      // Pattern B: Double obstacles in two lanes (leaves one open)
      const emptyLane = THREE.MathUtils.randInt(-1, 1);
      const lanesToBlock = [-1, 0, 1].filter((l) => l !== emptyLane);

      lanesToBlock.forEach((lane) => {
        let type = pickType();
        if (type.startsWith("bus")) {
          type =
            Math.random() < 0.5 ? "motorbike_static" : "construction_barrier";
        }
        addObstacle(type, lane, spawnZ);
      });
    } else {
      // Pattern C: Slalom / Staggered obstacles (very classic runner feel)
      const order =
        THREE.MathUtils.randInt(0, 1) === 0 ? [-1, 0, 1] : [1, 0, -1];
      order.forEach((lane, idx) => {
        const staggeredZ = spawnZ - idx * 16;
        let type = pickType();
        if (type.startsWith("bus")) {
          type = "motorbike_dynamic";
        }
        addObstacle(type, lane, staggeredZ);
      });
    }
  };

  const addObstacle = (type, lane, z) => {
    setObstaclePool((prev) => {
      const idx = prev.findIndex((obs) => !obs.active);
      if (idx === -1) return prev; // pool full
      const nextPool = [...prev];
      nextPool[idx] = {
        ...nextPool[idx],
        active: true,
        type,
        lane,
        z,
      };
      return nextPool;
    });
  };

  return (
    <group name="obstaclesGroup">
      {obstaclePool.map((obs) => (
        <Obstacle
          key={obs.id}
          id={obs.id}
          active={obs.active}
          type={obs.type}
          lane={obs.lane}
          zStart={obs.z}
          onDestroy={handleDestroyObstacle}
        />
      ))}
    </group>
  );
}
