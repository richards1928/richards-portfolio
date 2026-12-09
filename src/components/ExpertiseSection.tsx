"use client";

import { useState } from "react";
import { useInView } from "@/hooks/useInView";
import { InkUnderline, RevealLine } from "@/components/EditorialHeading";
import ExpertiseSpecimenPanel from "@/components/expertise/ExpertiseSpecimenPanel";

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
    subtitle: "Interfaces & Micro-Interactions",
    description:
      "Fast, accessible web interfaces with zero layout shift, clean component systems, and responsive design across desktop and mobile.",
    coreTech: [
      { name: "Next.js (App Router)", role: "Server Components, dynamic routes, static generation" },
      { name: "React 19 & TypeScript", role: "Type-safe interfaces, concurrent rendering, custom hooks" },
      { name: "Tailwind CSS", role: "Design tokens, fluid type scales, responsive grids" },
      { name: "Vite & Modern Tooling", role: "ESM workflows, tree-shaking, bundle optimization" },
      { name: "HTML5 & Web A11y", role: "Semantic landmarks, keyboard navigation, AA contrast" },
    ],
    productionEvidence: "Genesis Diagnostic, Magnus Office Furniture, Spoorthi's The Duckling",
  },
  {
    num: "02",
    title: "Backend & Full-Stack",
    subtitle: "APIs, Schemas & Data Workflows",
    description:
      "Dependable backend services and clean relational databases covering schema design, type-safe ORM queries, and REST APIs.",
    coreTech: [
      { name: "Node.js & Express", role: "API controllers, middleware, streaming endpoints" },
      { name: "PostgreSQL & PostGIS", role: "Relational schemas, indexing, spatial queries" },
      { name: "Drizzle ORM", role: "Type-safe database schemas and migrations" },
      { name: "Python", role: "Data scripting, image pipelines, workflow automation" },
      { name: "RESTful APIs", role: "Typed contracts, CORS rules, input validation" },
    ],
    productionEvidence: "Client Inquiry Gateways & Full-Stack Web Services",
  },
  {
    num: "03",
    title: "Spatial & Creative",
    subtitle: "WebGL, 3D Viewports & Canvas",
    description:
      "Interactive 3D product showcases and custom canvas effects integrated smoothly into modern React and Next.js websites.",
    coreTech: [
      { name: "Three.js & WebGL", role: "3D scene graphs, lighting setups, camera transitions" },
      { name: "HTML5 Canvas", role: "Lightweight particle effects and custom 2D drawing" },
      { name: "GLSL Shaders", role: "Custom fragment effects and surface shading" },
      { name: "Interaction Physics", role: "Smooth pointer damping and tactile transitions" },
      { name: "Design Direction", role: "Editorial typography, color systems, layout rhythm" },
    ],
    productionEvidence: "Magnus 3D WebGL Workspace & Interactive Portfolio Canvas",
  },
];

export default function ExpertiseSection() {
  const [activeTab, setActiveTab] = useState("01");
  const [activeTech, setActiveTech] = useState(expertiseData[0].coreTech[0].name);
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.1 });

  const activeCategory = expertiseData.find((cat) => cat.num === activeTab) || expertiseData[0];

  const handleSelectTab = (num: string) => {
    setActiveTab(num);
    const nextCat = expertiseData.find((cat) => cat.num === num) || expertiseData[0];
    setActiveTech(nextCat.coreTech[0].name);
  };

  return (
    <section
      id="expertise"
      aria-label="Technical Expertise"
      className="relative section-spacing px-4 min-[390px]:px-6 sm:px-8 bg-[var(--surface-secondary)] border-y border-[var(--border-subtle)] scroll-mt-20 z-10 overflow-x-clip dock-safe-gutter"
    >
      <div className="max-w-7xl mx-auto space-y-12 md:space-y-16">
        {/* Section Header */}
        <div
          ref={headerRef}
          className={`pb-8 border-b border-[var(--border-subtle)] space-y-6 transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
              <span className="font-semibold text-[var(--ink-primary)] tabular-nums">04 / EXPERTISE</span>
            </div>
            <a
              href="#education"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              <span className="tabular-nums">05 / Education</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[var(--ink-primary)] font-normal leading-[1.06] tracking-tight">
                <RevealLine inView={headerInView} delayMs={0}>
                  Technical{" "}
                  <InkUnderline inView={headerInView} delayMs={260} className="italic text-[var(--accent-primary)]">
                    expertise
                  </InkUnderline>
                </RevealLine>
                <RevealLine inView={headerInView} delayMs={110}>
                  &amp; core disciplines.
                </RevealLine>
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base text-[var(--ink-secondary)] leading-relaxed">
                The stack I use to ship production sites, backends, and 3D interfaces.
              </p>
            </div>
          </div>
        </div>

        {/* Accessible Category Tabs */}
        <div
          role="tablist"
          aria-label="Technical expertise categories"
          className="flex flex-wrap items-center gap-3"
        >
          {expertiseData.map((category) => {
            const isActive = activeTab === category.num;
            return (
              <button
                key={category.num}
                id={`expertise-tab-${category.num}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="expertise-tabpanel"
                aria-label={`${category.num} ${category.title}`}
                onClick={() => handleSelectTab(category.num)}
                className={`group px-6 py-3 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer min-h-[44px] hover:-translate-y-0.5 active:translate-y-0 inline-flex items-center gap-2 ${
                  isActive
                    ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] shadow-md"
                    : "bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold tabular-nums transition-colors duration-200 ${
                    isActive ? "text-[var(--btn-solid-text)]" : "text-[var(--accent-primary)]"
                  }`}
                >
                  {category.num}
                </span>
                <span>{category.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Category Tab Panel */}
        <div
          id="expertise-tabpanel"
          role="tabpanel"
          aria-labelledby={`expertise-tab-${activeCategory.num}`}
        >
          <div
            key={activeCategory.num}
            className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-3xl p-7 sm:p-10 lg:p-12 shadow-[0_20px_50px_rgba(41,37,31,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start animate-fade-in"
          >
            {/* Left Overview + Fixed-Size Live Type-Specimen Preview Panel */}
            <div className="lg:col-span-5 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--ink-secondary)]">
                <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] whitespace-nowrap tabular-nums uppercase tracking-wider">
                  CATEGORY {activeCategory.num}
                </span>
                <span aria-hidden="true">&bull;</span>
                <span className="uppercase tracking-wider">{activeCategory.subtitle}</span>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl text-[var(--ink-primary)] font-normal leading-snug tracking-tight">
                {activeCategory.title}
              </h3>

              <p className="font-sans text-[15px] sm:text-base text-[var(--ink-primary)] leading-relaxed">
                {activeCategory.description}
              </p>

              {/* Fixed-Height Live Specimen Preview (Zero Layout Shift on Hover/Focus) */}
              <ExpertiseSpecimenPanel techName={activeTech} />

              <div className="pt-4 border-t border-[var(--border-subtle)]/70 space-y-1">
                <p className="text-xs uppercase tracking-wider text-[var(--ink-primary)] font-mono font-semibold">
                  Used In Production
                </p>
                <p className="text-[15px] font-sans text-[var(--accent-primary)] font-medium">
                  {activeCategory.productionEvidence}
                </p>
              </div>
            </div>

            {/* Right Skills Interactive Type-Specimen Rows */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-xs uppercase tracking-wider text-[var(--ink-secondary)] font-mono font-medium">
                  Core Technologies
                </p>
                <span className="text-xs font-mono text-[var(--accent-primary)]">
                  Hover or focus a row to preview
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]/70 border-y border-[var(--border-subtle)]/70">
                {activeCategory.coreTech.map((tech, idx) => {
                  const isRowActive = activeTech === tech.name;
                  return (
                    <button
                      key={tech.name}
                      type="button"
                      data-testid={`expertise-row-${idx}`}
                      data-tech-name={tech.name}
                      data-active={isRowActive ? "true" : "false"}
                      onMouseEnter={() => setActiveTech(tech.name)}
                      onFocus={() => setActiveTech(tech.name)}
                      onClick={() => setActiveTech(tech.name)}
                      style={{ animationDelay: `${idx * 40}ms` }}
                      className={`w-full text-left py-4 sm:py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 px-3 rounded-lg transition-colors duration-200 cursor-pointer animate-slide-up-1 ${
                        isRowActive
                          ? "bg-[var(--surface-canvas)] ring-1 ring-[var(--accent-primary)]/30"
                          : "hover:bg-[var(--surface-canvas)]/60"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-serif text-xl sm:text-2xl text-[var(--ink-primary)] font-normal">
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${
                            isRowActive ? "bg-[var(--accent-fill)]" : "bg-[var(--border-subtle)]"
                          }`}
                        />
                        <span>{tech.name}</span>
                      </span>
                      <span className="font-sans text-[15px] text-[var(--ink-secondary)] sm:text-right max-w-sm">
                        {tech.role}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* All Categories Compact Mobile Grid */}
        <div className="lg:hidden pt-2 space-y-4">
          <p className="text-xs uppercase tracking-wider text-[var(--ink-secondary)] font-mono font-medium">
            All Disciplines
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {expertiseData.map((c) => (
              <div
                key={c.num}
                className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-2xl p-5 space-y-2 transition-shadow duration-300 hover:shadow-md"
              >
                <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] tabular-nums">
                  {c.num}
                </span>
                <h4 className="font-serif text-xl text-[var(--ink-primary)] font-normal">
                  {c.title}
                </h4>
                <p className="text-[15px] font-sans text-[var(--ink-secondary)] line-clamp-2">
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
