"use client";

import { useInView } from "@/hooks/useInView";
import IdentityCard3D from "@/components/IdentityCard3D";

interface Pillar {
  num: string;
  title: string;
  role: string;
  description: string;
}

export default function AboutSection() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.15 });
  const [identityRef, identityInView] = useInView<HTMLDivElement>({ threshold: 0.15 });
  const [pillarsRef, pillarsInView] = useInView<HTMLDivElement>({ threshold: 0.15 });

  const pillars: Pillar[] = [
    {
      num: "01",
      title: "Creative Developer",
      role: "Motion & Tactile Interfaces",
      description:
        "Obsessed with typography, rhythm, and tactile micro-interactions. Treating digital interfaces like living editorial publications where every serif, margin, and easing curve guides human attention with elegance and purpose.",
    },
    {
      num: "02",
      title: "Full-Stack Engineer",
      role: "Distributed APIs & Systems",
      description:
        "Building end-to-end architectures from relational schemas to client bundles. Leveraging Next.js App Router, TypeScript, and PostgreSQL to create fast, type-safe, and deterministic applications.",
    },
    {
      num: "03",
      title: "Business Builder",
      role: "Venture & Commercial Impact",
      description:
        "Co-founder at KADAK CODE. Partnering directly with founders and enterprises to engineer revenue-generating software, verified through commercial client platforms in production.",
    },
  ];

  return (
    <section
      id="about"
      aria-label="About Richards Dakarapu and Identity Check"
      className="relative py-24 sm:py-36 px-4 min-[390px]:px-6 sm:px-8 max-w-7xl mx-auto scroll-mt-20 z-10 overflow-x-clip"
    >
      <div className="space-y-20 sm:space-y-28">
        {/* Section Header */}
        <div
          ref={headerRef}
          className={`pb-8 border-b border-[#DDD4C8] space-y-6 transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest text-[#78716A] uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#722F42]" />
              <span className="font-medium text-[#1D1B18]">01 / IDENTITY &amp; CREDENTIALS</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-[#FFFCF7] border border-[#DDD4C8] text-[11px] text-[#1D1B18]">
              SECURITY PASS VERIFIED · 2026
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#1D1B18] font-normal leading-[1.08] tracking-tight">
                Crafting digital experiences with{" "}
                <span className="italic font-normal text-[#722F42]">depth</span>, precision, and soul.
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base sm:text-lg text-[#6E655B] font-light leading-relaxed">
                Operating at the intersection of design direction and full-stack software engineering.
              </p>
            </div>
          </div>
        </div>

        {/* Reference-Inspired "IDENTITY CHECK" Inspection Frame */}
        <div
          ref={identityRef}
          className={`transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            identityInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative rounded-3xl bg-[#FFFCF7] border border-[#DDD4C8] p-6 sm:p-10 lg:p-12 shadow-tactile-card">
            {/* Corner Decorative Tech Marks */}
            <div className="absolute top-4 left-6 text-[10px] font-mono tracking-widest text-[#78716A] uppercase flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#722F42] animate-pulse" />
              <span>IDENTITY CHECK // HYD-2026</span>
            </div>
            <div className="absolute top-4 right-6 text-[10px] font-mono tracking-widest text-[#78716A] uppercase">
              PASS STATUS: VERIFIED
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-8">
              {/* Left Column: Suspended Badge */}
              <div className="lg:col-span-5 flex justify-center items-center">
                <IdentityCard3D showLanyard={false} />
              </div>

              {/* Right Column: Two-Column Credential Ledger */}
              <div className="lg:col-span-7 space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 pb-8 border-b border-[#DDD4C8]/80">
                  <div className="space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-[#78716A]">
                      Full Name
                    </p>
                    <p className="font-serif text-2xl text-[#1D1B18] font-normal">
                      Richards Dakarapu
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-[#78716A]">
                      Primary Role
                    </p>
                    <p className="font-serif text-2xl text-[#1D1B18] font-normal">
                      Creative Full-Stack Engineer
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-[#78716A]">
                      Location Base
                    </p>
                    <p className="font-serif text-2xl text-[#1D1B18] font-normal">
                      Hyderabad, India
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-[#78716A]">
                      Academic Distinction
                    </p>
                    <p className="font-serif text-2xl text-[#722F42] font-normal">
                      CGPA 8.56 / 10 · B.Tech CSM
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[11px] font-mono uppercase tracking-widest text-[#78716A]">
                    Specialty &amp; Discipline Focus
                  </p>
                  <p className="font-sans text-base sm:text-lg text-[#3D362E] font-normal leading-relaxed">
                    Developing type-safe full-stack web applications, interactive 3D spatial environments with Three.js/WebGL, and refined design systems that combine aesthetic sophistication with robust architecture.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <span className="px-3 py-1.5 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#1D1B18]">
                    Next.js App Router
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#1D1B18]">
                    TypeScript &amp; React 19
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#1D1B18]">
                    PostgreSQL &amp; Drizzle ORM
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#1D1B18]">
                    Three.js &amp; WebGL
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The 3 Core Pillars */}
        <div ref={pillarsRef} className="space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#78716A]">
            Core Disciplines
          </p>
          <div className="divide-y divide-[#DDD4C8]">
            {pillars.map((pillar, idx) => (
              <div
                key={pillar.num}
                style={{ transitionDelay: `${idx * 100}ms` }}
                className={`group py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-baseline transition-all duration-500 hover:bg-[#FFFCF7] px-4 rounded-xl ${
                  pillarsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}
              >
                <div className="lg:col-span-2 flex items-baseline gap-2">
                  <span className="font-serif text-3xl sm:text-4xl text-[#722F42] group-hover:text-[#1D1B18] transition-colors">
                    {pillar.num}
                  </span>
                  <span className="text-xs font-mono text-[#78716A] uppercase">
                    ROLE
                  </span>
                </div>

                <div className="lg:col-span-4">
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#1D1B18] font-normal">
                    {pillar.title}
                  </h3>
                  <p className="text-xs font-sans text-[#78716A] uppercase tracking-wider mt-1">
                    {pillar.role}
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <p className="font-sans text-base text-[#3D362E] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
