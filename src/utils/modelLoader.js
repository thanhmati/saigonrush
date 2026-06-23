/**
 * modelLoader.js
 * 
 * GLB Model Loader Utility for Phase 8: GLB Model Integration
 * 
 * Cung cấp hook `useClonedGLTF` để load và clone GLTF model an toàn 
 * cho hệ thống Object Pool. Mỗi instance trong pool cần một clone Three.js
 * độc lập để tránh xung đột ref và transform.
 */
import { useGLTF } from '@react-three/drei';
import { useMemo } from 'react';

/**
 * Hook load và clone GLTF model an toàn cho Object Pooling.
 * 
 * Lý do cần clone: khi Object Pool reuse một slot, cần đảm bảo mỗi 
 * render instance có scene graph riêng biệt. Nếu dùng chung 1 scene object,
 * việc gán position/rotation/ref lên instance này sẽ ảnh hưởng tất cả.
 * 
 * @param {string} path - Đường dẫn tuyệt đối đến file .glb (ví dụ: '/assets/models/motorbike.glb')
 * @returns {{ clone: THREE.Group, animations: THREE.AnimationClip[] }}
 */
export function useClonedGLTF(path) {
  const { scene, animations } = useGLTF(path);

  const clone = useMemo(() => {
    const cloned = scene.clone(true);

    // Bật castShadow/receiveShadow cho tất cả mesh trong clone
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        // Đảm bảo material không bị share giữa các instance
        if (child.material) {
          child.material = child.material.clone();
        }
      }
    });

    return cloned;
  }, [scene]);

  return { clone, animations };
}
