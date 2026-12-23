import React, { Component, Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, useAnimations, useGLTF } from "@react-three/drei";

/**
 * Reuses `robot-expressive.glb` (MIT, Gokulraj Templates:
 * 06-saas-modern/nextjs-animated-components/public/models/robot-expressive.glb)
 * and `lobby.hdr` (Apache-2.0, 01-awwwards-clones/fizzi-3d-soda/public/hdr/lobby.hdr).
 */
function ExpressiveRobot() {
  const group = useRef();
  const { scene, animations } = useGLTF("/models/robot-expressive.glb");
  const { actions, names } = useAnimations(animations, group);

  useEffect(() => {
    const preferred =
      actions["Idle"] || actions["Wave"] || (names.length > 0 ? actions[names[0]] : null);
    if (preferred) {
      preferred.reset().fadeIn(0.4).play();
    }
    return () => {
      if (preferred) preferred.fadeOut(0.2);
    };
  }, [actions, names]);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();
    const targetY = -0.35 + state.pointer.x * 0.45 + Math.sin(t * 0.4) * 0.12;
    const targetX = state.pointer.y * 0.12;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.05;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.05;
  });

  return (
    <group ref={group} position={[2.15, -1.5, 0]} scale={0.72}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload("/models/robot-expressive.glb");

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          aria-hidden="true"
          className="w-full h-full flex items-center justify-end pr-12 opacity-20 pointer-events-none select-none"
        >
          <span className="font-serif italic text-[18rem] leading-none text-[#393632]">AI</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function RobotStage() {
  return (
    <CanvasErrorBoundary>
      <div className="w-full h-full" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.4, 7.2], fov: 36, near: 0.1, far: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 5]} intensity={1.4} color="#fff7eb" />
          <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#cfa355" />
          <Suspense fallback={null}>
            <Float speed={1.1} rotationIntensity={0.18} floatIntensity={0.45}>
              <ExpressiveRobot />
            </Float>
            <Environment files="/hdr/lobby.hdr" environmentIntensity={0.55}>
              <Lightformer form="circle" intensity={2} position={[0, 5, 4]} scale={8} />
              <Lightformer form="rect" intensity={1.5} position={[-6, 2, 2]} scale={[6, 6, 1]} />
            </Environment>
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
