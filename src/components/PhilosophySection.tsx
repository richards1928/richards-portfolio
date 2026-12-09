"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { InkUnderline, RevealLine } from "@/components/EditorialHeading";
import ProcessMorphMockup, { type ProcessStep } from "@/components/ProcessMorphMockup";

interface ProcessFolder {
  step: ProcessStep;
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
    step: 0,
    tabLabel: "First",
    num: "01",
    title: "Listen",
    subtitle: "closely",
    description:
      "Every project starts with a direct conversation about goals, audience, and constraints before writing a line of code.",
    tags: ["Brief", "Audience", "Data Model"],
    bgStyle: "bg-[var(--surface-folder-1)]",
    tabBgStyle: "bg-[var(--surface-folder-1)]",
  },
  {
    step: 1,
    tabLabel: "Then",
    num: "02",
    title: "Sketch",
    subtitle: "in code",
    description:
      "Layouts, type scales, and motion prototypes take shape directly in the browser so we can test how things feel early.",
    tags: ["Layout", "Typography", "Prototypes"],
    bgStyle: "bg-[var(--surface-folder-2)]",
    tabBgStyle: "bg-[var(--surface-folder-2)]",
  },
  {
    step: 2,
    tabLabel: "Next",
    num: "03",
    title: "Build",
    subtitle: "to last",
    description:
      "Fast, accessible, type-safe code with clear structure, reliable databases, and minimal unnecessary dependencies.",
    tags: ["Next.js", "React 19", "PostgreSQL"],
    bgStyle: "bg-[var(--surface-folder-3)]",
    tabBgStyle: "bg-[var(--surface-folder-3)]",
  },
  {
    step: 3,
    tabLabel: "Finally",
    num: "04",
    title: "Refine",
    subtitle: "every detail",
    description:
      "Pacing, mobile touch targets, contrast, and load speed are checked and tuned until the whole site feels effortless.",
    tags: ["Contrast", "Mobile QA", "Performance"],
    bgStyle: "bg-[var(--surface-folder-4)]",
    tabBgStyle: "bg-[var(--surface-folder-4)]",
  },
];

const HEADER_HEIGHT = 80;
const DESKTOP_MIN_WIDTH = 900;

export default function PhilosophySection() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.1 });
  const pinnedRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState<ProcessStep>(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsDesktop(window.innerWidth >= DESKTOP_MIN_WIDTH);
      setReducedMotion(mq.matches);
    };
    sync();
    window.addEventListener("resize", sync, { passive: true });
    mq.addEventListener("change", sync);
    return () => {
      window.removeEventListener("resize", sync);
      mq.removeEventListener("change", sync);
    };
  }, []);

  // Sync pinned scroll progress (~1.55svh) to the 4 morphing states (disabled under reduced motion)
  useEffect(() => {
    if (!isDesktop || reducedMotion || typeof window === "undefined") return;

    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const container = pinnedRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const stickyH = Math.max(1, window.innerHeight - HEADER_HEIGHT);
      const scrollable = Math.max(1, rect.height - stickyH);
      const progress = Math.max(0, Math.min(1, (HEADER_HEIGHT - rect.top) / scrollable));

      setScrollPct(Math.round(progress * 100));
      const nextStep = Math.min(3, Math.floor(progress * 3.999)) as ProcessStep;
      setActiveStep(nextStep);
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isDesktop, reducedMotion]);

  const jumpToStep = useCallback((step: ProcessStep) => {
    const container = pinnedRef.current;
    if (!container || typeof window === "undefined") {
      setActiveStep(step);
      return;
    }
    const rect = container.getBoundingClientRect();
    const stickyH = Math.max(1, window.innerHeight - HEADER_HEIGHT);
    const scrollable = Math.max(1, rect.height - stickyH);
    const startY = window.scrollY + rect.top - HEADER_HEIGHT;
    const targetY = startY + ((step + 0.12) / 4) * scrollable;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
    setActiveStep(step);
  }, []);

  const renderDesktopCard = (folder: ProcessFolder) => {
    const isActive = activeStep === folder.step;
    return (
      <button
        key={folder.num}
        type="button"
        data-testid={`process-step-card-${folder.step}`}
        data-active={isActive ? "true" : "false"}
        aria-pressed={isActive}
        onClick={() => jumpToStep(folder.step)}
        className={`w-full text-left flex flex-col transition-all duration-350 cursor-pointer ${
          isActive ? "opacity-100 scale-100" : "opacity-65 hover:opacity-90 scale-[0.98]"
        }`}
      >
        <div className="flex items-end">
          <div
            className={`px-3 py-1 rounded-t-lg border-t border-x text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              isActive
                ? "border-[var(--accent-primary)] bg-[var(--accent-fill)] text-[#FFFCF7]"
                : `border-[var(--border-strong)] text-[var(--ink-primary)] ${folder.tabBgStyle}`
            }`}
          >
            <span>{folder.tabLabel}</span>
            <span className="font-semibold tabular-nums">{folder.num}</span>
          </div>
          <div
            className={`flex-1 h-2 border-b ${
              isActive ? "border-[var(--accent-primary)]" : "border-[var(--border-strong)]"
            }`}
          />
        </div>

        <div
          className={`rounded-b-2xl rounded-tr-2xl p-4 xl:p-5 border transition-all duration-350 space-y-2.5 ${
            folder.bgStyle
          } ${
            isActive
              ? "border-[var(--accent-primary)] shadow-[0_14px_30px_rgba(114,47,66,0.12)]"
              : "border-[var(--border-strong)] shadow-tactile-folder"
          }`}
        >
          <h3 className="font-serif text-xl xl:text-2xl text-[var(--ink-primary)] font-normal leading-tight">
            <span className="font-medium">{folder.title}</span>{" "}
            <span className="italic text-[var(--ink-secondary)]">{folder.subtitle}</span>
          </h3>
          <p className="font-sans text-sm xl:text-[15px] text-[var(--ink-primary)] leading-snug line-clamp-3">
            {folder.description}
          </p>
          <div className="pt-2 border-t border-[var(--border-strong)]/75 flex flex-wrap gap-1">
            {folder.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded bg-[var(--surface-card)]/90 border border-[var(--border-strong)] text-xs font-mono text-[var(--ink-primary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </button>
    );
  };

  return (
    <section
      id="process"
      aria-label="How I Work — Process"
      className="relative scroll-mt-20 z-10"
    >
      {/* =========================================================================
          DESKTOP (>= 900px, disabled under prefers-reduced-motion): Pinned 4-Step Morphing Showcase
          ========================================================================= */}
      <div
        ref={pinnedRef}
        data-testid="process-pinned-wrapper"
        className={reducedMotion ? "hidden" : "hidden min-[900px]:block relative h-[150svh]"}
      >
        <div className="sticky top-20 h-[calc(100svh-80px)] w-full overflow-hidden flex flex-col justify-between py-5 lg:py-6 px-6 lg:px-8 max-w-7xl mx-auto dock-safe-gutter">
          {/* Compact Pinned Section Header */}
          <div
            ref={headerRef}
            className="pb-4 border-b border-[var(--border-subtle)] flex flex-wrap items-end justify-between gap-4 shrink-0"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
                <span className="font-semibold text-[var(--ink-primary)] tabular-nums">03 / PROCESS</span>
              </div>
              <h2 className="font-serif text-3xl lg:text-4xl xl:text-5xl text-[var(--ink-primary)] font-normal leading-[1.04] tracking-tight">
                <RevealLine inView={headerInView} delayMs={0}>
                  How I{" "}
                  <InkUnderline
                    inView={headerInView}
                    delayMs={240}
                    className="italic font-serif text-[var(--accent-primary)]"
                  >
                    work
                  </InkUnderline>
                  .
                </RevealLine>
              </h2>
            </div>

            {/* Active Step Indicator + Mini Progress Bar */}
            <div className="flex items-center gap-3">
              <span
                data-testid="process-step-indicator"
                className="px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] tabular-nums"
              >
                {folders[activeStep].num} / 04 · {folders[activeStep].title}
              </span>
              <div
                className="w-20 h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden"
                aria-hidden="true"
              >
                <div
                  style={{ width: `${Math.max(12, scrollPct)}%` }}
                  className="h-full bg-[var(--accent-fill)] rounded-full transition-[width] duration-150"
                />
              </div>
            </div>
          </div>

          {/* Triptych Stage: Left Cards (01, 02) — Center Morphing Mockup — Right Cards (03, 04) */}
          <div className="flex-1 min-h-0 py-4 grid grid-cols-12 gap-4 xl:gap-6 items-center">
            <div className="col-span-3 flex flex-col gap-3.5 justify-center">
              {renderDesktopCard(folders[0])}
              {renderDesktopCard(folders[1])}
            </div>

            <div className="col-span-6 flex flex-col items-center justify-center">
              <ProcessMorphMockup step={activeStep} />
            </div>

            <div className="col-span-3 flex flex-col gap-3.5 justify-center">
              {renderDesktopCard(folders[2])}
              {renderDesktopCard(folders[3])}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MOBILE & TABLET (< 900px) OR prefers-reduced-motion: Simple Vertical List of All 4 States
          ========================================================================= */}
      <div
        data-testid="process-vertical-list"
        className={
          reducedMotion
            ? "section-spacing px-4 min-[390px]:px-6 sm:px-8 max-w-4xl mx-auto space-y-10 dock-safe-gutter"
            : "min-[900px]:hidden section-spacing px-4 min-[390px]:px-6 sm:px-8 max-w-3xl mx-auto space-y-10"
        }
      >
        <div className="pb-6 border-b border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center justify-between text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
              <span className="font-semibold text-[var(--ink-primary)] tabular-nums">03 / PROCESS</span>
            </div>
            <span className="px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
              4-Step Workflow
            </span>
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl text-[var(--ink-primary)] font-normal leading-[1.06] tracking-tight">
            How I <span className="italic font-serif text-[var(--accent-primary)]">work</span>.
          </h2>
          <p className="font-sans text-base text-[var(--ink-secondary)] leading-relaxed">
            Four straightforward steps from first conversation to launch.
          </p>
        </div>

        <div className="space-y-8">
          {folders.map((folder) => (
            <div key={folder.num} className="space-y-3">
              <div className="flex items-end">
                <div
                  className={`px-4 py-1.5 rounded-t-xl border-t border-x border-[var(--border-strong)] text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] ${folder.tabBgStyle} flex items-center gap-2`}
                >
                  <span>{folder.tabLabel}</span>
                  <span className="font-semibold text-[var(--accent-primary)] tabular-nums">
                    {folder.num}
                  </span>
                </div>
                <div className="flex-1 h-3 border-b border-[var(--border-strong)]" />
              </div>

              <div
                className={`rounded-b-2xl rounded-tr-2xl p-5 sm:p-6 border border-[var(--border-strong)] ${folder.bgStyle} shadow-tactile-folder space-y-5`}
              >
                <div className="space-y-2">
                  <h3 className="font-serif text-3xl text-[var(--ink-primary)] font-normal leading-tight">
                    <span className="font-medium">{folder.title}</span>{" "}
                    <span className="italic text-[var(--ink-secondary)]">{folder.subtitle}</span>
                  </h3>
                  <p className="font-sans text-[15px] text-[var(--ink-primary)] leading-relaxed">
                    {folder.description}
                  </p>
                </div>

                <ProcessMorphMockup step={folder.step} compact />

                <div className="pt-3 border-t border-[var(--border-strong)]/80 flex flex-wrap gap-1.5">
                  {folder.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md bg-[var(--surface-card)]/85 border border-[var(--border-strong)] text-xs font-mono text-[var(--ink-primary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
