"use client";

import { useInView } from "@/hooks/useInView";
import { InkUnderline, RevealLine } from "@/components/EditorialHeading";

export default function EducationSection() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.05, rootMargin: "0px" });
  const [cardRef, cardInView] = useInView<HTMLDivElement>({ threshold: 0.05, rootMargin: "0px" });

  const academicDisciplines = [
    "Machine Learning & Statistical Modeling",
    "Data Structures & Algorithms",
    "Relational Database Systems",
    "Discrete Mathematics",
    "Computer Organization & Architecture",
    "Object-Oriented Software Engineering",
  ];

  return (
    <section
      id="education"
      aria-label="Education and Academic Background"
      className="relative section-spacing px-4 min-[390px]:px-6 sm:px-8 bg-[var(--surface-canvas)] scroll-mt-20 z-10 overflow-x-clip dock-safe-gutter"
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
              <span className="font-semibold text-[var(--ink-primary)] tabular-nums">05 / EDUCATION</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
              CMR Engineering College · Hyderabad
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[var(--ink-primary)] font-normal leading-[1.06] tracking-tight">
                <RevealLine inView={headerInView} delayMs={0}>
                  Education &amp;{" "}
                  <InkUnderline inView={headerInView} delayMs={260} className="italic text-[var(--accent-primary)]">
                    background
                  </InkUnderline>
                  .
                </RevealLine>
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base text-[var(--ink-secondary)] leading-relaxed">
                Undergraduate degree in computer science and machine learning in Hyderabad.
              </p>
            </div>
          </div>
        </div>

        {/* Education Card (Single CGPA Occurrence on the Entire Site) */}
        <div
          ref={cardRef}
          className={`bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-3xl p-7 sm:p-10 lg:p-12 shadow-[0_20px_50px_rgba(41,37,31,0.04)] space-y-8 transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_30px_70px_rgba(41,37,31,0.08)] ${
            cardInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[var(--border-subtle)]/70 text-xs font-mono text-[var(--ink-secondary)]">
            <span className="px-3 py-1.5 rounded-full bg-[var(--surface-secondary)] text-[var(--ink-primary)] font-medium text-xs tracking-wider">
              B.Tech CSE (AI &amp; ML), 2024–2028 · freelancing since mid-2026
            </span>
            <span className="text-[var(--accent-primary)] font-semibold">CMR Engineering College, Hyderabad</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Degree & Institution */}
            <div className="lg:col-span-8 space-y-4">
              <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[var(--ink-primary)] font-normal tracking-tight">
                Bachelor of Technology (B.Tech)
              </h3>
              <p className="font-sans text-lg sm:text-xl text-[var(--accent-primary)] font-medium">
                Computer Science &amp; Engineering — AI &amp; Machine Learning (CSM)
              </p>
              <p className="font-sans text-[15px] sm:text-base text-[var(--ink-primary)] leading-relaxed max-w-2xl">
                Four-year undergraduate program covering core computer science, machine learning, databases, and software engineering alongside active freelance client work.
              </p>
            </div>

            {/* CGPA Display (Only appearance of CGPA across the portfolio) */}
            <div className="lg:col-span-4 bg-[var(--surface-canvas)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8 text-center space-y-2 transition-transform duration-500 hover:scale-[1.02]">
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)] font-medium">
                Current CGPA
              </span>
              <div className="font-mono text-4xl sm:text-5xl text-[var(--ink-primary)] font-semibold tabular-nums">
                8.56<span className="text-xl text-[var(--ink-secondary)] font-normal"> / 10</span>
              </div>
              <p className="text-xs font-mono text-[var(--accent-primary)] font-semibold pt-1">
                Cumulative Grade Point Average
              </p>
              <div className="pt-2 text-xs font-mono text-[var(--ink-secondary)] border-t border-[var(--border-subtle)]/80">
                Expected Graduation: 2028
              </div>
            </div>
          </div>

          {/* Academic Coursework Tags */}
          <div className="pt-6 border-t border-[var(--border-subtle)]/70 space-y-3">
            <p className="text-xs uppercase tracking-wider text-[var(--ink-secondary)] font-mono font-medium">
              Core Coursework
            </p>
            <div className="flex flex-wrap gap-2.5">
              {academicDisciplines.map((item) => (
                <span
                  key={item}
                  className="px-3.5 py-1.5 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)] hover:bg-[var(--surface-card)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
