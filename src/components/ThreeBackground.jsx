import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useMemo, Component } from 'react';
import * as THREE from 'three';

// Error boundary to prevent Three.js from crashing the whole app
class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      // Return a CSS-only fallback background when WebGL not available
      return (
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at 30% 50%, rgba(124,58,237,0.15) 0%, transparent 70%), radial-gradient(ellipse at 70% 30%, rgba(6,182,212,0.1) 0%, transparent 70%)',
          zIndex: 0,
        }} />
      );
    }
    return this.props.children;
  }
}

// Floating particles
const Particles = ({ count = 200 }) => {
  const mesh = useRef();
  
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color1 = new THREE.Color('#7c3aed');
    const color2 = new THREE.Color('#06b6d4');
    const color3 = new THREE.Color('#ec4899');
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      
      const r = Math.random();
      const c = r < 0.5 ? color1 : r < 0.8 ? color2 : color3;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.getElapsedTime() * 0.04;
      mesh.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.02) * 0.08;
    }
  });

  return (
    <points ref={mesh} geometry={geometry}>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
      />
    </points>
  );
};

// Torus knot
const TorusKnot = () => {
  const mesh = useRef();
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.x = state.clock.getElapsedTime() * 0.15;
      mesh.current.rotation.y = state.clock.getElapsedTime() * 0.10;
    }
  });
  return (
    <mesh ref={mesh} position={[-4.5, 0, -5]}>
      <torusKnotGeometry args={[2, 0.3, 128, 16, 3, 5]} />
      <meshStandardMaterial
        color="#7c3aed"
        emissive="#4c1d95"
        emissiveIntensity={0.5}
        wireframe
        transparent
        opacity={0.22}
      />
    </mesh>
  );
};

// Floating spheres
const FloatingSpheres = () => {
  const group = useRef();
  
  const spheres = useMemo(() => 
    Array.from({ length: 10 }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 10 - 3,
      ],
      scale: Math.random() * 0.22 + 0.07,
      speed: Math.random() * 0.6 + 0.25,
      offset: Math.random() * Math.PI * 2,
      color: ['#7c3aed', '#06b6d4', '#ec4899'][Math.floor(Math.random() * 3)],
    })), []
  );

  useFrame((state) => {
    if (group.current) {
      group.current.children.forEach((child, i) => {
        if (spheres[i]) {
          child.position.y = spheres[i].position[1] + 
            Math.sin(state.clock.getElapsedTime() * spheres[i].speed + spheres[i].offset) * 0.5;
        }
      });
    }
  });

  return (
    <group ref={group}>
      {spheres.map((s, i) => (
        <mesh key={i} position={s.position} scale={s.scale}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial
            color={s.color}
            emissive={s.color}
            emissiveIntensity={0.6}
            transparent
            opacity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
};

// Glowing ring
const GlowRing = () => {
  const mesh = useRef();
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.x = state.clock.getElapsedTime() * 0.08;
      mesh.current.rotation.z = state.clock.getElapsedTime() * 0.05;
    }
  });
  return (
    <mesh ref={mesh} position={[4, 1, -4]}>
      <torusGeometry args={[2.5, 0.07, 12, 80]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#0891b2"
        emissiveIntensity={1}
        transparent
        opacity={0.45}
      />
    </mesh>
  );
};

// Inner canvas component
const ThreeScene = () => (
  <Canvas
    camera={{ position: [0, 0, 9], fov: 70 }}
    style={{ background: 'transparent' }}
    gl={{ antialias: true, alpha: true, failIfMajorPerformanceCaveat: false }}
    dpr={[1, 1.5]}
    onCreated={({ gl }) => {
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }}
  >
    <ambientLight intensity={0.4} />
    <pointLight position={[5, 5, 5]} intensity={1.2} color="#7c3aed" />
    <pointLight position={[-5, -5, -5]} intensity={0.6} color="#06b6d4" />
    <pointLight position={[0, 5, 2]} intensity={0.3} color="#ec4899" />
    <Particles count={200} />
    <FloatingSpheres />
    <TorusKnot />
    <GlowRing />
  </Canvas>
);

const ThreeBackground = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 ${className}`} style={{ zIndex: 0 }}>
      <ThreeErrorBoundary>
        <ThreeScene />
      </ThreeErrorBoundary>
    </div>
  );
};

export default ThreeBackground;
