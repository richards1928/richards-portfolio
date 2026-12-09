"use client";

export type ProcessStep = 0 | 1 | 2 | 3;

const STEP_LABELS: Record<ProcessStep, string> = {
  0: "01 · Discovery Notes",
  1: "02 · Wireframe Layout",
  2: "03 · Live Code & UI",
  3: "04 · Polished Motion & QA",
};

export default function ProcessMorphMockup({
  step,
  compact = false,
}: {
  step: ProcessStep;
  compact?: boolean;
}) {
  const isListen = step === 0;
  const isSketch = step === 1;
  const isBuild = step === 2;
  const isRefine = step === 3;
  const showUiBlocks = step >= 1;
  const isStyledUi = step >= 2;

  return (
    <div
      data-testid={compact ? `process-mockup-mobile-${step}` : "process-morph-mockup"}
      data-step={String(step)}
      className={`relative w-full aspect-[16/10] rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        isRefine
          ? "bg-[var(--surface-card)] border-[var(--accent-primary)]/45 shadow-[0_22px_50px_rgba(114,47,66,0.14)]"
          : isBuild
          ? "bg-[var(--surface-card)] border-[var(--border-subtle)] shadow-tactile-card"
          : isSketch
          ? "bg-[var(--surface-canvas)] border-[#C8B9A6] shadow-sm"
          : "bg-[var(--surface-folder-1)] border-[var(--border-subtle)] shadow-sm"
      }`}
    >
      {/* Subtle Notebook / Blueprint Grid (visible during Listen & Sketch, fades out in Build/Refine) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
          step <= 1 ? "opacity-35" : "opacity-0"
        } bg-[radial-gradient(#A66B78_1px,transparent_1px)] [background-size:16px_16px]`}
      />

      {/* Shared Top Window Bar (morphs from notebook header -> wireframe -> real editorial nav) */}
      <div
        className={`relative z-10 h-9 px-3.5 border-b flex items-center justify-between transition-colors duration-500 ${
          isStyledUi
            ? "bg-[var(--surface-canvas)]/90 border-[var(--border-subtle)]"
            : "bg-[var(--surface-secondary)]/65 border-[var(--border-subtle)]/80"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full transition-colors duration-500 ${
              isStyledUi ? "bg-[var(--accent-fill)]" : "bg-[#B8ADA0]"
            }`}
          />
          <span
            className={`w-2 h-2 rounded-full transition-colors duration-500 ${
              isStyledUi ? "bg-[var(--accent-soft)]/70" : "bg-[#CFC5B8]"
            }`}
          />
          <span className="w-2 h-2 rounded-full bg-[var(--border-subtle)]" />
        </div>

        <span className="text-xs font-mono text-[var(--ink-secondary)] tabular-nums truncate">
          {STEP_LABELS[step]}
        </span>

        <span
          className={`px-2 py-0.5 rounded-full text-xs font-mono transition-all duration-500 ${
            isRefine
              ? "bg-[var(--accent-fill)] text-[#FFFCF7]"
              : isBuild
              ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
              : "bg-[var(--surface-card)] text-[var(--ink-secondary)] border border-[var(--border-subtle)]"
          }`}
        >
          {isRefine ? "60fps" : isBuild ? "TSX" : isSketch ? "12-col" : "Notes"}
        </span>
      </div>

      {/* Main Morphing Stage */}
      <div className="relative h-[calc(100%-36px)] p-4 sm:p-5 flex flex-col justify-between">
        {/* =================================================================
            STATE 0 LAYER: LISTEN (Scribbled Notes & Angled Sticky Notes)
            ================================================================= */}
        <div
          aria-hidden={!isListen}
          className={`absolute inset-0 p-4 sm:p-6 flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            isListen
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95 pointer-events-none"
          }`}
        >
          {/* Hand-drawn connector scribbles */}
          <svg
            viewBox="0 0 400 220"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 118 76 Q 178 48, 212 82"
              fill="none"
              stroke="#722F42"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
            <path
              d="M 244 132 Q 204 176, 152 152"
              fill="none"
              stroke="#A66B78"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
            <path
              d="M 284 74 C 316 54, 344 74, 326 96"
              fill="none"
              stroke="#722F42"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.55"
            />
          </svg>

          <div className="relative w-full h-full grid grid-cols-2 gap-3 sm:gap-4 items-center">
            <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-folder-2)] border border-[var(--border-strong)] shadow-sm -rotate-2 space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
                Goal
              </p>
              <p className="font-serif text-base sm:text-lg text-[var(--ink-primary)] leading-snug">
                Fast site that turns visitors into calls.
              </p>
              <svg viewBox="0 0 110 8" className="w-24 h-2" aria-hidden="true">
                <path
                  d="M 2 5 Q 28 2, 54 5 T 108 4"
                  fill="none"
                  stroke="#722F42"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="p-3 sm:p-3.5 rounded-xl bg-[var(--surface-folder-2)] border border-[#DEC9C3] shadow-sm rotate-2 space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
                Audience
              </p>
              <p className="font-serif text-base sm:text-lg text-[var(--ink-primary)] leading-snug">
                Mobile-first clients on 4G networks.
              </p>
            </div>

            <div className="col-span-2 mx-auto w-[82%] p-3 rounded-xl bg-[var(--surface-card)] border border-dashed border-[#B8ADA0] shadow-xs -rotate-1 flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-[var(--ink-secondary)]">
                Scope: Schema · Copy · 3D · SEO
              </span>
              <span className="text-xs font-mono text-[var(--accent-primary)] font-semibold shrink-0">
                Brief ✓
              </span>
            </div>
          </div>
        </div>

        {/* =================================================================
            SHARED MORPHING UI CANVAS (Morphs cleanly across Sketch -> Build -> Refine)
            ================================================================= */}
        <div
          aria-hidden={!showUiBlocks}
          className={`relative flex-1 flex flex-col justify-between gap-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            showUiBlocks
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          {/* Top Hero Row inside Mockup */}
          <div className="grid grid-cols-12 gap-3 sm:gap-4 items-center flex-1 min-h-0">
            {/* Left Copy Block: Wireframe grey bars -> Real serif headline & CTA */}
            <div className="col-span-7 space-y-2.5">
              <div
                className={`transition-all duration-500 ${
                  isStyledUi
                    ? "text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold"
                    : "h-2.5 w-20 rounded-full bg-[#D6CDC2] text-transparent select-none"
                }`}
              >
                {isStyledUi ? "Client Platform" : "."}
              </div>

              <div
                className={`transition-all duration-500 ${
                  isStyledUi
                    ? "font-serif text-xl sm:text-2xl text-[var(--ink-primary)] leading-tight"
                    : "space-y-1.5"
                }`}
              >
                {isStyledUi ? (
                  <span>
                    Crafted to{" "}
                    <span className="italic text-[var(--accent-primary)]">perform</span>.
                  </span>
                ) : (
                  <>
                    <div className="h-4 w-[88%] rounded bg-[#CFC5B8]" />
                    <div className="h-4 w-[62%] rounded bg-[#D8CFC4]" />
                  </>
                )}
              </div>

              <div
                className={`transition-all duration-500 ${
                  isStyledUi
                    ? "text-xs font-sans text-[var(--ink-secondary)] leading-snug"
                    : "h-2.5 w-[78%] rounded bg-[#E0D8CE]"
                }`}
              >
                {isStyledUi ? "Sub-second load, AA contrast, clean APIs." : ""}
              </div>

              {/* Primary CTA Button morphs from grey wireframe rect -> dark espresso pill -> burgundy-hovered polished CTA */}
              <div className="pt-1 flex items-center gap-2">
                <span
                  className={`inline-flex items-center justify-center rounded-full text-xs font-mono transition-all duration-500 ${
                    isRefine
                      ? "px-3.5 py-1 bg-[var(--accent-fill)] text-[#FFFCF7] shadow-sm"
                      : isBuild
                      ? "px-3.5 py-1 bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                      : "h-6 w-20 bg-[#C8BEB2] text-transparent"
                  }`}
                >
                  {isStyledUi ? "Explore →" : "."}
                </span>
                <span
                  className={`inline-flex items-center justify-center rounded-full text-xs font-mono transition-all duration-500 ${
                    isStyledUi
                      ? "px-2.5 py-1 border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[var(--ink-primary)]"
                      : "h-6 w-14 bg-[#DDD5CB] text-transparent"
                  }`}
                >
                  {isStyledUi ? "Docs" : "."}
                </span>
              </div>
            </div>

            {/* Right Visual Frame: Dashed Wireframe X-box -> Styled Editorial Card */}
            <div
              className={`col-span-5 h-full min-h-[96px] rounded-xl border relative overflow-hidden flex items-center justify-center transition-all duration-500 ${
                isRefine
                  ? "bg-gradient-to-br from-[var(--surface-folder-1)] via-[var(--surface-folder-3)] to-[var(--surface-folder-4)] border-[var(--accent-primary)]/45 shadow-md"
                  : isBuild
                  ? "bg-[var(--surface-canvas)] border-[var(--border-subtle)]"
                  : "bg-[#E6DFD6] border-dashed border-[#B8ADA0]"
              }`}
            >
              {isSketch ? (
                <svg
                  viewBox="0 0 120 80"
                  className="w-full h-full stroke-[#B8ADA0]"
                  aria-hidden="true"
                >
                  <line x1="0" y1="0" x2="120" y2="80" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="120" y1="0" x2="0" y2="80" strokeWidth="1" strokeDasharray="3 3" />
                </svg>
              ) : (
                <div className="p-2.5 w-full space-y-1.5 text-center">
                  <div className="w-7 h-7 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] mx-auto flex items-center justify-center font-serif text-xs font-semibold">
                    RD
                  </div>
                  <div className="h-1.5 w-14 mx-auto rounded-full bg-[#29251F]/70" />
                  <div className="h-1.5 w-10 mx-auto rounded-full bg-[var(--accent-fill)]/50" />
                </div>
              )}
            </div>
          </div>

          {/* Bottom 3 Feature Tiles: Grey Wireframe Skeletons -> Styled Metric Pills */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "LCP", val: "0.7s" },
              { label: "CLS", val: "0.00" },
              { label: "A11y", val: "100" },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-lg px-2.5 py-1.5 border transition-all duration-500 ${
                  isRefine
                    ? "bg-[var(--surface-canvas)] border-[var(--accent-primary)]/35"
                    : isBuild
                    ? "bg-[var(--surface-canvas)] border-[var(--border-subtle)]"
                    : "bg-[#E6DFD6] border-[#D0C6B9]"
                }`}
              >
                {isStyledUi ? (
                  <div className="flex items-baseline justify-between gap-1 font-mono text-xs">
                    <span className="text-[var(--ink-secondary)]">{item.label}</span>
                    <span className="font-semibold text-[var(--accent-primary)] tabular-nums">{item.val}</span>
                  </div>
                ) : (
                  <div className="h-3 w-full rounded bg-[#D2C9BC]" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* =================================================================
            STATE 2 OVERLAY: BUILD (Code Snippets Flickering In)
            ================================================================= */}
        <div
          aria-hidden={!isBuild}
          className={`pointer-events-none absolute right-3 bottom-12 z-20 flex flex-col items-end gap-1.5 transition-all duration-400 motion-reduce:transition-none ${
            isBuild ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          <div className="px-2.5 py-1 rounded-lg bg-[#1B181A] text-[#F5F0E8] font-mono text-xs border border-[var(--accent-primary)]/60 shadow-md">
            <span className="text-[#E6C5CC]">export</span> async function Page()
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-[#1B181A] text-[#F5F0E8] font-mono text-xs border border-[#A66B78]/50 shadow-md">
            revalidate: <span className="text-[#E6C5CC]">3600</span> · Zod ✓
          </div>
        </div>

        {/* =================================================================
            STATE 3 OVERLAY: REFINE (Cubic-Bezier Easing-Curve Graph Overlay)
            ================================================================= */}
        <div
          aria-hidden={!isRefine}
          data-testid={compact ? undefined : "refine-easing-overlay"}
          className={`pointer-events-none absolute right-3 bottom-11 z-20 w-[148px] p-2.5 rounded-xl bg-[var(--surface-card)]/96 border border-[var(--accent-primary)]/45 shadow-lg transition-all duration-500 motion-reduce:transition-none ${
            isRefine ? "opacity-100 scale-100" : "opacity-0 scale-90"
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--accent-primary)] font-semibold mb-1">
            <span>ease-out</span>
            <span className="tabular-nums">0.16, 1, 0.3, 1</span>
          </div>
          <svg viewBox="0 0 120 62" className="w-full h-12 overflow-visible" aria-hidden="true">
            {/* Axes */}
            <line x1="8" y1="54" x2="112" y2="54" stroke="#DDD4C8" strokeWidth="1" />
            <line x1="8" y1="8" x2="8" y2="54" stroke="#DDD4C8" strokeWidth="1" />
            {/* Control handles */}
            <line x1="8" y1="54" x2="26" y2="8" stroke="#A66B78" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="112" y1="8" x2="40" y2="8" stroke="#A66B78" strokeWidth="1" strokeDasharray="2 2" />
            {/* Cubic bezier curve */}
            <path
              d="M 8 54 C 26 8, 40 8, 112 8"
              pathLength={1}
              fill="none"
              stroke="#722F42"
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{
                strokeDasharray: 1,
                strokeDashoffset: isRefine ? 0 : 1,
                transition: "stroke-dashoffset 680ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />
            <circle cx="8" cy="54" r="3" fill="#29251F" />
            <circle cx="112" cy="8" r="3.5" fill="#722F42" />
            <circle cx="26" cy="8" r="2.2" fill="#A66B78" />
          </svg>
        </div>
      </div>
    </div>
  );
}
