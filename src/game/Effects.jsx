import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const MAX_PARTICLES = 500;

// Shaders for rendering high-performance round particles
const vertexShader = `
  attribute float size;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Size attenuation: particles shrink when further from camera
    gl_PointSize = size * (250.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  void main() {
    // Generate a circular shape
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = dot(coord, coord);
    if (dist > 0.25) discard; // cull outside of radius 0.5
    
    // Soft glow fade near edge
    float alpha = 1.0 - (dist * 4.0);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export default function Effects() {
  const pointsRef = useRef();
  const geometryRef = useRef();

  // Preallocate arrays for GPU buffers
  const positionsAttr = useRef(new Float32Array(MAX_PARTICLES * 3));
  const colorsAttr = useRef(new Float32Array(MAX_PARTICLES * 3));
  const sizesAttr = useRef(new Float32Array(MAX_PARTICLES));

  // Particle tracking metadata (CPU side)
  const particles = useRef(
    Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      color: new THREE.Color(),
      size: 0,
      life: 0,
      decay: 0,
      type: 'coffee' // 'coffee', 'powerup', 'dust', 'crash'
    }))
  );

  // Initialize all positions out of sight
  useEffect(() => {
    const pos = positionsAttr.current;
    const sz = sizesAttr.current;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = -1000;
      pos[i * 3 + 2] = 0;
      sz[i] = 0;
    }
  }, []);

  const spawnParticles = (type, position, count) => {
    let spawned = 0;
    const array = particles.current;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (spawned >= count) break;
      if (!array[i].active) {
        array[i].active = true;
        array[i].type = type;
        array[i].position.set(position[0], position[1], position[2]);
        array[i].life = 1.0;

        // Visual properties based on type
        if (type === 'coffee') {
          // Warm gold chiptune color (H: 35-50, S: 90-100%, L: 55-65%)
          array[i].color.setHSL(0.1 + Math.random() * 0.04, 0.95, 0.6);
          array[i].size = 0.35 + Math.random() * 0.35;
          array[i].decay = 1.6 + Math.random() * 0.8; // lives ~0.4 - 0.6s
          
          // Upward fountain spray
          array[i].velocity.set(
            (Math.random() - 0.5) * 3.5,
            3.0 + Math.random() * 4.0,
            (Math.random() - 0.5) * 3.5
          );
        } 
        else if (type === 'powerup') {
          // Bright magenta/orange/cyan neon colors
          const hues = [0.06, 0.38, 0.78]; // Orange, Green, Purple
          const chosenHue = hues[Math.floor(Math.random() * hues.length)];
          array[i].color.setHSL(chosenHue, 1.0, 0.65);
          array[i].size = 0.45 + Math.random() * 0.45;
          array[i].decay = 1.0 + Math.random() * 0.5; // lives ~0.7 - 1.0s

          // Explode outwards radially (spherical coordinates)
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos((Math.random() * 2) - 1);
          const speed = 2.5 + Math.random() * 3.5;
          array[i].velocity.set(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.sin(phi) * Math.sin(theta) * speed + 1.2, // slight upward gravity resistance
            Math.cos(phi) * speed
          );
        } 
        else if (type === 'dust') {
          // Slide smoke: light warm gray
          array[i].color.setRGB(0.55, 0.52, 0.48);
          array[i].size = 0.5 + Math.random() * 0.4;
          array[i].decay = 2.0 + Math.random() * 0.8; // lives ~0.3 - 0.5s

          // Drifts upward and backwards relative to shipper
          array[i].velocity.set(
            (Math.random() - 0.5) * 1.5,
            0.6 + Math.random() * 0.8,
            2.5 + Math.random() * 2.0 // backward drift
          );
        } 
        else if (type === 'crash') {
          // Debris explosion: bright orange flame sparks and dark gray fragments
          if (Math.random() < 0.6) {
            array[i].color.setHSL(0.02 + Math.random() * 0.04, 1.0, 0.6); // Flame
          } else {
            array[i].color.setRGB(0.2, 0.2, 0.2); // Dark smoke
          }
          array[i].size = 0.3 + Math.random() * 0.5;
          array[i].decay = 0.9 + Math.random() * 0.5; // lives ~0.7 - 1.1s

          // Heavy high-velocity spray in all directions
          array[i].velocity.set(
            (Math.random() - 0.5) * 9.0,
            2.0 + Math.random() * 7.0,
            (Math.random() - 0.5) * 9.0
          );
        }

        spawned++;
      }
    }
  };

  // Register window custom event listener
  useEffect(() => {
    const handleEffectEvent = (e) => {
      const { type, position } = e.detail;
      let count = 10;
      if (type === 'coffee') count = 12;
      else if (type === 'powerup') count = 22;
      else if (type === 'dust') count = 3;
      else if (type === 'crash') count = 45;

      spawnParticles(type, position, count);
    };

    window.addEventListener('game-effect', handleEffectEvent);
    return () => window.removeEventListener('game-effect', handleEffectEvent);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const array = particles.current;
    const pos = positionsAttr.current;
    const col = colorsAttr.current;
    const sz = sizesAttr.current;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = array[i];
      if (p.active) {
        // Move particle
        p.position.x += p.velocity.x * dt;
        p.position.y += p.velocity.y * dt;
        p.position.z += p.velocity.z * dt;

        // Apply physics
        if (p.type === 'coffee' || p.type === 'crash' || p.type === 'powerup') {
          p.velocity.y -= 9.8 * dt; // Gravity
        } else if (p.type === 'dust') {
          // Slow down dust by air resistance
          p.velocity.x *= 0.90;
          p.velocity.y *= 0.90;
          p.velocity.z *= 0.90;
        }

        // Decay lifetime
        p.life -= p.decay * dt;

        if (p.life <= 0) {
          p.active = false;
          // Hide particle below ground
          pos[i * 3] = 0;
          pos[i * 3 + 1] = -1000;
          pos[i * 3 + 2] = 0;
          sz[i] = 0;
        } else {
          // Update attribute buffers
          pos[i * 3] = p.position.x;
          pos[i * 3 + 1] = p.position.y;
          pos[i * 3 + 2] = p.position.z;

          // Fade colors over life
          col[i * 3] = p.color.r * p.life;
          col[i * 3 + 1] = p.color.g * p.life;
          col[i * 3 + 2] = p.color.b * p.life;

          // Shrink sizes over life
          sz[i] = p.size * p.life;
        }
      } else {
        // Make sure inactive particles stay out of sight
        pos[i * 3] = 0;
        pos[i * 3 + 1] = -1000;
        pos[i * 3 + 2] = 0;
        sz[i] = 0;
      }
    }

    // Flag buffer attributes for GPU refresh
    if (geometryRef.current) {
      geometryRef.current.attributes.position.needsUpdate = true;
      geometryRef.current.attributes.color.needsUpdate = true;
      geometryRef.current.attributes.size.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute
          attach="attributes-position"
          args={[positionsAttr.current, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colorsAttr.current, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizesAttr.current, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        vertexColors
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
