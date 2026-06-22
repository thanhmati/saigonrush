import React from 'react';

export default function Lights() {
  return (
    <>
      {/* Warm ambient light representing general Saigon daylight */}
      <ambientLight intensity={1.2} color="#fff8e7" />

      {/* Directional light acting as the sun, casting shadows on the road and player */}
      <directionalLight
        castShadow
        position={[8, 15, 5]}
        intensity={1.8}
        color="#ffffff"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0005}
      />
      
      {/* Soft fill light from the opposite direction to prevent harsh black shadows */}
      <directionalLight
        position={[-8, 5, -5]}
        intensity={0.4}
        color="#a5c4ec"
      />
    </>
  );
}
