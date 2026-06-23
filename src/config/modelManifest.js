/**
 * modelManifest.js
 * 
 * Asset Manifest cho Phase 8: GLB Model Integration
 * 
 * Định nghĩa mapping giữa obstacle/collectible type và đường dẫn file .glb.
 * Khi path = null → component sẽ fallback về procedural geometry.
 * 
 * CÁC FILE .glb CÓ SẴN (public/assets/models/):
 *   - motorbike.glb   ✅
 *   - bus.glb         ✅
 *   - cafe_cup.glb    ✅
 *   - banana_tree.glb ✅
 *   - pine_tree.glb   ✅
 *
 * CÁC MODEL CHƯA CÓ FILE (giữ procedural):
 *   - shipper.glb     ❌ (Pending Asset)
 *   - barrier.glb     ❌ (Pending Asset)
 *   - street_cart.glb ❌ (Pending Asset)
 *   - powerups.glb    ❌ (Pending Asset)
 */
export const MODEL_MANIFEST = {
  // === OBSTACLES ===
  motorbike:   { path: '/assets/models/motorbike.glb',  hasFallback: true },
  bus:         { path: '/assets/models/bus.glb',         hasFallback: true },
  street_cart: { path: null,                             hasFallback: true }, // procedural
  barrier:     { path: null,                             hasFallback: true }, // procedural
  wires:       { path: null,                             hasFallback: true }, // procedural

  // === COLLECTIBLES & POWER-UPS ===
  cafe_cup:    { path: null,                             hasFallback: true }, // procedural
  shield:      { path: null,                             hasFallback: true }, // procedural
  magnet:      { path: null,                             hasFallback: true }, // procedural
  multiplier:  { path: null,                             hasFallback: true }, // procedural

  // === ENVIRONMENT / DECORATIONS ===
  banana_tree: { path: '/assets/models/banana_tree.glb', hasFallback: false },
  coconut_tree: { path: '/assets/models/coconut_tree.glb', hasFallback: false },

  // === PLAYER (Pending Asset) ===
  shipper:     { path: null,                             hasFallback: true }, // procedural tạm
};

/**
 * Danh sách tất cả paths cần preload khi khởi động app.
 * Chỉ bao gồm các path thực tế (không null).
 */
export const PRELOAD_PATHS = Object.values(MODEL_MANIFEST)
  .map((m) => m.path)
  .filter(Boolean);
