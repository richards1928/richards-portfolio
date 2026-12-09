"use client";

import { useEffect, useRef, useState } from "react";

interface TrailPoint {
  x: number;
  y: number;
  alpha: number;
}

export default function InkCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const coarse = window.matchMedia("(pointer: coarse)");
    const noHover = window.matchMedia("(hover: none)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const checkEnabled = () => {
      const ok = !coarse.matches && !noHover.matches && !reduced.matches;
      setEnabled(ok);
      return ok;
    };

    const t = setTimeout(checkEnabled, 0);
    coarse.addEventListener("change", checkEnabled);
    noHover.addEventListener("change", checkEnabled);
    reduced.addEventListener("change", checkEnabled);

    return () => {
      clearTimeout(t);
      coarse.removeEventListener("change", checkEnabled);
      noHover.removeEventListener("change", checkEnabled);
      reduced.removeEventListener("change", checkEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const dot = dotRef.current;
    const canvas = canvasRef.current;
    if (!dot || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let isInteractive = false;
    let rafId: number | null = null;
    const trail: TrailPoint[] = [];

    const renderLoop = () => {
      curX += (targetX - curX) * 0.28;
      curY += (targetY - curY) * 0.28;

      if (dot) {
        dot.style.opacity = visible ? "1" : "0";
        dot.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        dot.dataset.mode = isInteractive ? "ring" : "dot";
      }

      // Draw short fading burgundy ink trail when hovering serif headings
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].alpha -= 0.045;
        if (trail[i].alpha <= 0) {
          trail.splice(i, 1);
        }
      }

      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(114, 47, 66, ${(p1.alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, p1.alpha * 2.6);
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      const settled =
        Math.abs(targetX - curX) < 0.2 &&
        Math.abs(targetY - curY) < 0.2 &&
        trail.length === 0;

      if (!settled) {
        rafId = requestAnimationFrame(renderLoop);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null) rafId = requestAnimationFrame(renderLoop);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
      }

      const el = e.target as HTMLElement | null;
      isInteractive = Boolean(
        el?.closest("a, button, [role='tab'], input, select, textarea, label")
      );

      // Leave a short fading ink trail over serif headings (h1, h2, h3)
      const overSerifHeading = Boolean(el?.closest("h1, h2, h3"));
      if (overSerifHeading) {
        trail.push({ x: e.clientX, y: e.clientY, alpha: 0.95 });
        if (trail.length > 14) trail.shift();
      }

      ensureLoop();
    };

    const onMouseLeave = () => {
      visible = false;
      isInteractive = false;
      ensureLoop();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });
    window.addEventListener("resize", resize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", resize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        data-testid="ink-cursor-trail"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70]"
      />
      <div
        ref={dotRef}
        data-testid="ink-cursor-dot"
        data-mode="dot"
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="ink-cursor-indicator pointer-events-none fixed top-0 left-0 z-[75]"
      />
    </>
  );
}
