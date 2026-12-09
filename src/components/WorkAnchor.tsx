"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { projectsData } from "@/data/projects";
import ProjectMediaFrame from "@/components/ProjectMediaFrame";
import { usePassport, type StampId } from "@/context/PassportContext";

const HEADER_HEIGHT = 80;
const DESKTOP_MIN_WIDTH = 900;

export default function WorkAnchor() {
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const { collectStamp } = usePassport();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const totalProjects = projectsData.length;
  const maxIndex = totalProjects - 1;

  // Detect >= 900px desktop breakpoint and prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateState = () => {
      setIsDesktop(window.innerWidth >= DESKTOP_MIN_WIDTH);
      setReducedMotion(motionQuery.matches);
    };

    updateState();
    window.addEventListener("resize", updateState, { passive: true });
    motionQuery.addEventListener("change", updateState);

    return () => {
      window.removeEventListener("resize", updateState);
      motionQuery.removeEventListener("change", updateState);
    };
  }, []);

  // Jump cleanly to any slide index (0..3)
  const scrollToSlide = useCallback(
    (idx: number) => {
      const container = desktopContainerRef.current;
      if (!container || typeof window === "undefined") return;

      const clampedIdx = Math.max(0, Math.min(maxIndex, idx));
      const rect = container.getBoundingClientRect();
      const stickyViewportHeight = Math.max(1, window.innerHeight - HEADER_HEIGHT);
      const totalScrollable = Math.max(1, rect.height - stickyViewportHeight);
      const startY = window.scrollY + rect.top - HEADER_HEIGHT;
      const targetY = startY + (clampedIdx / maxIndex) * totalScrollable;

      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [maxIndex, reducedMotion]
  );

  // Horizontal scroll progress driver on >= 900px
  useEffect(() => {
    if (!isDesktop || typeof window === "undefined") return;

    let targetProgress = 0;
    let currentProgress = 0;
    let animId: number | null = null;

    const computeTarget = () => {
      const container = desktopContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const stickyViewportHeight = Math.max(1, window.innerHeight - HEADER_HEIGHT);
      const totalScrollable = rect.height - stickyViewportHeight;

      if (totalScrollable > 0) {
        const scrolled = HEADER_HEIGHT - rect.top;
        targetProgress = Math.max(0, Math.min(1, scrolled / totalScrollable));
      } else {
        targetProgress = 0;
      }
    };

    const tick = () => {
      if (reducedMotion) {
        currentProgress = targetProgress;
      } else {
        const diff = targetProgress - currentProgress;
        currentProgress = Math.abs(diff) < 0.0005 ? targetProgress : currentProgress + diff * 0.16;
      }

      setScrollProgress(currentProgress);

      const nextIndex = Math.min(maxIndex, Math.max(0, Math.round(currentProgress * maxIndex)));
      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }

      if (!reducedMotion && Math.abs(targetProgress - currentProgress) >= 0.0005) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    };

    const onScrollOrResize = () => {
      computeTarget();
      if (animId === null) {
        animId = requestAnimationFrame(tick);
      }
    };

    computeTarget();
    currentProgress = targetProgress;
    setScrollProgress(currentProgress);
    const initialIdx = Math.min(maxIndex, Math.max(0, Math.round(currentProgress * maxIndex)));
    activeIndexRef.current = initialIdx;
    setActiveIndex(initialIdx);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [isDesktop, maxIndex, reducedMotion]);

  // Left/Right arrow keys navigate between projects while the pinned section is in view
  useEffect(() => {
    if (!isDesktop || typeof window === "undefined") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
        return;
      }

      const container = desktopContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const inView = rect.top <= HEADER_HEIGHT + 120 && rect.bottom >= window.innerHeight * 0.45;
      if (!inView) return;

      if (e.key === "ArrowRight" && activeIndexRef.current < maxIndex) {
        e.preventDefault();
        scrollToSlide(activeIndexRef.current + 1);
      } else if (e.key === "ArrowLeft" && activeIndexRef.current > 0) {
        e.preventDefault();
        scrollToSlide(activeIndexRef.current - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDesktop, maxIndex, scrollToSlide]);

  // Collect passport stamps as each of the 4 projects enters view (desktop pinned)
  useEffect(() => {
    if (!isDesktop || typeof window === "undefined") return;

    const stampVisibleProject = () => {
      const container = desktopContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const inView = rect.top <= window.innerHeight * 0.65 && rect.bottom >= HEADER_HEIGHT + 120;
      if (!inView) return;

      const project = projectsData[activeIndexRef.current];
      if (project) {
        collectStamp(project.slug as StampId);
      }
    };

    stampVisibleProject();
    window.addEventListener("scroll", stampVisibleProject, { passive: true });
    return () => window.removeEventListener("scroll", stampVisibleProject);
  }, [isDesktop, activeIndex, collectStamp]);

  // Collect passport stamps for each project card on mobile/tablet (< 900px)
  useEffect(() => {
    if (isDesktop || typeof window === "undefined") return;
    const listEl = mobileListRef.current;
    if (!listEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const slug = entry.target.getAttribute("data-project-slug") as StampId | null;
            if (slug) collectStamp(slug);
          }
        }
      },
      { rootMargin: "-10% 0px -20% 0px", threshold: 0.25 }
    );

    const cards = listEl.querySelectorAll<HTMLElement>("[data-project-slug]");
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [isDesktop, collectStamp]);

  const progressPercentage = Math.round(((1 + scrollProgress * maxIndex) / totalProjects) * 100);

  return (
    <section
      id="work"
      aria-label="Selected Works"
      className="relative z-10 scroll-mt-20"
    >
      {/* =========================================================================
          DESKTOP (>= 900px, disabled under prefers-reduced-motion): Pinned Horizontal Showcase
          ========================================================================= */}
      <div
        ref={desktopContainerRef}
        data-testid="work-pinned-wrapper"
        className={reducedMotion ? "hidden" : "hidden min-[900px]:block relative h-[230svh]"}
      >
        <div className="sticky top-20 h-[calc(100svh-80px)] w-full overflow-hidden flex flex-col justify-between py-3 lg:py-4 bg-[var(--surface-canvas)] dock-safe-gutter work-pinned-stage">
          {/* Pinned Section Header Row (Always visible inside the pinned area) */}
          <div className="shrink-0 w-full max-w-7xl mx-auto px-6 lg:px-8 pb-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-primary)] font-semibold whitespace-nowrap tabular-nums">
                02 / WORK
              </h2>
            </div>

            {/* Project Tabs + Counter + Progress Bar */}
            <div className="flex items-center gap-4">
              <div
                role="tablist"
                aria-label="Selected work projects"
                className="flex items-center gap-1.5"
              >
                {projectsData.map((project, idx) => {
                  const isTabActive = activeIndex === idx;
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      role="tab"
                      aria-selected={isTabActive}
                      aria-label={`Show project ${project.number}: ${project.title}`}
                      onClick={() => scrollToSlide(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-colors duration-200 cursor-pointer min-h-[36px] whitespace-nowrap tabular-nums ${
                        isTabActive
                          ? "bg-[var(--accent-fill)] text-[#FFFCF7] shadow-xs"
                          : "bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                      }`}
                    >
                      <span>{project.number}</span>
                      <span className="ml-1.5 hidden xl:inline">{project.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* 01 / 04 Counter + Progress Bar */}
              <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border-subtle)]">
                <span
                  data-testid="work-counter"
                  className="font-mono text-xs tracking-wider text-[var(--ink-primary)] font-semibold tabular-nums whitespace-nowrap"
                >
                  0{activeIndex + 1} / 0{totalProjects}
                </span>
                <div className="w-20 xl:w-24 h-1.5 bg-[var(--border-subtle)] rounded-full overflow-hidden" aria-hidden="true">
                  <div
                    style={{ width: `${progressPercentage}%` }}
                    className="h-full bg-[var(--accent-fill)] rounded-full transition-[width] duration-150 ease-out"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Centered Horizontal Card Track (Card 0 starts centered, Card 3 ends centered) */}
          <div className="flex-1 min-h-0 w-full flex items-center overflow-hidden py-2">
            <div
              data-testid="work-horizontal-track"
              style={{
                paddingInline: "calc(50% - var(--slide-w) / 2)",
                gap: "var(--slide-gap)",
                transform: `translate3d(calc(${-scrollProgress * maxIndex} * (var(--slide-w) + var(--slide-gap))), 0, 0)`,
                willChange: "transform",
              }}
              className="flex items-center"
            >
              {projectsData.map((project, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <article
                    key={project.slug}
                    data-testid={`work-card-${project.slug}`}
                    data-active={isActive ? "true" : "false"}
                    style={{ width: "var(--slide-w)" }}
                    className={`shrink-0 h-[min(66svh,640px)] min-h-[400px] max-h-[calc(100svh-212px)] flex items-center rounded-[28px] p-5 lg:p-7 xl:p-9 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-tactile-deep transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive ? "scale-100" : "scale-[0.94]"
                    }`}
                  >
                    <div className="w-full grid grid-cols-12 gap-6 lg:gap-8 xl:gap-10 items-center">
                      {/* Left Column: Number, Title, 1-line Outcome, 3-4 Chips, Full-Contrast CTAs */}
                      <div className="col-span-5 flex flex-col justify-center space-y-4">
                        <div className="flex items-baseline gap-2.5 text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
                          <span className="font-mono text-base xl:text-lg text-[var(--accent-primary)] font-semibold leading-none tabular-nums">
                            {project.number}
                          </span>
                          <span className="text-[var(--ink-secondary)]" aria-hidden="true">/</span>
                          <span className="text-[var(--ink-primary)] font-medium truncate">
                            {project.category}
                          </span>
                        </div>

                        <h3 className="font-serif text-3xl lg:text-[2.25rem] xl:text-[2.75rem] text-[var(--ink-primary)] font-normal leading-[1.06] tracking-tight">
                          {project.title}
                        </h3>

                        <p className="font-sans text-[15px] text-[var(--ink-secondary)] font-normal leading-relaxed">
                          {project.outcome}
                        </p>

                        {/* 3-4 Concise Tech Chips */}
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {project.cardTech.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-full bg-[var(--surface-secondary)]/85 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        {/* Primary & Secondary CTAs — ALWAYS Full Contrast */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-sans font-medium uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[42px]"
                          >
                            <span>{project.ctaLabel}</span>
                            <span className="text-xs group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-200">
                              ↗
                            </span>
                          </a>

                          <Link
                            href={`/work/${project.slug}`}
                            className="group/case inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--ink-primary)]/35 bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs font-sans font-medium uppercase tracking-wider hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:bg-[var(--surface-canvas)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[42px]"
                          >
                            <span>Read case study</span>
                            <span className="text-xs group-hover/case:translate-x-0.5 transition-transform duration-200">
                              →
                            </span>
                          </Link>
                        </div>
                      </div>

                      {/* Right Column (Larger): 16:10 Rounded Media Frame (Dimmed ONLY when inactive) */}
                      <div className="col-span-7 flex items-center justify-center">
                        <ProjectMediaFrame
                          project={project}
                          dimmed={!isActive}
                          sizes="(max-width: 1200px) 52vw, 680px"
                          className="w-full max-h-[calc(min(66svh,640px)-56px)]"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Compact Pinned Footer Controls & GitHub Link */}
          <div className="shrink-0 w-full max-w-7xl mx-auto px-6 lg:px-8 pt-2.5 border-t border-[var(--border-subtle)]/70 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)] z-20">
            <div className="flex items-center gap-3">
              <span>Scroll or use ← → keys</span>
              <span className="text-[var(--ink-secondary)]" aria-hidden="true">·</span>
              <a
                href="https://github.com/richards1928"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-primary)] hover:underline font-semibold"
              >
                More on GitHub ↗
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous project"
                className="px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[32px]"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex === maxIndex}
                aria-label="Next project"
                className="px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer min-h-[32px]"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MOBILE & TABLET (< 900px) OR prefers-reduced-motion: Vertical List — No Pinning
          ========================================================================= */}
      <div
        data-testid="work-vertical-list"
        className={
          reducedMotion
            ? "section-spacing px-4 min-[390px]:px-6 sm:px-8 max-w-4xl mx-auto space-y-10 dock-safe-gutter"
            : "min-[900px]:hidden section-spacing px-4 min-[390px]:px-6 sm:px-8 max-w-3xl mx-auto space-y-10"
        }
      >
        {/* Section Header */}
        <div className="pb-5 border-b border-[var(--border-subtle)] space-y-3">
          <div className="flex items-center justify-between text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
              <span className="font-semibold text-[var(--ink-primary)] tabular-nums">02 / WORK</span>
            </div>
            <span className="text-[var(--accent-primary)] font-semibold tabular-nums">0{totalProjects} PROJECTS</span>
          </div>

          <h2 className="font-serif text-3xl min-[390px]:text-4xl sm:text-5xl text-[var(--ink-primary)] font-normal leading-[1.08] tracking-tight">
            Selected <span className="italic font-serif text-[var(--accent-primary)]">work</span> &amp; platforms.
          </h2>
          <p className="font-sans text-base text-[var(--ink-secondary)] leading-relaxed">
            Client websites and products shipped in Hyderabad.
          </p>
        </div>

        {/* Vertical Stack of Identical Compact Cards */}
        <div ref={mobileListRef} className="space-y-8">
          {projectsData.map((project) => (
            <article
              key={project.slug}
              data-project-slug={project.slug}
              data-testid={`work-card-mobile-${project.slug}`}
              className="rounded-3xl p-5 sm:p-6 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-tactile-card space-y-5"
            >
              {/* 16:10 Media Frame */}
              <ProjectMediaFrame
                project={project}
                sizes="(max-width: 640px) calc(100vw - 72px), 680px"
              />

              {/* Project Meta & Content */}
              <div className="space-y-3">
                <div className="flex items-baseline justify-between text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-base text-[var(--accent-primary)] font-semibold leading-none tabular-nums">
                      {project.number}
                    </span>
                    <span className="text-[var(--ink-secondary)]" aria-hidden="true">/</span>
                    <span className="text-[var(--ink-primary)] font-medium">{project.category}</span>
                  </div>
                  <span className="text-xs tabular-nums">{project.year}</span>
                </div>

                <h3 className="font-serif text-2xl min-[390px]:text-3xl text-[var(--ink-primary)] font-normal leading-tight">
                  {project.title}
                </h3>

                <p className="font-sans text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  {project.outcome}
                </p>

                {/* 3-4 Concise Tech Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.cardTech.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-full bg-[var(--surface-secondary)]/85 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 flex-1 min-w-[140px] px-5 py-3 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-sans font-medium uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] transition-colors min-h-[44px]"
                  >
                    <span>{project.ctaLabel}</span>
                    <span>↗</span>
                  </a>

                  <Link
                    href={`/work/${project.slug}`}
                    className="inline-flex items-center justify-center gap-2 flex-1 min-w-[150px] px-5 py-3 rounded-full border border-[var(--ink-primary)]/35 bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs font-sans font-medium uppercase tracking-wider hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors min-h-[44px]"
                  >
                    <span>Read case study</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Mobile GitHub Footer Link */}
        <div className="pt-2 text-center">
          <a
            href="https://github.com/richards1928"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition-colors min-h-[44px]"
          >
            <span>More on GitHub</span>
            <span>↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
