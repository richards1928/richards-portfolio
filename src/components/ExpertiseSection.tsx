"use client";

import { useState } from "react";
import { useInView } from "@/hooks/useInView";

interface TechItem {
  name: string;
  role: string;
}

interface ExpertiseCategory {
  num: string;
  title: string;
  subtitle: string;
  description: string;
  coreTech: TechItem[];
  productionEvidence: string;
}

const expertiseData: ExpertiseCategory[] = [
  {
    num: "01",
    title: "Frontend Engineering",
    subtitle: "High-Performance Interfaces & Micro-Interactions",
    description:
      "Modern client engineering with zero layout shifts, accessible DOM semantics, and editorial aesthetics. Focused on performance profiling, fluid responsive behavior, and bespoke component design systems.",
    coreTech: [
      { name: "Next.js (App Router)", role: "Server Components, dynamic routes, streaming SSR" },
      { name: "React 19 & TypeScript", role: "Type-safe interfaces, concurrent rendering, custom hooks" },
      { name: "Tailwind CSS & Styling", role: "Design tokens, bespoke fluid type scales, responsive grids" },
      { name: "Vite & Modern Tooling", role: "ESM workflows, tree-shaking, production optimization" },
      { name: "HTML5 & Web A11y", role: "Semantic landmark hierarchy, keyboard navigation, contrast" },
    ],
    productionEvidence: "Genesis Diagnostic, Magnus Office Furniture, Spoorthi's The Duckling",
  },
  {
    num: "02",
    title: "Backend & Full-Stack",
    subtitle: "Distributed APIs, Schemas & Spatial Engines",
    description:
      "Reliable backend architectures built to process data deterministically. Specializing in type-safe ORM migrations, relational database design, REST endpoints, and geospatial query computation.",
    coreTech: [
      { name: "Node.js & Express", role: "High-throughput API controllers, middleware, SSE streams" },
      { name: "PostgreSQL & PostGIS", role: "Relational data structures, geospatial routing indices" },
      { name: "Drizzle ORM", role: "Type-safe database schemas, programmatic migrations" },
      { name: "Python", role: "Data scripting, image processing pipelines, automation" },
      { name: "RESTful Architecture", role: "Type-safe contracts, CORS security, request validation" },
    ],
    productionEvidence: "Commercial Patient Gateways & Distributed Backend Services",
  },
  {
    num: "03",
    title: "Spatial & Creative",
    subtitle: "WebGL, 3D Product Viewports & Dynamic Canvases",
    description:
      "Immersive spatial web experiences engineered for interactive commercial applications. Seamlessly integrating interactive 3D viewports and dynamic 2D particle systems with enterprise UI frameworks.",
    coreTech: [
      { name: "Three.js & WebGL", role: "3D scene graphs, lighting models, camera animations" },
      { name: "HTML5 Canvas", role: "High-frame-rate particle simulations, vector maths" },
      { name: "Shader Programming (GLSL)", role: "Custom fragment shaders, ambient noise distortion" },
      { name: "Interaction Physics", role: "Mouse/touch velocity damping, momentum physics" },
      { name: "Design Direction", role: "Editorial typography, color theory, layout composition" },
    ],
    productionEvidence: "Magnus 3D WebGL Corporate Workspace & Dynamic Canvas Experiences",
  },
];

export default function ExpertiseSection() {
  const [activeTab, setActiveTab] = useState("01");
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.15 });

  const activeCategory = expertiseData.find((cat) => cat.num === activeTab) || expertiseData[0];

  return (
    <section
      id="expertise"
      aria-label="Technical Expertise and Capabilities"
      className="relative py-28 sm:py-40 px-4 min-[390px]:px-6 sm:px-8 bg-[#EAE2D6] border-y border-[#DDD4C8] scroll-mt-20 z-10 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto space-y-16 sm:space-y-24">
        {/* Section Header with Scroll Reveal */}
        <div
          ref={headerRef}
          className={`pb-8 border-b border-[#DDD4C8] space-y-6 transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-sans tracking-widest text-[#6E655B] uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#722F42]" />
              <span className="font-medium text-[#29251F]">03 / CAPABILITIES &amp; CRAFT</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-[#FFFCF7] border border-[#DDD4C8] text-[11px] text-[#29251F]">
              Verified Production Technologies
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#29251F] font-normal leading-[1.06] tracking-tight">
                Technical <span className="italic text-[#722F42]">expertise</span> &amp; core disciplines.
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base sm:text-lg text-[#6E655B] font-light leading-relaxed">
                Technologies honed through actual client deployments and academic computer science rigor.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation for Category Selection */}
        <div className="flex flex-wrap items-center gap-3">
          {expertiseData.map((category) => {
            const isActive = activeTab === category.num;
            return (
              <button
                key={category.num}
                type="button"
                onClick={() => setActiveTab(category.num)}
                className={`group px-6 py-3 rounded-full text-xs font-sans uppercase tracking-wider transition-all duration-300 cursor-pointer min-h-[44px] hover:-translate-y-0.5 active:translate-y-0 ${
                  isActive
                    ? "bg-[#29251F] text-[#FFFCF7] shadow-md scale-[1.02]"
                    : "bg-[#FFFCF7] border border-[#DDD4C8] text-[#6E655B] hover:text-[#29251F] hover:border-[#29251F]"
                }`}
              >
                <span
                  className={`font-serif text-sm mr-2 transition-colors duration-200 ${
                    isActive ? "text-[#722F42]" : "text-[#6E655B] group-hover:text-[#29251F]"
                  }`}
                >
                  {category.num}
                </span>
                <span>{category.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Category Display with Min-Height to Prevent Layout Jumps */}
        <div className="min-h-[440px] sm:min-h-[380px]">
          <div
            key={activeCategory.num}
            className="bg-[#FFFCF7] border border-[#DDD4C8] rounded-3xl p-7 sm:p-12 lg:p-14 shadow-[0_20px_50px_rgba(41,37,31,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start animate-fade-in"
          >
            {/* Left Overview */}
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-2 text-xs font-sans text-[#6E655B]">
                <span className="font-serif text-base font-semibold text-[#722F42]">
                  CATEGORY {activeCategory.num}
                </span>
                <span>&bull;</span>
                <span className="uppercase tracking-wider">{activeCategory.subtitle}</span>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-[#29251F] font-normal leading-snug tracking-tight">
                {activeCategory.title}
              </h3>

              <p className="font-sans text-base sm:text-lg text-[#3D362E] font-normal leading-relaxed">
                {activeCategory.description}
              </p>

              <div className="pt-6 border-t border-[#DDD4C8]/70 space-y-1.5">
                <p className="text-xs uppercase tracking-widest text-[#29251F] font-sans font-semibold">
                  Production Evidence &amp; Deployment Backing
                </p>
                <p className="text-sm font-sans text-[#722F42] font-medium">
                  {activeCategory.productionEvidence}
                </p>
              </div>
            </div>

            {/* Right Skills Editorial List with Staggered Appearance */}
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#6E655B] font-sans font-medium mb-3">
                Core Technologies &amp; Implementation Role
              </p>
              <div className="divide-y divide-[#DDD4C8]/70 border-y border-[#DDD4C8]/70">
                {activeCategory.coreTech.map((tech, idx) => (
                  <div
                    key={tech.name}
                    style={{ animationDelay: `${idx * 40}ms` }}
                    className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 hover:bg-[#F5F0E8]/50 px-3 rounded-lg transition-all duration-200 animate-slide-up-1"
                  >
                    <span className="font-serif text-xl sm:text-2xl text-[#29251F] font-normal">
                      {tech.name}
                    </span>
                    <p className="font-sans text-sm text-[#6E655B] sm:text-right max-w-sm">
                      {tech.role}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* All Categories Compact Mobile Grid */}
        <div className="lg:hidden pt-4 space-y-4">
          <p className="text-xs uppercase tracking-widest text-[#6E655B] font-sans font-medium">
            Complete Disciplines Summary
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {expertiseData.map((c) => (
              <div
                key={c.num}
                className="bg-[#FFFCF7] border border-[#DDD4C8] rounded-2xl p-5 space-y-2 transition-shadow duration-300 hover:shadow-md"
              >
                <span className="font-serif text-sm font-semibold text-[#722F42]">
                  {c.num}
                </span>
                <h4 className="font-serif text-xl text-[#29251F] font-normal">
                  {c.title}
                </h4>
                <p className="text-xs font-sans text-[#6E655B] line-clamp-2">
                  {c.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
