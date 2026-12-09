"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { useSitePreferences } from "@/context/SitePreferencesContext";

interface Magnus3DDemoProps {
  isVisible: boolean;
  onReady?: () => void;
}

function ExecutiveDeskScene({
  isVisible,
  isDark,
  reducedMotion,
  dragRotationYRef,
  dragRotationXRef,
  isDraggingRef,
  onReady,
}: {
  isVisible: boolean;
  isDark: boolean;
  reducedMotion: boolean;
  dragRotationYRef: React.MutableRefObject<number>;
  dragRotationXRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
  onReady?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [model, setModel] = useState<THREE.Group | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      "/models/magnus-executive-desk.glb",
      (gltf) => {
        if (cancelled) return;
        gltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        setModel(gltf.scene);
        onReady?.();
      },
      undefined,
      () => {
        if (!cancelled) onReady?.();
      }
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [onReady]);

  useFrame((_, delta) => {
    if (!groupRef.current || !isVisible) return;
    const dt = Math.min(delta, 0.05);
    if (!isDraggingRef.current && !reducedMotion) {
      dragRotationYRef.current += dt * 0.28;
    }
    groupRef.current.rotation.y += (dragRotationYRef.current - groupRef.current.rotation.y) * Math.min(1, dt * 10);
    groupRef.current.rotation.x += (dragRotationXRef.current - groupRef.current.rotation.x) * Math.min(1, dt * 10);
  });

  return (
    <>
      {/* Soft Warm Studio Lighting (adapts to Day / Night Shift) */}
      <color attach="background" args={[isDark ? "#22181C" : "#EFE8DC"]} />
      <hemisphereLight args={[isDark ? "#F5EFE6" : "#FFFCF7", isDark ? "#3D262F" : "#C8B9A6", isDark ? 1.05 : 1.15]} />
      <directionalLight
        position={[3.6, 5.2, 4.2]}
        intensity={1.75}
        color="#FFF5E4"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight position={[-3.4, 2.8, -2.6]} intensity={0.65} color="#D8A7B1" />

      <group ref={groupRef} position={[0, -0.58, 0.15]}>
        {model && <primitive object={model} />}
      </group>

      {/* Soft Studio Floor Shadow Receiver */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
    </>
  );
}

export default function Magnus3DDemo({ isVisible, onReady }: Magnus3DDemoProps) {
  const { theme } = useSitePreferences();
  const [loaded, setLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dragRotationYRef = useRef(-0.48);
  const dragRotationXRef = useRef(0.14);
  const isDraggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    const t = setTimeout(sync, 0);
    mq.addEventListener("change", sync);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", sync);
    };
  }, []);

  const handleReady = () => {
    setLoaded(true);
    onReady?.();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    dragRotationYRef.current += dx * 0.012;
    dragRotationXRef.current = Math.max(-0.25, Math.min(0.45, dragRotationXRef.current + dy * 0.008));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div
      data-testid="demo-magnus"
      data-loaded={loaded ? "true" : "false"}
      data-paused={isVisible ? "false" : "true"}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={(e) => e.stopPropagation()}
      style={{ touchAction: "none" }}
      className={`absolute inset-0 z-20 cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        frameloop={isVisible ? "always" : "never"}
        camera={{ position: [0.35, 1.35, 3.35], fov: 36 }}
        gl={{ antialias: true, powerPreference: "low-power" }}
      >
        <ExecutiveDeskScene
          isVisible={isVisible}
          isDark={theme === "dark"}
          reducedMotion={reducedMotion}
          dragRotationYRef={dragRotationYRef}
          dragRotationXRef={dragRotationXRef}
          isDraggingRef={isDraggingRef}
          onReady={handleReady}
        />
      </Canvas>

      {/* Studio 3D Hint Pill */}
      <div className="pointer-events-none absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#29251F]/90 text-[#FFFCF7] border border-[#A66B78]/40 text-xs font-mono uppercase tracking-wider shadow-sm">
        Drag to orbit 3D suite
      </div>
    </div>
  );
}
