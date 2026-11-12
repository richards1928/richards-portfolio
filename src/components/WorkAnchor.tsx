"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";

interface ProjectEditorial {
  num: string;
  id: string;
  businessName: string;
  category: string;
  location: string;
  businessDescription: string;
  platformDeveloped: string;
  contribution: string;
  capabilities?: string[];
  techStack: string[];
  liveUrl?: string;
  linkLabel: string;
}

const projects: ProjectEditorial[] = [
  {
    num: "01",
    id: "genesis-diagnostic",
    businessName: "Genesis Diagnostic",
    category: "Medical Diagnostics",
    location: "Hafeezpet, Hyderabad",
    businessDescription:
      "A clinical pathology laboratory business providing diagnostic testing, genetic screenings, preventive health packages, and comprehensive medical investigations for patients and healthcare providers.",
    platformDeveloped:
      "Engineered a dedicated patient-facing digital diagnostic platform and searchable laboratory directory. The platform enables patients to explore diagnostic test profiles, understand preparation protocols, and seamlessly arrange home sample collections or in-clinic appointments with sub-second page performance.",
    contribution:
      "Architected the complete responsive web application, designed the patient navigation hierarchy, implemented type-safe test directory search, integrated direct communication workflows, and optimized initial load speeds for low-bandwidth mobile networks.",
    techStack: ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Supabase", "Accessible DOM"],
    liveUrl: "https://genesisdiagnostic.in",
    linkLabel: "VISIT WEBSITE ↗",
  },
  {
    num: "02",
    id: "magnus-furniture",
    businessName: "Magnus Office Furniture",
    category: "Commercial Furniture",
    location: "Hyderabad, India",
    businessDescription:
      "A commercial office furniture manufacturer delivering ergonomic seating systems, collaborative modular desking, executive suites, acoustic meeting pods, and turnkey corporate interior fit-outs.",
    platformDeveloped:
      "Engineered an interactive digital catalogue and spatial 3D workspace presentation. The platform showcases modular furniture collections with fluid category transitions and an interactive 3D WebGL room visualizer that allows corporate clients and architects to inspect furniture pieces and spatial arrangements from any perspective.",
    contribution:
      "Built the front-end architecture, integrated Three.js and HTML5 Canvas viewports for interactive 3D model inspection, configured realistic studio lighting in WebGL, designed responsive specification matrices, and established direct commercial inquiry funnels.",
    techStack: ["Three.js", "WebGL", "React 19", "Tailwind CSS", "Canvas API", "Interactive 3D"],
    liveUrl: "https://magnusofficefurniture.com",
    linkLabel: "VISIT WEBSITE ↗",
  },
  {
    num: "03",
    id: "spoorthis-duckling",
    businessName: "Spoorthi's The Duckling",
    category: "Education",
    location: "Kondapur, Hyderabad",
    businessDescription:
      "A progressive early-childhood educational institution focused on foundational learning curricula, cognitive development, sensory exploration, and creative play in a nurturing school environment.",
    platformDeveloped:
      "Developed a modern institutional website and digital parent communication portal. The platform provides detailed academic program outlines, admission schedules, interactive enrollment inquiry workflows, and announcements for prospective and current families.",
    contribution:
      "Executed the end-to-end visual design and front-end engineering, implemented accessible responsive layouts with zero cumulative layout shifts (CLS), built interactive admissions forms, and structured semantic SEO to enhance local educational discovery.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Semantic HTML5", "SEO Architecture"],
    liveUrl: "https://spoorthisduckling.in",
    linkLabel: "VISIT WEBSITE ↗",
  },
  {
    num: "04",
    id: "kadak-code",
    businessName: "KADAK CODE",
    category: "Digital Development Studio",
    location: "Hyderabad, India",
    businessDescription:
      "A freelance web development venture founded by two friends in Hyderabad. The studio is dedicated to building durable websites and bespoke digital solutions for businesses, startups, and founders across diverse commercial industries.",
    platformDeveloped:
      "Operates as a flexible digital engineering studio delivering end-to-end commercial solutions across five core service disciplines: modern business websites, bespoke portfolio platforms, high-conversion e-commerce storefronts, custom web applications, and full-stack software architecture.",
    contribution:
      "Co-founder and lead full-stack engineer. Overseeing client technical scoping, system architecture, database schema design, bespoke typographic design direction, component library development, and cloud deployment pipelines.",
    capabilities: [
      "Business Websites",
      "Portfolio Websites",
      "E-Commerce Platforms",
      "Custom Web Applications",
      "Full-Stack Development",
    ],
    techStack: ["Full-Stack Architecture", "Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "RESTful APIs"],
    liveUrl: "https://www.instagram.com/kadak.code?utm_source=qr",
    linkLabel: "VISIT INSTAGRAM ↗",
  },
];

export default function WorkAnchor() {
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.15 });

  // Detect desktop viewport (1024px+)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkViewport = () => {
      const desktop = window.innerWidth >= 1024;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setIsDesktop(desktop && !reducedMotion);
    };

    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  // Desktop horizontal scroll interpolation
  useEffect(() => {
    if (!isDesktop || typeof window === "undefined") return;

    let targetProgress = 0;
    let currentProgress = 0;
    let animId: number;

    const updateScroll = () => {
      const container = desktopContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalScrollable = rect.height - windowHeight;

      if (totalScrollable > 0) {
        const scrolled = -rect.top;
        const raw = scrolled / totalScrollable;
        targetProgress = Math.max(0, Math.min(1, raw));
      }
    };

    const renderLoop = () => {
      // Smooth lerp (0.12 damping factor)
      currentProgress += (targetProgress - currentProgress) * 0.14;
      setScrollProgress(currentProgress);

      // Determine active slide index (0 to 3)
      const index = Math.min(3, Math.max(0, Math.round(currentProgress * 3)));
      setActiveIndex(index);

      animId = requestAnimationFrame(renderLoop);
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    updateScroll();
    animId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      cancelAnimationFrame(animId);
    };
  }, [isDesktop]);

  // Jump to specific project slide on desktop
  const scrollToSlide = (idx: number) => {
    const container = desktopContainerRef.current;
    if (!container || typeof window === "undefined") return;

    const rect = container.getBoundingClientRect();
    const scrollTop = window.scrollY;
    const containerTop = scrollTop + rect.top;
    const totalScrollable = rect.height - window.innerHeight;
    const targetY = containerTop + (idx / 3) * totalScrollable;

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  const progressPercentage = Math.round(25 + scrollProgress * 75);

  return (
    <section
      id="work"
      aria-label="Selected Works — Cinematic Editorial Showcase"
      className="relative z-10 scroll-mt-20 overflow-x-clip"
    >
      {/* =========================================================================
          DESKTOP: Pinned Horizontal Scroll-Driven Showcase (lg: ≥ 1024px)
          ========================================================================= */}
      <div
        ref={desktopContainerRef}
        className="hidden lg:block relative min-h-[380vh]"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-8 px-8 xl:px-14 bg-[#F5F0E8]">
          {/* Top Bar: Section Kicker, Title & Active Progress Indicator */}
          <div className="w-full flex items-center justify-between pb-6 border-b border-[#DDD4C8] z-20">
            <div className="flex items-center gap-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#722F42]" />
              <span className="font-mono text-xs uppercase tracking-widest text-[#1D1B18] font-medium">
                02 / SELECTED WORKS
              </span>
              <span className="text-[#DDD4C8]">/</span>
              <span className="font-serif text-lg text-[#78716A] italic">
                Typography-Led Commercial Showcase
              </span>
            </div>

            {/* Interactive Progress Indicator: "01 / 04" + Animated Bar */}
            <div className="flex items-center gap-6">
              {/* Project Tab Buttons */}
              <div className="flex items-center gap-2">
                {projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer min-h-[36px] ${
                      activeIndex === idx
                        ? "bg-[#1D1B18] text-[#FFFCF7] shadow-xs"
                        : "bg-[#FFFCF7] border border-[#DDD4C8] text-[#78716A] hover:border-[#1D1B18] hover:text-[#1D1B18]"
                    }`}
                  >
                    <span>{p.num}</span>
                    <span className="ml-1.5 hidden xl:inline">{p.businessName.split(" ")[0]}</span>
                  </button>
                ))}
              </div>

              {/* Progress Counter & Line */}
              <div className="flex items-center gap-3 pl-4 border-l border-[#DDD4C8]">
                <span className="font-mono text-xs tracking-widest text-[#1D1B18] font-semibold min-w-[54px]">
                  0{activeIndex + 1} / 04
                </span>
                <div className="w-28 h-1 bg-[#DDD4C8] rounded-full overflow-hidden relative">
                  <div
                    style={{ width: `${progressPercentage}%` }}
                    className="h-full bg-[#722F42] rounded-full transition-all duration-300 ease-out"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Center Sliding Horizontal Track: 4 Projects (400% Width) */}
          <div className="relative w-full flex-1 flex items-center overflow-hidden my-auto py-4">
            <div
              style={{
                transform: `translateX(-${scrollProgress * 75}%)`,
                willChange: "transform",
              }}
              className="flex w-[400%] h-full items-center transition-transform duration-75 ease-out"
            >
              {projects.map((project, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <div
                    key={project.id}
                    className="w-1/4 h-full px-6 flex items-center justify-center"
                  >
                    <div
                      className={`w-full max-w-6xl mx-auto rounded-[32px] p-10 xl:p-14 bg-[#FFFCF7] border border-[#DDD4C8] shadow-tactile-deep transition-all duration-700 ease-out ${
                        isActive ? "scale-100 opacity-100" : "scale-[0.98] opacity-70"
                      }`}
                    >
                      {/* Project Index Meta Bar */}
                      <div className="flex items-baseline justify-between pb-6 border-b border-[#DDD4C8]/80 text-xs font-mono uppercase tracking-widest text-[#78716A]">
                        <div className="flex items-baseline gap-3">
                          <span className="font-serif text-3xl text-[#722F42] font-normal">
                            {project.num}
                          </span>
                          <span className="text-[#DDD4C8]">/</span>
                          <span className="text-[#1D1B18] font-medium tracking-wider">
                            {project.category}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#78716A]">
                          <span>{project.location}</span>
                        </div>
                      </div>

                      {/* Main Asymmetric Grid */}
                      <div className="grid grid-cols-12 gap-10 xl:gap-14 items-start pt-8">
                        {/* Left Column: Oversized Business Name & Profile */}
                        <div className="col-span-5 space-y-6">
                          <h3 className="font-serif text-4xl xl:text-5xl text-[#1D1B18] font-normal leading-[1.08] tracking-tight">
                            {project.businessName}
                          </h3>

                          <div className="space-y-2">
                            <p className="text-xs font-mono uppercase tracking-widest text-[#722F42] font-medium">
                              About The Business
                            </p>
                            <p className="font-sans text-sm xl:text-base text-[#3D362E] font-normal leading-relaxed">
                              {project.businessDescription}
                            </p>
                          </div>

                          {/* Live Website Action Link */}
                          {project.liveUrl && (
                            <div className="pt-2">
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/btn inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#1D1B18] text-[#FFFCF7] text-xs font-sans font-medium uppercase tracking-wider hover:bg-[#722F42] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
                              >
                                <span>{project.linkLabel}</span>
                                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-300">
                                  ↗
                                </span>
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Right Column: Platform Developed, Contribution, and Tech Stack */}
                        <div className="col-span-7 space-y-6 pl-8 border-l border-[#DDD4C8]/70">
                          {/* Digital Platform Developed */}
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#722F42]" />
                              <h4 className="text-xs font-mono uppercase tracking-widest text-[#1D1B18] font-semibold">
                                Digital Platform Developed
                              </h4>
                            </div>
                            <p className="font-sans text-base xl:text-lg text-[#29251F] font-normal leading-relaxed">
                              {project.platformDeveloped}
                            </p>
                          </div>

                          {/* Technical & Creative Contribution */}
                          <div className="space-y-2 pt-2 border-t border-[#DDD4C8]/50">
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#78716A] font-medium">
                              Development Contribution
                            </h4>
                            <p className="font-sans text-xs xl:text-sm text-[#6E655B] font-normal leading-relaxed">
                              {project.contribution}
                            </p>
                          </div>

                          {/* Specialized Capabilities (for KADAK CODE) */}
                          {project.capabilities && (
                            <div className="space-y-2 pt-2 border-t border-[#DDD4C8]/50">
                              <h4 className="text-xs font-mono uppercase tracking-widest text-[#78716A] font-medium">
                                Studio Service Disciplines
                              </h4>
                              <div className="flex flex-wrap gap-2 pt-1">
                                {project.capabilities.map((cap) => (
                                  <span
                                    key={cap}
                                    className="px-3 py-1 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#1D1B18] font-medium"
                                  >
                                    {cap}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Technology Stack */}
                          <div className="space-y-2 pt-2 border-t border-[#DDD4C8]/50">
                            <h4 className="text-xs font-mono uppercase tracking-widest text-[#78716A] font-medium">
                              Technology Stack
                            </h4>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {project.techStack.map((tech) => (
                                <span
                                  key={tech}
                                  className="px-3 py-1 rounded-full bg-[#EAE2D6]/80 border border-[#DDD4C8] text-xs font-mono text-[#1D1B18]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Bar: Instructions and Quick Direct Controls */}
          <div className="w-full flex items-center justify-between pt-4 border-t border-[#DDD4C8]/70 text-[11px] font-mono tracking-widest text-[#78716A] uppercase z-20">
            <div className="flex items-center gap-2">
              <span>SCROLL VERTICALLY TO SLIDE PROJECTS</span>
              <span className="inline-block animate-pulse">→</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSlide(Math.max(0, activeIndex - 1))}
                disabled={activeIndex === 0}
                aria-label="Previous Slide"
                className="px-3 py-1 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-xs hover:border-[#1D1B18] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer min-h-[32px]"
              >
                ← PREV
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(Math.min(3, activeIndex + 1))}
                disabled={activeIndex === 3}
                aria-label="Next Slide"
                className="px-3 py-1 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-xs hover:border-[#1D1B18] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer min-h-[32px]"
              >
                NEXT →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MOBILE: Natural Vertically Stacked Editorial Presentation (< 1024px)
          ========================================================================= */}
      <div className="lg:hidden py-20 px-4 min-[390px]:px-6 sm:px-8 max-w-4xl mx-auto space-y-14">
        {/* Mobile Section Header */}
        <div
          ref={headerRef}
          className={`pb-6 border-b border-[#DDD4C8] space-y-4 transition-all duration-800 ease-out ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#78716A] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#722F42]" />
            <span className="font-medium text-[#1D1B18]">02 / SELECTED WORKS</span>
          </div>

          <h2 className="font-serif text-3xl min-[390px]:text-4xl sm:text-5xl text-[#1D1B18] font-normal leading-[1.08] tracking-tight">
            Selected <span className="italic font-serif text-[#722F42]">works</span> &amp; platforms.
          </h2>

          <p className="font-sans text-sm sm:text-base text-[#6E655B] font-light leading-relaxed">
            An editorial record of commercial businesses, digital platforms, and software architectures engineered in Hyderabad.
          </p>
        </div>

        {/* Mobile Vertically Stacked Cards (Zero Horizontal Overflow, Natural Touch Scrolling) */}
        <div className="space-y-12">
          {projects.map((project, idx) => (
            <article
              key={project.id}
              className="rounded-3xl p-6 sm:p-8 bg-[#FFFCF7] border border-[#DDD4C8] shadow-sm space-y-6"
            >
              {/* Mobile Card Header */}
              <div className="flex items-baseline justify-between pb-4 border-b border-[#DDD4C8]/80 text-xs font-mono uppercase tracking-widest text-[#78716A]">
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-2xl text-[#722F42] font-normal">
                    {project.num}
                  </span>
                  <span className="text-[#DDD4C8]">/</span>
                  <span className="text-[#1D1B18] font-medium">{project.category}</span>
                </div>
                <span className="text-[10px]">0{idx + 1} / 04</span>
              </div>

              {/* Business Name */}
              <div className="space-y-2">
                <h3 className="font-serif text-2xl min-[390px]:text-3xl sm:text-4xl text-[#1D1B18] font-normal leading-tight">
                  {project.businessName}
                </h3>
                <p className="text-xs font-sans text-[#78716A]">{project.location}</p>
              </div>

              {/* Business Description */}
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-[#722F42] font-medium">
                  About The Business
                </p>
                <p className="font-sans text-sm text-[#3D362E] leading-relaxed">
                  {project.businessDescription}
                </p>
              </div>

              {/* Digital Platform Developed */}
              <div className="space-y-1 pt-3 border-t border-[#DDD4C8]/60">
                <p className="text-xs font-mono uppercase tracking-widest text-[#1D1B18] font-semibold">
                  Digital Platform Developed
                </p>
                <p className="font-sans text-sm text-[#29251F] leading-relaxed">
                  {project.platformDeveloped}
                </p>
              </div>

              {/* Contribution */}
              <div className="space-y-1 pt-3 border-t border-[#DDD4C8]/60">
                <p className="text-xs font-mono uppercase tracking-widest text-[#78716A] font-medium">
                  Development Contribution
                </p>
                <p className="font-sans text-xs text-[#6E655B] leading-relaxed">
                  {project.contribution}
                </p>
              </div>

              {/* Specialized Capabilities (for KADAK CODE) */}
              {project.capabilities && (
                <div className="space-y-2 pt-3 border-t border-[#DDD4C8]/60">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#78716A] font-medium">
                    Studio Service Disciplines
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="px-3 py-1 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#1D1B18]"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Technology Stack */}
              <div className="space-y-2 pt-3 border-t border-[#DDD4C8]/60">
                <p className="text-xs font-mono uppercase tracking-widest text-[#78716A] font-medium">
                  Technology Stack
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-0.5 rounded-full bg-[#EAE2D6]/80 border border-[#DDD4C8] text-[11px] font-mono text-[#1D1B18]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button (44px min height touch target) */}
              {project.liveUrl && (
                <div className="pt-2">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-[#1D1B18] text-[#FFFCF7] text-xs font-sans font-medium uppercase tracking-wider hover:bg-[#722F42] active:translate-y-0 transition-all min-h-[44px]"
                  >
                    <span>{project.linkLabel}</span>
                    <span>↗</span>
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
