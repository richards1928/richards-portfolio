"use client";

import { useEffect, useRef, useState } from "react";

export function useMouseParallax<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Disable on mobile/touch devices or if reduced motion is requested
    const isTouch = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 1024;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || prefersReducedMotion) return;

    const el = ref.current;
    if (!el) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animId: number | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = x * 2; // Range [-1, 1]
      targetY = y * 2; // Range [-1, 1]
    };

    const handleMouseLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const loop = () => {
      // Smooth lerp damping (0.08)
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      setCoords({
        x: Math.round(currentX * 1000) / 1000,
        y: Math.round(currentY * 1000) / 1000,
      });

      animId = requestAnimationFrame(loop);
    };

    el.addEventListener("mousemove", handleMouseMove, { passive: true });
    el.addEventListener("mouseleave", handleMouseLeave);
    animId = requestAnimationFrame(loop);

    return () => {
      el.removeEventListener("mousemove", handleMouseMove);
      el.removeEventListener("mouseleave", handleMouseLeave);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  return [ref, coords] as const;
}

