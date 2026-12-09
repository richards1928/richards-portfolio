"use client";

import { useEffect, useRef, useState } from "react";

interface RichardsSignatureProps {
  variant?: "hero" | "footer";
  className?: string;
}

export default function RichardsSignature({
  variant = "hero",
  className = "",
}: RichardsSignatureProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [drawState, setDrawState] = useState<"idle" | "drawing" | "drawn">("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storageKey = `signature:drawn:v1:${variant}`;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alreadyDrawn = false;
    try {
      alreadyDrawn = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      alreadyDrawn = false;
    }

    if (reduced || alreadyDrawn) {
      const t = setTimeout(() => setDrawState("drawn"), 0);
      return () => clearTimeout(t);
    }

    const triggerDraw = () => {
      setDrawState("drawing");
      try {
        window.sessionStorage.setItem(storageKey, "1");
      } catch {
        // ignore storage errors
      }
    };

    // Hero signature draws immediately on first load
    if (variant === "hero") {
      const t = setTimeout(triggerDraw, 60);
      return () => clearTimeout(t);
    }

    // Footer signature draws once when scrolled into view
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerDraw();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [variant]);

  const isHero = variant === "hero";
  const strokeClass =
    drawState === "drawing"
      ? "animate-signature-draw"
      : drawState === "drawn"
      ? "signature-drawn"
      : "signature-hidden";

  return (
    <span
      ref={containerRef}
      data-testid={`richards-signature-${variant}`}
      data-draw-state={drawState}
      className={`relative inline-flex items-baseline align-baseline select-none ${className}`}
    >
      <span className="sr-only">Richards</span>
      <svg
        viewBox="0 0 360 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={isHero ? { filter: "var(--signature-glow)" } : undefined}
        className={
          isHero
            ? "h-[1.22em] w-auto overflow-visible -mb-[0.17em] -mx-[0.03em]"
            : "h-12 sm:h-14 w-auto overflow-visible"
        }
      >
        {/* Calligraphic fountain-pen path for "Richards" */}
        <path
          d="M 24 88 C 30 62, 42 28, 52 16 C 36 22, 22 30, 18 38 C 16 44, 24 44, 34 38 C 48 28, 66 16, 76 22 C 84 27, 74 44, 54 52 C 44 56, 38 56, 46 56 C 58 56, 66 74, 76 80 C 84 85, 94 74, 100 62 C 103 56, 105 52, 103 58 C 99 68, 97 78, 103 80 C 110 82, 118 70, 125 60 C 132 52, 140 50, 142 54 C 136 52, 127 56, 123 66 C 120 74, 124 81, 134 80 C 145 78, 155 62, 166 36 C 172 22, 176 14, 173 22 C 166 40, 156 66, 152 80 C 158 66, 168 54, 176 55 C 182 56, 178 72, 184 78 C 190 83, 200 72, 207 60 C 214 52, 223 51, 226 57 C 221 51, 210 55, 206 66 C 203 75, 208 81, 216 78 C 223 75, 228 65, 232 56 C 229 66, 227 77, 234 79 C 241 81, 249 69, 255 56 C 258 51, 263 51, 264 56 C 261 56, 258 62, 257 68 C 256 76, 261 81, 269 78 C 277 75, 285 64, 291 55 C 296 50, 304 51, 306 57 C 301 51, 290 55, 286 66 C 283 75, 288 81, 296 77 C 306 72, 315 44, 324 18 C 327 11, 323 19, 316 42 C 310 62, 306 76, 313 79 C 320 82, 330 70, 338 58 C 343 52, 349 54, 347 61 C 345 68, 337 72, 335 77 C 334 81, 342 82, 352 74"
          pathLength={1}
          stroke="var(--signature-stroke)"
          strokeWidth={isHero ? "5.4" : "4.2"}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={strokeClass}
        />

        {/* Fountain-pen dot over the "i" */}
        <path
          d="M 106 39 C 107 38, 109 38, 109 40"
          pathLength={1}
          stroke="var(--signature-stroke)"
          strokeWidth={isHero ? "6.0" : "4.8"}
          strokeLinecap="round"
          style={drawState === "drawing" ? { animationDelay: "0.95s" } : undefined}
          className={
            drawState === "drawing"
              ? "animate-signature-dot"
              : drawState === "drawn"
              ? "signature-drawn"
              : "signature-hidden"
          }
        />

        {/* Delicate fountain-pen baseline flourish */}
        <path
          d="M 48 96 C 122 89, 232 88, 336 93"
          pathLength={1}
          stroke="var(--signature-flourish)"
          strokeWidth={isHero ? "2.4" : "2.1"}
          strokeLinecap="round"
          opacity="0.78"
          style={drawState === "drawing" ? { animationDelay: "1.02s" } : undefined}
          className={
            drawState === "drawing"
              ? "animate-signature-flourish"
              : drawState === "drawn"
              ? "signature-drawn"
              : "signature-hidden"
          }
        />
      </svg>
    </span>
  );
}
