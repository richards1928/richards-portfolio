"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import IdentityCard3D from "@/components/IdentityCard3D";
import { useMouseParallax } from "@/hooks/useMouseParallax";

export default function Hero() {
  const [hydTime, setHydTime] = useState("");
  const [isFirstLoad, setIsFirstLoad] = useState(false);
  const [heroRef, mouseCoords] = useMouseParallax<HTMLElement>();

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

  // First-load intro tracking so it doesn't replay annoyingly on internal navigation
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasSeen = sessionStorage.getItem("richards_has_seen_intro");
      if (!hasSeen) {
        const timer = setTimeout(() => {
          setIsFirstLoad(true);
          sessionStorage.setItem("richards_has_seen_intro", "1");
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Richards Dakarapu Introduction"
      className="relative min-h-[92vh] lg:min-h-screen flex flex-col justify-between pt-24 sm:pt-32 pb-8 sm:pb-12 px-4 min-[390px]:px-6 sm:px-8 max-w-7xl mx-auto z-10 overflow-x-clip"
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

      {/* Main Asymmetric Hero Exhibition Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center my-auto">
        {/* =========================================================================
            LEFT COLUMN: Editorial Narrative, Masked Typography, and CTAs (7 Cols)
            ========================================================================= */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          {/* Location & Time Badge with Burgundy Accent */}
          <div
            className={`flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono tracking-widest text-[#6E655B] uppercase ${
              isFirstLoad ? "animate-slide-up-1" : ""
            }`}
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFCF7] border border-[#DDD4C8] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#722F42] animate-pulse" />
              <span className="font-semibold text-[#29251F]">HYDERABAD, INDIA</span>
              <span className="text-[#DDD4C8]">·</span>
              <span className="text-[#722F42] font-semibold">{hydTime || "IST"}</span>
            </div>
            <div className="hidden min-[420px]:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFCF7]/80 border border-[#DDD4C8] text-[11px] text-[#6E655B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#722F42]" />
              <span>Available for select projects</span>
            </div>
          </div>

          {/* Masked Editorial Headline */}
          <div className="space-y-2">
            {/* Name Line with Masked Calligraphic Accent */}
            <div className="overflow-hidden">
              <div
                className={`flex flex-wrap items-baseline gap-x-3 text-4xl min-[390px]:text-5xl sm:text-6xl md:text-7xl lg:text-[4.75rem] font-normal text-[#29251F] leading-[1.04] tracking-tight ${
                  isFirstLoad ? "animate-word-reveal" : ""
                }`}
              >
                <span className="font-serif">Hello, I&apos;m</span>
                <span className="font-script text-5xl min-[390px]:text-6xl sm:text-7xl md:text-8xl lg:text-[5.75rem] text-[#722F42] font-normal drop-shadow-xs">
                  Richards
                </span>
                <span className="font-serif">Dakarapu</span>
              </div>
            </div>

            {/* Professional Designation Line with Staggered Entrance */}
            <div className="overflow-hidden">
              <p
                className={`font-mono text-xs sm:text-sm uppercase tracking-widest text-[#722F42] font-semibold pt-1 ${
                  isFirstLoad ? "animate-slide-up-2" : ""
                }`}
              >
                Creative Engineer &amp; Full-Stack Developer
              </p>
            </div>

            {/* Core Capability Statement: digital experiences, websites, full-stack applications & interactive systems */}
            <div className="pt-2">
              <h2
                className={`font-serif text-2xl sm:text-3xl md:text-4xl text-[#29251F] font-normal leading-[1.18] tracking-tight ${
                  isFirstLoad ? "animate-slide-up-3" : ""
                }`}
              >
                Building digital experiences, websites, full-stack applications{" "}
                <span className="italic text-[#722F42]">&amp; interactive systems</span>.
              </h2>
            </div>
          </div>

          {/* Supporting Manifesto Description */}
          <p
            className={`font-sans text-base sm:text-lg text-[#6E655B] font-light leading-relaxed max-w-xl ${
              isFirstLoad ? "animate-slide-up-4" : ""
            }`}
          >
            I design and build tactile, motion-led digital platforms and distributed architectures for brands, studios, and founders that care how things feel, not only how they look.
          </p>

          {/* Primary & Secondary Action Controls */}
          <div
            className={`flex flex-wrap items-center gap-4 pt-2 ${
              isFirstLoad ? "animate-slide-up-4" : ""
            }`}
          >
            {/* Explore My Work CTA */}
            <Link
              href="#work"
              className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#29251F] text-[#FFFCF7] text-xs font-sans uppercase tracking-wider hover:bg-[#722F42] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[48px]"
            >
              <span className="font-medium">Explore My Work</span>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform">
                ↓
              </span>
            </Link>

            {/* Let's Connect CTA */}
            <Link
              href="#contact"
              className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-xs font-sans uppercase tracking-wider text-[#29251F] hover:border-[#722F42] hover:text-[#722F42] hover:bg-[#F5F0E8] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[48px]"
            >
              <span>Let&apos;s Connect</span>
              <span className="w-4 h-4 rounded-full bg-[#EAE2D6] flex items-center justify-center text-[10px] text-[#29251F] group-hover:bg-[#722F42] group-hover:text-[#FFFCF7] group-hover:translate-x-0.5 transition-all">
                →
              </span>
            </Link>
          </div>

          {/* Quick Academic & Verified Client Credentials */}
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-sans text-[#6E655B]">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#722F42]" />
              <span className="text-[#29251F] font-medium">B.Tech CSM</span>
              <span>· CGPA 8.56 / 10</span>
            </div>
            <span className="text-[#DDD4C8]">·</span>
            <div>
              <span className="text-[#29251F] font-medium">3 Deployed Client Platforms</span>
            </div>
          </div>
        </div>

        {/* =========================================================================
            RIGHT COLUMN: Interactive 3D Identity Card & Floating Badges (5 Cols)
            ========================================================================= */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center py-6 lg:py-0">
          {/* Floating Technical Labels Orbiting the Card (Desktop only) */}
          <div
            className="hidden xl:flex items-center gap-2 absolute -top-2 -left-6 px-3.5 py-1.5 rounded-full bg-[#FFFCF7]/95 border border-[#DDD4C8] text-[11px] font-mono text-[#29251F] shadow-sm animate-label-float-1 z-30"
          >
            <span className="w-2 h-2 rounded-full bg-[#722F42]" />
            <span>Next.js &amp; React 19</span>
          </div>

          <div
            className="hidden xl:flex items-center gap-2 absolute top-1/4 -right-10 px-3.5 py-1.5 rounded-full bg-[#FFFCF7]/95 border border-[#DDD4C8] text-[11px] font-mono text-[#29251F] shadow-sm animate-label-float-2 z-30"
          >
            <span className="w-2 h-2 rounded-full bg-[#722F42]" />
            <span>Three.js &amp; 3D WebGL</span>
          </div>

          <div
            className="hidden xl:flex items-center gap-2 absolute bottom-8 -left-8 px-3.5 py-1.5 rounded-full bg-[#FFFCF7]/95 border border-[#DDD4C8] text-[11px] font-mono text-[#29251F] shadow-sm animate-label-float-3 z-30"
          >
            <span className="w-2 h-2 rounded-full bg-[#722F42]" />
            <span>PostgreSQL &amp; APIs</span>
          </div>

          <div
            className="hidden xl:flex items-center gap-2 absolute -bottom-4 right-4 px-3.5 py-1.5 rounded-full bg-[#FFFCF7]/95 border border-[#DDD4C8] text-[11px] font-mono text-[#29251F] shadow-sm animate-label-float-1 z-30"
          >
            <span className="w-2 h-2 rounded-full bg-[#722F42]" />
            <span>Design Systems &amp; UX</span>
          </div>

          {/* The Genuinely Interactive 3D Identity Card with Entrance Animation */}
          <div className={isFirstLoad ? "animate-card-enter w-full flex justify-center" : "w-full flex justify-center"}>
            <IdentityCard3D showLanyard={true} />
          </div>
        </div>
      </div>

      {/* Bottom Architectural Scroll Cue */}
      <div className="pt-6 flex items-center justify-between border-t border-[#DDD4C8]/60 text-[11px] font-mono tracking-widest text-[#6E655B] uppercase">
        <div className="flex items-center gap-2">
          <span>SCROLL TO EXPLORE SELECTED WORKS</span>
          <span className="inline-block animate-bounce text-[#722F42]">↓</span>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <span className="w-1.5 h-1.5 rounded-full bg-[#722F42]" />
          <span>CINEMATIC INTERACTIVE DIGITAL STUDIO</span>
        </div>
      </div>
    </section>
  );
}
