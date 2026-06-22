import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../store/useGameStore';
import Road from './Road';

export default function RoadManager() {
  const speed = useGameStore((state) => state.speed);

  // References to the 3 chunk groups
  const chunk0 = useRef();
  const chunk1 = useRef();
  const chunk2 = useRef();

  useFrame((state, delta) => {
    // Safety clamp delta to prevent giant displacements on lag spikes
    const dt = Math.min(delta, 0.1);
    const zIncrement = speed * dt;

    const chunks = [chunk0, chunk1, chunk2];
    chunks.forEach((chunkRef) => {
      if (chunkRef.current) {
        chunkRef.current.position.z += zIncrement;

        // Wrap around when the tile goes 40 units behind the player (z = 0)
        // Since each tile covers z from -20 to +20, once the center is > 40,
        // it is completely out of view (its trailing edge is at z = 20, behind the camera view)
        // Wrapping subtracts 120 (3 tiles * 40 units each) to place it seamlessly at the back of the queue
        if (chunkRef.current.position.z > 40) {
          chunkRef.current.position.z -= 120;
        }
      }
    });
  });

  return (
    <group>
      {/* Chunk 0 starts centered at z = 0 */}
      <group ref={chunk0} position={[0, 0, 0]}>
        <Road chunkIndex={0} />
      </group>

      {/* Chunk 1 starts centered at z = -40 */}
      <group ref={chunk1} position={[0, 0, -40]}>
        <Road chunkIndex={1} />
      </group>

      {/* Chunk 2 starts centered at z = -80 */}
      <group ref={chunk2} position={[0, 0, -80]}>
        <Road chunkIndex={2} />
      </group>
    </group>
  );
}
