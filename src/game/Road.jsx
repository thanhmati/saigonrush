import React, { useMemo, Suspense } from "react";
import { Text, useGLTF } from "@react-three/drei";
import * as THREE from "three";

// Preload cây trang trí GLB
useGLTF.preload("/assets/models/banana_tree.glb");
useGLTF.preload("/assets/models/coconut_tree.glb");

// Shop data generator based on chunk index to create variety
const getShophouses = (chunkIndex) => {
  const shopData = [
    // Chunk 0
    {
      left: [
        {
          name: "PHỞ NÓNG",
          color: "#991b1b",
          height: 4.4,
          width: 3.5,
          z: -13,
          signColor: "#ef4444",
        },
        {
          name: "TẠP HÓA ANH BA",
          color: "#0369a1",
          height: 3.4,
          width: 3.2,
          z: 0,
          signColor: "#38bdf8",
        },
        {
          name: "CƠM TẤM ĐÊM",
          color: "#166534",
          height: 4.8,
          width: 3.8,
          z: 13,
          signColor: "#4ade80",
        },
      ],
      right: [
        {
          name: "CÀ PHÊ SỮA ĐÁ",
          color: "#7c2d12",
          height: 4.0,
          width: 3.4,
          z: -11,
          signColor: "#fbbf24",
        },
        {
          name: "BÁNH MÌ SÀI GÒN",
          color: "#c2410c",
          height: 3.2,
          width: 3.2,
          z: 2,
          signColor: "#fb923c",
        },
        {
          name: "NƯỚC MÍA KHỔNG LỒ",
          color: "#3f6212",
          height: 3.6,
          width: 3.5,
          z: 14,
          signColor: "#a3e635",
        },
      ],
    },
    // Chunk 1
    {
      left: [
        {
          name: "HỦ TIẾU GÕ",
          color: "#9d174d",
          height: 3.6,
          width: 3.4,
          z: -14,
          signColor: "#f472b6",
        },
        {
          name: "CẮT TÓC NAM VỈA HÈ",
          color: "#3730a3",
          height: 3.8,
          width: 3.0,
          z: -1,
          signColor: "#818cf8",
        },
        {
          name: "BÚN RIÊU CUA",
          color: "#854d0e",
          height: 4.2,
          width: 3.6,
          z: 11,
          signColor: "#f59e0b",
        },
      ],
      right: [
        {
          name: "TRÀ ĐÁ 2K",
          color: "#0f766e",
          height: 3.2,
          width: 3.0,
          z: -13,
          signColor: "#2dd4bf",
        },
        {
          name: "SINH TỐ BƠ",
          color: "#b45309",
          height: 4.5,
          width: 3.6,
          z: 0,
          signColor: "#f97316",
        },
        {
          name: "SỬA XE MÁY ĐỘNG CƠ",
          color: "#374151",
          height: 3.0,
          width: 3.8,
          z: 13,
          signColor: "#9ca3af",
        },
      ],
    },
    // Chunk 2
    {
      left: [
        {
          name: "TIỆM THUỐC TÂY",
          color: "#065f46",
          height: 4.6,
          width: 3.8,
          z: -11,
          signColor: "#34d399",
        },
        {
          name: "BÁNH XÈO MIỀN TÂY",
          color: "#991b1b",
          height: 3.4,
          width: 3.4,
          z: 2,
          signColor: "#f87171",
        },
        {
          name: "BÁNH CUỐN NÓNG",
          color: "#5b21b6",
          height: 4.2,
          width: 3.6,
          z: 14,
          signColor: "#c084fc",
        },
      ],
      right: [
        {
          name: "TRÀ SỮA TRÂN CHÂU",
          color: "#86198f",
          height: 4.2,
          width: 3.4,
          z: -14,
          signColor: "#f0abfc",
        },
        {
          name: "BÚN CHẢ HÀ NỘI",
          color: "#1e3a8a",
          height: 3.8,
          width: 3.6,
          z: -2,
          signColor: "#60a5fa",
        },
        {
          name: "HOA QUẢ TƯƠI 10K",
          color: "#166534",
          height: 3.2,
          width: 3.2,
          z: 10,
          signColor: "#4ade80",
        },
      ],
    },
  ];

  return shopData[chunkIndex % 3];
};

// ==========================================
// TREE COMPONENTS (GLB + Procedural Fallback)
// ==========================================

/**
 * Procedural tree fallback - hiển thị khi GLB chưa tải xong.
 * Đây là cây hình nón đơn giản, không có collision logic.
 */
function ProceduralTree({ color = "#15803d" }) {
  return (
    <group>
      <mesh castShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh castShadow position={[0, 0.9, 0]}>
        <coneGeometry args={[0.42, 0.7, 5]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.25, 0]}>
        <coneGeometry args={[0.3, 0.5, 5]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Banana Tree từ banana_tree.glb.
 * Không có bất kỳ collision logic nào - chỉ là visual decoration.
 */
function BananaTreeGLB() {
  const { scene } = useGLTF("/assets/models/banana_tree.glb");

  const clone = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = false; // Cây không cần nhận shadow để tối ưu FPS
        if (child.material) child.material = child.material.clone();
      }
    });
    return cloned;
  }, [scene]);

  return (
    <primitive
      object={clone}
      // Tăng scale để cây chuối lớn hơn, nìn rõ hơn trong game world
      scale={[1.2, 1.2, 1.2]}
      position={[0, 0, 0]}
    />
  );
}

/**
 * Coconut Tree từ coconut_tree.glb.
 * Không có bất kỳ collision logic nào - chỉ là visual decoration.
 */
function CoconutTreeGLB() {
  const { scene } = useGLTF("/assets/models/coconut_tree.glb");

  const clone = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = false;
        if (child.material) child.material = child.material.clone();
      }
    });
    return cloned;
  }, [scene]);

  return (
    <primitive object={clone} scale={[0.15, 0.15, 0.15]} position={[0, 0, 0]} />
  );
}

export default function Road({ chunkIndex }) {
  const shops = getShophouses(chunkIndex);

  // Generate lane dash indicators
  const dashes = [-15, -5, 5, 15];

  return (
    <group>
      {/* --- ROAD SURFACE --- */}
      {/* Asphalt road */}
      <mesh receiveShadow position={[0, -0.01, 0]}>
        <boxGeometry args={[8.2, 0.02, 40]} />
        <meshStandardMaterial color="#111827" roughness={0.8} />
      </mesh>

      {/* Lane lines - Dash lines between Left & Center, Center & Right */}
      {dashes.map((zOffset, idx) => (
        <React.Fragment key={idx}>
          {/* Left-Center Divider */}
          <mesh position={[-1.25, 0.005, zOffset]}>
            <boxGeometry args={[0.08, 0.01, 3.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
          </mesh>
          {/* Center-Right Divider */}
          <mesh position={[1.25, 0.005, zOffset]}>
            <boxGeometry args={[0.08, 0.01, 3.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Yellow road boundary lines */}
      <mesh position={[-4.0, 0.005, 0]}>
        <boxGeometry args={[0.08, 0.01, 40]} />
        <meshStandardMaterial color="#eab308" roughness={0.9} />
      </mesh>
      <mesh position={[4.0, 0.005, 0]}>
        <boxGeometry args={[0.08, 0.01, 40]} />
        <meshStandardMaterial color="#eab308" roughness={0.9} />
      </mesh>

      {/* --- SIDEWALKS --- */}
      {/* Left Concrete Sidewalk */}
      <mesh receiveShadow position={[-5.8, 0.08, 0]}>
        <boxGeometry args={[3.4, 0.16, 40]} />
        <meshStandardMaterial color="#4b5563" roughness={0.9} />
      </mesh>

      {/* Right Concrete Sidewalk */}
      <mesh receiveShadow position={[5.8, 0.08, 0]}>
        <boxGeometry args={[3.4, 0.16, 40]} />
        <meshStandardMaterial color="#4b5563" roughness={0.9} />
      </mesh>

      {/* Curb borders (striped black and white tiles common in Vietnam) */}
      {/* Left side curb */}
      <group position={[-4.1, 0.08, 0]}>
        {Array.from({ length: 10 }).map((_, idx) => {
          const zPos = -18 + idx * 4;
          return (
            <React.Fragment key={idx}>
              {/* White segment */}
              <mesh position={[0, 0, zPos]}>
                <boxGeometry args={[0.2, 0.18, 2]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
              </mesh>
              {/* Black segment */}
              <mesh position={[0, 0, zPos + 2]}>
                <boxGeometry args={[0.2, 0.18, 2]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
            </React.Fragment>
          );
        })}
      </group>

      {/* Right side curb */}
      <group position={[4.1, 0.08, 0]}>
        {Array.from({ length: 10 }).map((_, idx) => {
          const zPos = -18 + idx * 4;
          return (
            <React.Fragment key={idx}>
              {/* White segment */}
              <mesh position={[0, 0, zPos]}>
                <boxGeometry args={[0.2, 0.18, 2]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
              </mesh>
              {/* Black segment */}
              <mesh position={[0, 0, zPos + 2]}>
                <boxGeometry args={[0.2, 0.18, 2]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
            </React.Fragment>
          );
        })}
      </group>

      {/* --- SAIGON SHOPHOUSES (LEFT SIDE) --- */}
      {shops.left.map((shop, idx) => {
        const xPos = -9.2; // Placed on the left sidewalk
        const halfHeight = shop.height / 2;
        return (
          <group key={idx} position={[xPos, 0.08, shop.z]}>
            {/* Shophouse Building Body */}
            <mesh castShadow receiveShadow position={[0, halfHeight, 0]}>
              <boxGeometry args={[3.4, shop.height, shop.width]} />
              <meshStandardMaterial color={shop.color} roughness={0.6} />
            </mesh>

            {/* Entrance Doorway (dark gray shop rolldoor or glass door) */}
            <mesh position={[1.71, 1.0, 0]}>
              <boxGeometry args={[0.02, 2.0, shop.width * 0.75]} />
              <meshStandardMaterial
                color="#1e293b"
                roughness={0.7}
                metalness={0.4}
              />
            </mesh>

            {/* Balcony Railing (Nhà ống detail) */}
            {shop.height > 4 && (
              <mesh castShadow position={[1.8, 2.6, 0]}>
                <boxGeometry args={[0.2, 0.8, shop.width * 0.85]} />
                <meshStandardMaterial
                  color="#475569"
                  metalness={0.8}
                  transparent
                  opacity={0.7}
                />
              </mesh>
            )}

            {/* Awning / Metal canopy over the door */}
            <mesh castShadow position={[2.0, 2.1, 0]} rotation={[0.15, 0, 0]}>
              <boxGeometry args={[0.8, 0.05, shop.width * 0.9]} />
              <meshStandardMaterial color="#374151" roughness={0.7} />
            </mesh>

            {/* Shop Signboard (Horizontal banner) */}
            <group position={[1.74, shop.height - 0.5, 0]}>
              {/* Backboard */}
              <mesh castShadow>
                <boxGeometry args={[0.06, 0.6, shop.width * 0.85]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
              {/* Glowing Neon Sign */}
              <mesh position={[0.04, 0, 0]}>
                <boxGeometry args={[0.01, 0.52, shop.width * 0.81]} />
                <meshStandardMaterial
                  color={shop.signColor}
                  emissive={shop.signColor}
                  emissiveIntensity={0.6}
                />
              </mesh>
              {/* shop name text */}
              <Text
                position={[0.06, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                fontSize={0.28}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
              >
                {shop.name}
              </Text>
            </group>
          </group>
        );
      })}

      {/* --- SAIGON SHOPHOUSES (RIGHT SIDE) --- */}
      {shops.right.map((shop, idx) => {
        const xPos = 9.2; // Placed on the right sidewalk
        const halfHeight = shop.height / 2;
        return (
          <group key={idx} position={[xPos, 0.08, shop.z]}>
            {/* Shophouse Building Body */}
            <mesh castShadow receiveShadow position={[0, halfHeight, 0]}>
              <boxGeometry args={[3.4, shop.height, shop.width]} />
              <meshStandardMaterial color={shop.color} roughness={0.6} />
            </mesh>

            {/* Entrance Doorway */}
            <mesh position={[-1.71, 1.0, 0]}>
              <boxGeometry args={[0.02, 2.0, shop.width * 0.75]} />
              <meshStandardMaterial
                color="#1e293b"
                roughness={0.7}
                metalness={0.4}
              />
            </mesh>

            {/* Awning */}
            <mesh castShadow position={[-2.0, 2.1, 0]} rotation={[-0.15, 0, 0]}>
              <boxGeometry args={[0.8, 0.05, shop.width * 0.9]} />
              <meshStandardMaterial color="#374151" roughness={0.7} />
            </mesh>

            {/* Shop Signboard (Horizontal banner) */}
            <group position={[-1.74, shop.height - 0.5, 0]}>
              {/* Backboard */}
              <mesh castShadow>
                <boxGeometry args={[0.06, 0.6, shop.width * 0.85]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
              {/* Glowing Neon Sign */}
              <mesh position={[-0.04, 0, 0]}>
                <boxGeometry args={[0.01, 0.52, shop.width * 0.81]} />
                <meshStandardMaterial
                  color={shop.signColor}
                  emissive={shop.signColor}
                  emissiveIntensity={0.6}
                />
              </mesh>
              {/* Shop name text */}
              <Text
                position={[-0.06, 0, 0]}
                rotation={[0, -Math.PI / 2, 0]}
                fontSize={0.28}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
              >
                {shop.name}
              </Text>
            </group>
          </group>
        );
      })}

      {/* --- POWER POLES & SUSPENDED MESSY WIRES --- */}
      {/* Left side power poles */}
      <group position={[-4.2, 0.08, 0]}>
        {/* Pole 1 */}
        <group position={[0, 0, -12]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 4.8, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          {/* Crossbars */}
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.05]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {/* Wire insulators (small white boxes on top) */}
          <mesh position={[-0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>

        {/* Pole 2 */}
        <group position={[0, 0, 12]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 4.8, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          {/* Crossbars */}
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.05]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[-0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>

        {/* Messy Power Wires running between the two poles in this chunk */}
        {/* Wire 1 */}
        <mesh position={[-0.3, 4.46, 0]}>
          <boxGeometry args={[0.012, 0.012, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        {/* Wire 2 */}
        <mesh position={[0.3, 4.46, 0]}>
          <boxGeometry args={[0.012, 0.012, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        {/* Extra drooping wire simulating classic Saigon messy bundle */}
        <mesh position={[0, 4.25, 0]} rotation={[0.01, 0, 0]}>
          <boxGeometry args={[0.016, 0.016, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      </group>

      {/* Right side power poles */}
      <group position={[4.2, 0.08, 0]}>
        {/* Pole 1 */}
        <group position={[0, 0, -10]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 4.8, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          {/* Crossbar */}
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.05]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[-0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>

        {/* Pole 2 */}
        <group position={[0, 0, 10]}>
          <mesh castShadow position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 4.8, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          {/* Crossbars */}
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[0.8, 0.05, 0.05]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[-0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.3, 4.5, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>

        {/* Wires */}
        <mesh position={[-0.3, 4.46, 0]}>
          <boxGeometry args={[0.012, 0.012, 20]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        <mesh position={[0.3, 4.46, 0]}>
          <boxGeometry args={[0.012, 0.012, 20]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      </group>

      {/* --- STREET LIGHT (attached to one pole for ambient Saigon street vibe) --- */}
      {/* Attached to Left Pole at z = 12 */}
      <group position={[-4.2, 4.18, 12]}>
        {/* Metal arm sticking out */}
        <mesh castShadow position={[0.4, 0, 0]}>
          <boxGeometry args={[0.8, 0.04, 0.04]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
        {/* Light Bulb casing */}
        <mesh castShadow position={[0.8, -0.05, 0]}>
          <boxGeometry args={[0.2, 0.1, 0.14]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        {/* Glowing bulb */}
        <mesh position={[0.8, -0.1, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fde047"
            emissiveIntensity={1.8}
          />
        </mesh>
        {/* Actual point light casting warm light downward */}
        <pointLight
          position={[0.8, -0.2, 0]}
          intensity={0.8}
          distance={10}
          color="#fef08a"
          castShadow
          shadow-bias={-0.001}
        />
      </group>

      {/* --- GREENERY / TREES ON SIDEWALKS (GLB models với procedural fallback) --- */}

      {/* Left Sidewalk Trees - Banana Trees (y=0.16 = mặt vỉa hè) */}
      <group position={[-5.2, 0.16, -6]}>
        <Suspense fallback={<ProceduralTree color="#15803d" />}>
          <BananaTreeGLB />
        </Suspense>
      </group>
      <group position={[-5.2, 0.16, 6]}>
        <Suspense fallback={<ProceduralTree color="#166534" />}>
          <BananaTreeGLB />
        </Suspense>
      </group>

      {/* Right Sidewalk Trees - Coconut Trees (y=0.16 = mặt vỉa hè) */}
      <group position={[5.2, 0.16, -5]}>
        <Suspense fallback={<ProceduralTree color="#166534" />}>
          <CoconutTreeGLB />
        </Suspense>
      </group>
      <group position={[5.2, 0.16, 7]}>
        <Suspense fallback={<ProceduralTree color="#15803d" />}>
          <CoconutTreeGLB />
        </Suspense>
      </group>
    </group>
  );
}
