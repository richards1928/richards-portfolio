"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollProgressOptions {
  offset?: ["start end" | "start start", "end start" | "end end"];
}

export function useScrollProgress<T extends HTMLElement = HTMLElement>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  options: ScrollProgressOptions = {}
) {
  const ref = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = setTimeout(() => setProgress(1), 0);
      return () => clearTimeout(timer);
    }

    let ticking = false;

    const updateScroll = () => {
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Calculate progress from when element enters bottom of viewport to when it leaves top
      const totalDistance = windowHeight + rect.height;
      const currentPosition = windowHeight - rect.top;
      const rawProgress = currentPosition / totalDistance;
      const clamped = Math.max(0, Math.min(1, rawProgress));

      setProgress(clamped);
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return [ref, progress] as const;
}
