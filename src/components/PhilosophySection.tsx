"use client";

import { useState } from "react";
import { useInView } from "@/hooks/useInView";

interface ProcessFolder {
  tabLabel: string;
  num: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  bgStyle: string;
  tabBgStyle: string;
}

const folders: ProcessFolder[] = [
  {
    tabLabel: "First",
    num: "01",
    title: "Listen",
    subtitle: "closely",
    description:
      "Every project begins as a rigorous conversation: what it is for, who it is for, and how it should feel. Understanding business constraints before writing code.",
    tags: ["Brief", "Audience", "Relational Schemas"],
    bgStyle: "bg-[#F7F3EC]",
    tabBgStyle: "bg-[#F7F3EC]",
  },
  {
    tabLabel: "Then",
    num: "02",
    title: "Sketch",
    subtitle: "by code",
    description:
      "Ideas go directly into interactive form as programmatic layout, typography scales, and motion studies long before monolithic codebases are constructed.",
    tags: ["Layout", "Type", "Motion Dynamics"],
    bgStyle: "bg-[#EAEFE6]",
    tabBgStyle: "bg-[#EAEFE6]",
  },
  {
    tabLabel: "Next",
    num: "03",
    title: "Build",
    subtitle: "to last",
    description:
      "Fast, accessible, and type-safe architectures written to endure. Clean modular boundaries, relational integrity, and minimal third-party dependencies.",
    tags: ["Next.js", "React 19", "PostgreSQL"],
    bgStyle: "bg-[#E6EBF3]",
    tabBgStyle: "bg-[#E6EBF3]",
  },
  {
    tabLabel: "Finally",
    num: "04",
    title: "Refine",
    subtitle: "every detail",
    description:
      "The final phase is pacing, touch ergonomics, and typography rhythm, adjusted until the complete interaction feels seamless, fast, and effortless.",
    tags: ["Timing", "Easing", "Zero CLS"],
    bgStyle: "bg-[#F2EAE4]",
    tabBgStyle: "bg-[#F2EAE4]",
  },
];

export default function PhilosophySection() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.15 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      id="philosophy"
      aria-label="How I Work - Engineering Process"
      className="relative py-24 sm:py-36 px-4 min-[390px]:px-6 sm:px-8 max-w-7xl mx-auto scroll-mt-20 z-10 overflow-x-clip"
    >
      <div className="space-y-16 sm:space-y-20">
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
              <span className="font-medium text-[#1D1B18]">03 / ENGINEERING PROCESS</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-[#FFFCF7] border border-[#DDD4C8] text-[11px] text-[#1D1B18]">
              Tactile Method
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl text-[#1D1B18] font-normal leading-[1.04] tracking-tight">
                How I <span className="italic font-serif text-[#722F42]">work</span>.
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base sm:text-lg text-[#6E655B] font-light leading-relaxed">
                Structured physical discipline balancing algorithmic precision with tactile empathy.
              </p>
            </div>
          </div>
        </div>

        {/* 4 Physical Stepped Index Folder Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          {folders.map((folder, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={folder.num}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{
                  transform: isHovered ? "translateY(-10px)" : "translateY(0)",
                  transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease",
                }}
                className="relative flex flex-col cursor-pointer group"
              >
                {/* Stepped Tab Header (Authentic File Folder Cutout) */}
                <div className="flex items-end">
                  <div
                    className={`px-5 py-1.5 rounded-t-xl border-t border-x border-[#DDD4C8] text-xs font-mono uppercase tracking-widest text-[#78716A] ${folder.tabBgStyle} flex items-center gap-2`}
                  >
                    <span>{folder.tabLabel}</span>
                    <span className="text-[10px] text-[#722F42]">({folder.num})</span>
                  </div>
                  {/* Folder Tab Slanted Shoulder */}
                  <div className="flex-1 h-3 border-b border-[#DDD4C8]" />
                </div>

                {/* Main Folder Body */}
                <div
                  className={`flex-1 rounded-b-2xl rounded-tr-2xl p-6 sm:p-7 border border-[#DDD4C8] ${folder.bgStyle} shadow-tactile-folder flex flex-col justify-between space-y-6 min-h-[320px]`}
                >
                  <div className="space-y-3">
                    <h3 className="font-serif text-3xl text-[#1D1B18] font-normal leading-tight">
                      <span className="block font-medium">{folder.title}</span>
                      <span className="block italic text-[#78716A]">{folder.subtitle}</span>
                    </h3>

                    <p className="font-sans text-sm text-[#3D362E] leading-relaxed">
                      {folder.description}
                    </p>
                  </div>

                  {/* Bottom Tags */}
                  <div className="pt-4 border-t border-[#DDD4C8]/80 flex flex-wrap gap-1.5">
                    {folder.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-white/70 border border-[#DDD4C8] text-[11px] font-mono text-[#1D1B18]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
