import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshTransmissionMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function BotanicalFruit({
  position,
  color,
  leafColor = '#55A95B',
  scale = 1,
  speed = 1.4,
  withLeaf = true,
}: {
  position: [number, number, number];
  color: string;
  leafColor?: string;
  scale?: number;
  speed?: number;
  withLeaf?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.004 * speed;
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.08;
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      position[0] + state.pointer.x * 0.35,
      0.04
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      position[1] + state.pointer.y * 0.28,
      0.04
    );
  });

  return (
    <Float speed={speed} rotationIntensity={0.45} floatIntensity={1.15}>
      <group ref={groupRef} position={position} scale={scale}>
        <mesh>
          <sphereGeometry args={[1, 56, 56]} />
          <MeshDistortMaterial
            color={color}
            roughness={0.18}
            metalness={0.08}
            clearcoat={0.85}
            clearcoatRoughness={0.15}
            distort={0.16}
            speed={1.5}
          />
        </mesh>
        {withLeaf && (
          <mesh position={[0.25, 1.05, 0]} rotation={[0.2, 0, -0.45]} scale={[0.45, 0.16, 0.22]}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color={leafColor} roughness={0.35} />
          </mesh>
        )}
      </group>
    </Float>
  );
}

function GlassDewDrop({ position, scale = 0.35 }: { position: [number, number, number]; scale?: number }) {
  return (
    <Float speed={2.2} floatIntensity={1.5}>
      <mesh position={position} scale={scale}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshTransmissionMaterial
          thickness={0.6}
          roughness={0.05}
          transmission={0.92}
          ior={1.33}
          chromaticAberration={0.04}
          color="#C7E86B"
        />
      </mesh>
    </Float>
  );
}

export function HeroScene3D() {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-85">
      <Canvas camera={{ position: [0, 0, 8.5], fov: 42 }} dpr={[1, 1.75]}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[6, 8, 5]} intensity={1.6} color="#FFF9EF" />
        <pointLight position={[-6, -4, 4]} intensity={0.9} color="#C7E86B" />
        <pointLight position={[4, -2, 3]} intensity={0.7} color="#FFB703" />

        {/* Citrus / Mango */}
        <BotanicalFruit position={[3.8, 1.4, -1.2]} color="#FB8500" scale={0.72} speed={1.3} />
        {/* Lime */}
        <BotanicalFruit position={[-3.9, -1.1, -1.6]} color="#C7E86B" leafColor="#123D2A" scale={0.52} speed={1.7} />
        {/* Strawberry / Berry */}
        <BotanicalFruit position={[2.6, -1.9, -0.8]} color="#E63946" scale={0.44} speed={1.9} />
        {/* Golden Mango */}
        <BotanicalFruit position={[-2.9, 1.9, -2.2]} color="#FFB703" scale={0.58} speed={1.2} />
        {/* Blueberry */}
        <BotanicalFruit position={[0.4, 2.5, -2.8]} color="#3A0CA3" scale={0.32} speed={2.1} withLeaf={false} />

        <GlassDewDrop position={[1.4, 1.9, -0.5]} scale={0.28} />
        <GlassDewDrop position={[-1.5, -1.7, -0.6]} scale={0.24} />

        <Sparkles count={55} scale={11} size={2.4} speed={0.35} color="#C7E86B" opacity={0.5} />
      </Canvas>
    </div>
  );
}
