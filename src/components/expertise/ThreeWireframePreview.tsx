"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useSitePreferences } from "@/context/SitePreferencesContext";

export default function ThreeWireframePreview() {
  const hostRef = useRef<HTMLDivElement>(null);
  const { theme } = useSitePreferences();
  const isDark = theme === "dark";

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = host.clientWidth || 300;
    const height = host.clientHeight || 130;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 3.4;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const geo = new THREE.IcosahedronGeometry(1.05, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0xe299ab : 0x722f42,
      wireframe: true,
    });
    const mesh = new THREE.Mesh(geo, wireMat);
    scene.add(mesh);

    const innerGeo = new THREE.OctahedronGeometry(0.56, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0xf5efe6 : 0xa66b78,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId: number | null = null;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduced) {
        mesh.rotation.y += dt * 0.75;
        mesh.rotation.x += dt * 0.35;
        innerMesh.rotation.y -= dt * 1.1;
      } else {
        mesh.rotation.set(0.4, 0.6, 0);
      }
      renderer.render(scene, camera);
      if (!reduced) {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate(last);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      geo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [isDark]);

  return (
    <div
      data-testid="specimen-threejs"
      className="relative w-full h-full rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-canvas)]"
    >
      <div ref={hostRef} className="w-full h-full" />
      <span className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[var(--surface-card)]/95 border border-[var(--border-subtle)] text-[var(--accent-primary)] text-xs font-mono">
        IcosahedronGeometry
      </span>
    </div>
  );
}
