import React, { useRef, Suspense, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Box, Sphere, Torus, Cylinder } from '@react-three/drei';
import { motion } from 'framer-motion';

// Different 3D shapes based on category
const ProductShape = ({ category, color }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.5;
    }
  });

  const shapeProps = {
    ref: meshRef,
    castShadow: true,
  };

  const material = (
    <meshStandardMaterial
      color={color || '#fbbf24'}
      metalness={0.8}
      roughness={0.2}
      envMapIntensity={1}
    />
  );

  switch (category) {
    case 'Electronics':
      return (
        <Box args={[1.5, 1, 0.1]} {...shapeProps}>
          {material}
        </Box>
      );
    case 'Jewelry':
      return (
        <Torus args={[0.8, 0.25, 16, 100]} {...shapeProps}>
          {material}
        </Torus>
      );
    case 'Art':
      return (
        <Box args={[1.2, 1.6, 0.05]} {...shapeProps}>
          <meshStandardMaterial color={color || '#fbbf24'} metalness={0.4} roughness={0.6} />
        </Box>
      );
    case 'Vehicles':
      return (
        <Cylinder args={[0.5, 0.6, 1.4, 8]} {...shapeProps}>
          {material}
        </Cylinder>
      );
    default:
      return (
        <Sphere args={[0.8, 32, 32]} {...shapeProps}>
          {material}
        </Sphere>
      );
  }
};

const Scene = ({ category }) => {
  const colors = {
    Electronics: '#60a5fa',
    Jewelry: '#fbbf24',
    Art: '#a78bfa',
    Collectibles: '#34d399',
    Fashion: '#f472b6',
    Vehicles: '#94a3b8',
    'Real Estate': '#fb923c',
    Other: '#fbbf24',
  };

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#fbbf24" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#7c3aed" />
      <spotLight position={[0, 10, 0]} intensity={0.8} angle={0.3} penumbra={0.1} castShadow />

      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <ProductShape category={category} color={colors[category]} />
      </Float>

      <OrbitControls
        enableZoom={true}
        enablePan={false}
        minDistance={2}
        maxDistance={6}
        autoRotate
        autoRotateSpeed={2}
      />

      <Environment preset="city" />
    </>
  );
};

const ThreeViewer = ({ category = 'Other', className = '' }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <div className="glass rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <div className="w-2 h-2 rounded-full bg-green-500" />
          </div>
          <span className="text-xs text-white/40 font-mono">3D Preview — {category}</span>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-white/40 hover:text-white/80 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
        </div>

        {/* Canvas */}
        <div className={`transition-all duration-300 ${isFullscreen ? 'h-96' : 'h-52'}`}>
          <Canvas
            camera={{ position: [0, 0, 4], fov: 45 }}
            style={{ background: 'transparent' }}
            gl={{ antialias: true, alpha: true }}
            shadows
          >
            <Suspense fallback={null}>
              <Scene category={category} />
            </Suspense>
          </Canvas>
        </div>

        {/* Instructions */}
        <div className="px-4 py-2 border-t border-white/5">
          <p className="text-xs text-white/30 text-center">
            🖱️ Drag to rotate • Scroll to zoom
          </p>
        </div>
      </div>
    </div>
  );
};

export default ThreeViewer;
