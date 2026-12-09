"use client";

import { useInView } from "@/hooks/useInView";
import { InkUnderline, RevealLine } from "@/components/EditorialHeading";

interface Pillar {
  num: string;
  title: string;
  role: string;
  description: string;
}

const QUICK_FACTS = [
  {
    label: "Location",
    value: "Hyderabad, India",
    note: "Available for remote & local clients",
  },
  {
    label: "Primary Role",
    value: "Full-Stack & 3D Engineer",
    note: "Next.js, PostgreSQL, Three.js",
  },
  {
    label: "Studio",
    value: "Co-founder, KADAK CODE",
    note: "Shipping websites & custom software",
    accent: true,
  },
  {
    label: "Shipped Work",
    value: "3+ Live Client Platforms",
    note: "Healthcare, furniture & education",
  },
];

export default function AboutSection() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.1 });
  const [identityRef, identityInView] = useInView<HTMLDivElement>({ threshold: 0.1 });
  const [pillarsRef, pillarsInView] = useInView<HTMLDivElement>({ threshold: 0.1 });

  const pillars: Pillar[] = [
    {
      num: "01",
      title: "Creative Developer",
      role: "Motion & Tactile Interfaces",
      description:
        "Focused on clean typography, smooth pacing, and responsive interfaces that feel clear and effortless on every screen size.",
    },
    {
      num: "02",
      title: "Full-Stack Engineer",
      role: "APIs, Databases & Apps",
      description:
        "Building complete web applications from relational schemas to client UI using Next.js, TypeScript, and PostgreSQL.",
    },
    {
      num: "03",
      title: "Business Builder",
      role: "Client Work & Ventures",
      description:
        "Co-founder at KADAK CODE, partnering directly with founders and local businesses to ship practical websites and software.",
    },
  ];

  return (
    <section
      id="about"
      aria-label="About Richards Dakarapu"
      className="relative section-spacing px-4 min-[390px]:px-6 sm:px-8 max-w-7xl mx-auto scroll-mt-20 z-10 overflow-x-clip dock-safe-gutter"
    >
      <div className="space-y-16 md:space-y-20">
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
              <span className="font-semibold text-[var(--ink-primary)] tabular-nums">01 / ABOUT</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
              Hyderabad, India
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[var(--ink-primary)] font-normal leading-[1.08] tracking-tight">
                <RevealLine inView={headerInView} delayMs={0}>
                  Crafting digital experiences
                </RevealLine>
                <RevealLine inView={headerInView} delayMs={110}>
                  with{" "}
                  <InkUnderline inView={headerInView} delayMs={280} className="italic font-normal text-[var(--accent-primary)]">
                    depth
                  </InkUnderline>
                  , clarity, and care.
                </RevealLine>
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base text-[var(--ink-secondary)] leading-relaxed">
                I design and build web products from the database up to the interface.
              </p>
            </div>
          </div>
        </div>

        {/* About Narrative + 2x2 Facts Grid (Replaces Duplicate Badge) */}
        <div
          ref={identityRef}
          className={`transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            identityInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] p-6 sm:p-10 lg:p-12 shadow-tactile-card">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[var(--border-subtle)]/80 text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
                <span>About Me</span>
              </div>
              <span>Open for Select Projects</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-8">
              {/* Left Column: Short About Paragraph + Core Stack */}
              <div className="lg:col-span-6 space-y-6">
                <p className="font-serif text-2xl sm:text-3xl text-[var(--ink-primary)] font-normal leading-snug tracking-tight">
                  A developer in Hyderabad who cares as much about clean architecture as how a page feels to use.
                </p>

                <p className="font-sans text-base text-[var(--ink-secondary)] leading-relaxed">
                  I work directly with founders and local businesses to ship fast websites, full-stack web apps, and interactive 3D showcases. Whether I am designing a PostgreSQL schema, building a Next.js storefront, or tuning a Three.js viewport, my goal is software that loads fast and feels effortless.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span className="px-3 py-1.5 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
                    Next.js App Router
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
                    TypeScript &amp; React 19
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
                    PostgreSQL &amp; Drizzle ORM
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
                    Three.js &amp; WebGL
                  </span>
                </div>
              </div>

              {/* Right Column: 2x2 Grid of Facts */}
              <div
                data-testid="about-facts-grid"
                className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {QUICK_FACTS.map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-2xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-5 space-y-2 transition-colors hover:border-[var(--accent-primary)]/50"
                  >
                    <p className="text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
                      {fact.label}
                    </p>
                    <p
                      className={`font-serif text-2xl font-normal leading-snug ${
                        fact.accent ? "text-[var(--accent-primary)]" : "text-[var(--ink-primary)]"
                      }`}
                    >
                      {fact.value}
                    </p>
                    <p className="font-sans text-[15px] text-[var(--ink-secondary)] leading-snug">
                      {fact.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* The 3 Core Pillars */}
        <div ref={pillarsRef} className="space-y-4">
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
            Core Disciplines
          </p>
          <div className="divide-y divide-[var(--border-subtle)]">
            {pillars.map((pillar, idx) => (
              <div
                key={pillar.num}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`group py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-baseline transition-all duration-500 hover:bg-[var(--surface-card)] px-4 rounded-xl ${
                  pillarsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}
              >
                <div className="lg:col-span-2 flex items-baseline gap-2">
                  <span className="font-mono text-xl sm:text-2xl font-semibold text-[var(--accent-primary)] tabular-nums">
                    {pillar.num}
                  </span>
                  <span className="text-xs font-mono text-[var(--ink-secondary)] uppercase tracking-wider">
                    ROLE
                  </span>
                </div>

                <div className="lg:col-span-4">
                  <h3 className="font-serif text-2xl sm:text-3xl text-[var(--ink-primary)] font-normal">
                    {pillar.title}
                  </h3>
                  <p className="text-xs font-mono text-[var(--ink-secondary)] uppercase tracking-wider mt-1">
                    {pillar.role}
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <p className="font-sans text-[15px] sm:text-base text-[var(--ink-primary)] leading-relaxed">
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
