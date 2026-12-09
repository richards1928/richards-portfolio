"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import IdentityCard3D from "@/components/IdentityCard3D";
import RichardsSignature from "@/components/RichardsSignature";
import { useMouseParallax } from "@/hooks/useMouseParallax";
import type { GitHubContributionData } from "@/lib/githubContributions";

const HeroBadge3D = dynamic(() => import("@/components/HeroBadge3D"), {
  ssr: false,
});

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

export default function Hero({ githubGraph }: { githubGraph?: GitHubContributionData }) {
  const [hydTime, setHydTime] = useState("");
  const [heroRef, mouseCoords] = useMouseParallax<HTMLElement>();
  const [mount3D, setMount3D] = useState(false);
  const [hero3DReady, setHero3DReady] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [isBadgeDocked, setIsBadgeDocked] = useState(false);

  // Lazy-mount the 3D physics hero badge ONLY on >= 1024px, non-reduced-motion, WebGL-capable browsers after first paint
  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const evaluateEligibility = () => {
      const eligible =
        window.innerWidth >= 1024 && !motionMq.matches && hasWebGLSupport();
      if (!eligible) {
        setMount3D(false);
        setHero3DReady(false);
      } else {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => setMount3D(true), 160);
      }
    };

    evaluateEligibility();
    window.addEventListener("resize", evaluateEligibility, { passive: true });
    motionMq.addEventListener("change", evaluateEligibility);
    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      window.removeEventListener("resize", evaluateEligibility);
      motionMq.removeEventListener("change", evaluateEligibility);
    };
  }, []);

  // Pause 3D WebGL frameloop & Rapier physics whenever the hero scrolls off-screen
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        setHeroInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [heroRef]);

  const handle3DReady = useCallback(() => {
    setHero3DReady(true);
  }, []);

  const show3DInHero = mount3D && hero3DReady && !isBadgeDocked;

  // Live Hyderabad IST Clock
  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        setHydTime(formatter.format(now));
      } catch {
        const now = new Date();
        setHydTime(now.toTimeString().slice(0, 8));
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Richards Dakarapu Introduction"
      className="relative w-full min-h-[100svh] lg:h-[100svh] lg:min-h-[680px] flex flex-col justify-between pt-24 lg:pt-[88px] pb-5 lg:pb-6 z-30 overflow-x-clip"
    >
      {/* Subtle Burgundy Ambient Lighting with Continuous Drift & Subtle Mouse Parallax */}
      <div
        style={{
          transform: `translate3d(${mouseCoords.x * 18}px, ${mouseCoords.y * 18}px, 0)`,
          transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className="hidden sm:block glow-orb-burgundy animate-ambient-slow top-10 right-1/4 -z-10"
        aria-hidden="true"
      />
      <div
        style={{
          transform: `translate3d(${mouseCoords.x * -14}px, ${mouseCoords.y * -14}px, 0)`,
          transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className="hidden sm:block glow-orb-burgundy-soft animate-ambient-medium top-1/3 right-10 -z-10"
        aria-hidden="true"
      />
      <div
        style={{
          transform: `translate3d(${mouseCoords.x * 12}px, ${mouseCoords.y * 12}px, 0)`,
          transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className="hidden sm:block glow-orb-burgundy-deep animate-ambient-fast bottom-20 left-10 -z-10"
        aria-hidden="true"
      />

      {/* Inner Max-Width Container */}
      <div className="w-full max-w-7xl mx-auto px-4 min-[390px]:px-6 lg:px-6 xl:px-8 flex-1 flex flex-col justify-between">
        {/* Main Asymmetric Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_636px] xl:grid-cols-[minmax(0,1fr)_660px] gap-8 lg:gap-4 xl:gap-10 items-center my-auto">
          {/* =========================================================================
              LEFT COLUMN: Location/Clock, H1, Single Tagline, CTAs, and Inline Stats
              ========================================================================= */}
          <div className="space-y-5 xl:space-y-6">
            {/* Location & Time Badge */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase animate-slide-up-1">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)] animate-pulse" aria-hidden="true" />
                <span className="font-semibold text-[var(--ink-primary)]">HYDERABAD, INDIA</span>
                <span className="text-[var(--ink-secondary)]" aria-hidden="true">·</span>
                <span
                  suppressHydrationWarning
                  aria-label={hydTime ? `Hyderabad local time ${hydTime} IST` : "Hyderabad local time"}
                  className="inline-flex items-center justify-center w-[64px] h-[16px] leading-none text-[var(--accent-primary)] font-semibold tabular-nums tracking-normal"
                >
                  {hydTime}
                </span>
              </div>
              <div className="hidden min-[420px]:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface-card)]/85 border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
                <span>Available for select projects</span>
              </div>
            </div>

            {/* H1 Headline + Single Concise Tagline */}
            <div className="space-y-4">
              <div className="overflow-visible">
                <h1 className="flex flex-wrap items-baseline gap-x-3 text-4xl min-[390px]:text-5xl sm:text-6xl lg:text-[3.75rem] xl:text-[4.6rem] font-normal text-[var(--ink-primary)] leading-[1.04] tracking-tight animate-word-reveal">
                  <span className="font-serif">Hello, I&apos;m</span>
                  <RichardsSignature variant="hero" />
                  <span className="font-serif">Dakarapu</span>
                </h1>
              </div>

              <p className="font-sans text-base sm:text-lg xl:text-[1.15rem] text-[var(--ink-secondary)] font-normal leading-relaxed max-w-xl animate-slide-up-2">
                Creative engineer building websites, full-stack apps and interactive 3D for brands and founders.
              </p>
            </div>

            {/* Primary & Secondary Action Controls */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1 animate-slide-up-3">
              <Link
                href="#work"
                data-testid="hero-cta-work"
                className="group inline-flex items-center gap-3 px-6 sm:px-7 py-3.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-sans uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
              >
                <span className="font-medium">Explore My Work</span>
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform"
                >
                  ↓
                </span>
              </Link>

              <Link
                href="#contact"
                data-testid="hero-cta-contact"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-sans uppercase tracking-wider text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:bg-[var(--surface-canvas)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
              >
                <span>Let&apos;s Connect</span>
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full bg-[var(--surface-secondary)] flex items-center justify-center text-xs text-[var(--ink-primary)] group-hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] group-hover:text-[#FFFCF7] group-hover:translate-x-0.5 transition-all"
                >
                  →
                </span>
              </Link>
            </div>

            {/* Three Small Inline Stats — Visible Above the Fold at 1366x768 */}
            <div
              data-testid="hero-stats"
              className="pt-4 border-t border-[var(--border-subtle)]/75 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-[var(--ink-secondary)] animate-slide-up-4"
            >
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] font-medium whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
                <span>3 client platforms shipped</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
                <span>Next.js · Three.js · PostgreSQL</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#564E46] shrink-0" aria-hidden="true" />
                <span>Based in Hyderabad</span>
              </span>
            </div>
          </div>

          {/* =========================================================================
              RIGHT COLUMN: Interactive 3D Identity Card + 4 Non-Overlapping Safe-Slot Chips
              ========================================================================= */}
          <div className="relative flex flex-col items-center justify-center py-4 lg:py-0 lg:pr-4 xl:pr-0">
            {/* Fixed-dimension Hero slot preserves exact layout when the single badge docks on >= 1024px */}
            <div className="relative inline-flex flex-col items-center w-[295px] min-[380px]:w-[310px] sm:w-[320px] min-h-[536px] sm:min-h-[552px]">
              {/* LEFT SAFE SLOTS (Hidden below 1024px) */}
              <div
                data-testid="hero-chip-1"
                className="hidden lg:flex items-center gap-1.5 absolute top-[24%] right-[calc(100%+8px)] xl:right-[calc(100%+16px)] px-2 xl:px-3 py-1.5 rounded-full bg-[var(--surface-card)]/95 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] shadow-sm whitespace-nowrap animate-label-float-1 z-30 pointer-events-none"
              >
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
                <span>Next.js &amp; React 19</span>
              </div>

              <div
                data-testid="hero-chip-2"
                className="hidden lg:flex items-center gap-1.5 absolute bottom-[14%] right-[calc(100%+8px)] xl:right-[calc(100%+16px)] px-2 xl:px-3 py-1.5 rounded-full bg-[var(--surface-card)]/95 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] shadow-sm whitespace-nowrap animate-label-float-3 z-30 pointer-events-none"
              >
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
                <span>PostgreSQL &amp; APIs</span>
              </div>

              {/* RIGHT SAFE SLOTS (Hidden below 1024px) */}
              <div
                data-testid="hero-chip-3"
                className="hidden lg:flex items-center gap-1.5 absolute top-[30%] left-[calc(100%+8px)] xl:left-[calc(100%+16px)] px-2 xl:px-3 py-1.5 rounded-full bg-[var(--surface-card)]/95 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] shadow-sm whitespace-nowrap animate-label-float-2 z-30 pointer-events-none"
              >
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
                <span>Three.js &amp; 3D WebGL</span>
              </div>

              <div
                data-testid="hero-chip-4"
                className="hidden lg:flex items-center gap-1.5 absolute bottom-[20%] left-[calc(100%+8px)] xl:left-[calc(100%+16px)] px-2 xl:px-3 py-1.5 rounded-full bg-[var(--surface-card)]/95 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] shadow-sm whitespace-nowrap animate-label-float-4 z-30 pointer-events-none"
              >
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
                <span>Design Systems &amp; UX</span>
              </div>

              {/* Desktop (>= 1024px, non-reduced-motion) Real 3D Physics Lanyard Badge Overlay */}
              {mount3D && (
                <div
                  aria-hidden={!show3DInHero}
                  className={`hidden lg:block absolute -top-[88px] left-1/2 -translate-x-1/2 w-[520px] h-[720px] z-20 transition-opacity duration-350 ${
                    show3DInHero ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <HeroBadge3D
                    isVisible={heroInView && !isBadgeDocked}
                    githubGraph={githubGraph}
                    onReady={handle3DReady}
                  />
                </div>
              )}

              {/* The Single Persistent Interactive 2D Identity Badge (fallback for mobile/reduced-motion/loading + docked right-rail badge) */}
              <IdentityCard3D
                showLanyard={true}
                priority
                enableDocking
                githubGraph={githubGraph}
                hideWhenInHero={show3DInHero}
                onDockChange={setIsBadgeDocked}
              />
            </div>
          </div>
        </div>

        {/* Bottom Architectural Scroll Cue */}
        <div className="pt-3.5 flex items-center justify-between border-t border-[var(--border-subtle)]/60 text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase shrink-0">
          <div className="flex items-center gap-2">
            <span>Scroll to explore work</span>
            <span className="inline-block animate-bounce text-[var(--accent-primary)]" aria-hidden="true">↓</span>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
            <span>Hyderabad, India</span>
          </div>
        </div>
      </div>
    </section>
  );
}
