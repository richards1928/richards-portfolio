"use client";

import { useEffect, useRef } from "react";

export default function ScrollProgressBar() {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId: number | null = null;

    const updateProgress = () => {
      frameId = null;
      const el = fillRef.current;
      if (!el) return;

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      el.style.transform = `scaleY(${ratio})`;
    };

    const onScrollOrResize = () => {
      if (frameId === null) {
        frameId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      data-testid="scroll-progress-track"
      aria-hidden="true"
      className="fixed top-0 right-0 bottom-0 w-[3px] bg-[var(--accent-fill)]/15 z-50 pointer-events-none"
    >
      <div
        ref={fillRef}
        data-testid="scroll-progress-fill"
        style={{ transform: "scaleY(0)" }}
        className="w-full h-full origin-top bg-[var(--accent-fill)]"
      />
    </div>
  );
}
