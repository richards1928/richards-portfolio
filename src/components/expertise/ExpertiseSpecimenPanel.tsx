"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const GlslShaderPreview = dynamic(
  () => import("@/components/expertise/GlslShaderPreview"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#51202F] via-[#722F42] to-[#A66B78]" />
    ),
  }
);

const ThreeWireframePreview = dynamic(
  () => import("@/components/expertise/ThreeWireframePreview"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)]" />
    ),
  }
);

function SqlTypingPreview({ mode }: { mode: "postgres" | "drizzle" }) {
  const lines =
    mode === "postgres"
      ? [
          "SELECT slug, status FROM projects",
          "WHERE deployed = true",
          "ORDER BY launched_at DESC LIMIT 3;",
        ]
      : [
          "await db.select().from(projects)",
          "  .where(eq(projects.live, true))",
          "  .orderBy(desc(projects.year));",
        ];

  const fullText = lines.join("\n");
  const [charCount, setCharCount] = useState(fullText.length);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const t = setTimeout(() => setCharCount(fullText.length), 0);
      return () => clearTimeout(t);
    }

    const resetTimer = setTimeout(() => setCharCount(0), 0);
    const interval = setInterval(() => {
      setCharCount((prev) => {
        if (prev >= fullText.length) {
          clearInterval(interval);
          return fullText.length;
        }
        return prev + 3;
      });
    }, 24);

    return () => {
      clearTimeout(resetTimer);
      clearInterval(interval);
    };
  }, [fullText]);

  const showRows = charCount >= fullText.length * 0.72;

  return (
    <div
      data-testid={mode === "postgres" ? "specimen-postgres" : "specimen-drizzle"}
      className="w-full h-full rounded-xl bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] p-3 flex flex-col justify-between overflow-hidden font-mono text-xs"
    >
      <pre className="whitespace-pre-wrap leading-snug text-[#F5F0E8] m-0">
        {fullText.slice(0, charCount)}
        {charCount < fullText.length && (
          <span className="inline-block w-1.5 h-3.5 bg-[var(--accent-soft)] align-middle ml-0.5" />
        )}
      </pre>
      <div
        className={`pt-1.5 border-t border-[#564E46]/60 flex items-center justify-between gap-2 transition-opacity duration-300 ${
          showRows ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="text-[#E6C5CC] truncate">genesis · magnus · spoorthis</span>
        <span className="text-[#F5F0E8]/80 shrink-0 tabular-nums">3 rows · 4ms</span>
      </div>
    </div>
  );
}

function NextJsStreamingPreview() {
  return (
    <div
      data-testid="specimen-nextjs"
      className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-secondary)]">
        <span>RSC Pipeline</span>
        <span className="text-[var(--accent-primary)] font-semibold">App Router</span>
      </div>

      <div className="flex items-center justify-between gap-1.5 my-auto">
        <div className="px-2.5 py-2 rounded-lg bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-mono text-center">
          Server
        </div>
        <div className="flex-1 h-1 bg-[var(--border-subtle)] rounded-full overflow-hidden relative">
          <div className="h-full w-1/2 bg-[var(--accent-fill)] rounded-full animate-stream-packet" />
        </div>
        <div className="px-2.5 py-2 rounded-lg bg-[var(--accent-fill)] text-[#FFFCF7] text-xs font-mono text-center">
          Stream
        </div>
        <div className="flex-1 h-1 bg-[var(--border-subtle)] rounded-full overflow-hidden relative">
          <div
            style={{ animationDelay: "0.45s" }}
            className="h-full w-1/2 bg-[var(--accent-fill)] rounded-full animate-stream-packet"
          />
        </div>
        <div className="px-2.5 py-2 rounded-lg bg-[var(--surface-card)] border border-[var(--accent-primary)] text-[var(--ink-primary)] text-xs font-mono text-center">
          Client
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-mono text-[var(--ink-secondary)]">
        <span>0KB server deps</span>
        <span className="text-[var(--ink-primary)]">revalidate: 3600</span>
      </div>
    </div>
  );
}

function MotionCurvePreview() {
  return (
    <div
      data-testid="specimen-motion"
      className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-[var(--ink-primary)] font-semibold">Spring / Easing</span>
        <span className="text-[var(--accent-primary)] tabular-nums">0.16, 1, 0.3, 1</span>
      </div>

      <div className="relative flex-1 flex items-center justify-center">
        <svg viewBox="0 0 220 74" className="w-full h-[74px] overflow-visible" aria-hidden="true">
          <line x1="12" y1="62" x2="208" y2="62" stroke="#DDD4C8" strokeWidth="1" />
          <line x1="12" y1="10" x2="12" y2="62" stroke="#DDD4C8" strokeWidth="1" />
          <line x1="12" y1="62" x2="46" y2="10" stroke="#A66B78" strokeWidth="1" strokeDasharray="3 3" />
          <path
            d="M 12 62 C 46 10, 74 10, 208 10"
            fill="none"
            stroke="#722F42"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle r="5.5" fill="#722F42" stroke="#FFFCF7" strokeWidth="1.5">
            <animateMotion
              dur="2.2s"
              repeatCount="indefinite"
              path="M 12 62 C 46 10, 74 10, 208 10"
            />
          </circle>
        </svg>
      </div>
    </div>
  );
}

export default function ExpertiseSpecimenPanel({ techName }: { techName: string }) {
  const renderBody = () => {
    switch (techName) {
      case "Next.js (App Router)":
        return <NextJsStreamingPreview />;
      case "PostgreSQL & PostGIS":
        return <SqlTypingPreview key="postgres" mode="postgres" />;
      case "Drizzle ORM":
        return <SqlTypingPreview key="drizzle" mode="drizzle" />;
      case "GLSL Shaders":
        return <GlslShaderPreview />;
      case "Three.js & WebGL":
        return <ThreeWireframePreview />;
      case "Interaction Physics":
        return <MotionCurvePreview />;
      case "React 19 & TypeScript":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between font-mono text-xs">
            <span className="text-[var(--accent-primary)] font-semibold">Strict Type Contract</span>
            <code className="block p-2 rounded-lg bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--ink-primary)]">
              type Result&lt;T&gt; = &#123; ok: true; data: T &#125;
            </code>
            <span className="text-[var(--ink-secondary)]">0 implicit any · React 19 concurrent</span>
          </div>
        );
      case "Tailwind CSS":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between">
            <span className="text-xs font-mono text-[var(--ink-secondary)]">Palette Tokens</span>
            <div className="grid grid-cols-4 gap-2">
              {[
                { hex: "#F5F0E8", label: "Cream" },
                { hex: "#EAE2D6", label: "Sand" },
                { hex: "#722F42", label: "Wine" },
                { hex: "#29251F", label: "Ink" },
              ].map((s) => (
                <div key={s.hex} className="space-y-1 text-center">
                  <div
                    style={{ backgroundColor: s.hex }}
                    className="h-9 rounded-lg border border-[var(--border-subtle)]"
                  />
                  <span className="text-xs font-mono text-[var(--ink-primary)] block">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case "Vite & Modern Tooling":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between font-mono text-xs">
            <div className="flex justify-between text-[var(--ink-secondary)]">
              <span>Bundle Pipeline</span>
              <span className="text-[var(--accent-primary)] font-semibold">Turbopack / ESM</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-16 text-[var(--ink-primary)]">Initial</span>
                <div className="flex-1 h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                  <div className="w-[28%] h-full bg-[var(--accent-fill)]" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-16 text-[var(--ink-primary)]">3D Chunk</span>
                <div className="flex-1 h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                  <div className="w-[64%] h-full bg-[var(--accent-soft)]" />
                </div>
              </div>
            </div>
            <span className="text-[var(--ink-secondary)]">Dynamic code-splitting active</span>
          </div>
        );
      case "HTML5 & Web A11y":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--ink-primary)] font-semibold">WCAG AA Contrast</span>
              <span className="px-2 py-0.5 rounded bg-[var(--accent-fill)] text-[#FFFCF7]">7.19:1</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border-2 border-[var(--accent-primary)] text-[var(--ink-primary)]">
                Tab Focus Ring
              </span>
              <span className="text-[var(--ink-secondary)]">role=&quot;tablist&quot;</span>
            </div>
            <span className="text-[var(--ink-secondary)]">Skip link · Reduced motion</span>
          </div>
        );
      case "Node.js & Express":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] p-3 flex flex-col justify-between font-mono text-xs">
            <span className="text-[#E6C5CC]">POST /api/contact</span>
            <div className="space-y-1">
              <p>→ Zod schema validate (1ms)</p>
              <p>→ Resend dispatch (200 OK)</p>
            </div>
            <span className="text-[#F5F0E8]/80">Typed Route Handlers</span>
          </div>
        );
      case "Python":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] p-3 flex flex-col justify-between font-mono text-xs">
            <span className="text-[#E6C5CC]">pipeline.py</span>
            <p className="leading-snug">
              img.thumbnail((1600, 1000))
              <br />
              img.save(&quot;cover.webp&quot;, quality=80)
            </p>
            <span className="text-[#F5F0E8]/80">Asset &amp; data automation</span>
          </div>
        );
      case "RESTful APIs":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--accent-primary)] font-semibold">200 OK · JSON</span>
              <span className="text-[var(--ink-secondary)]">Zod Validated</span>
            </div>
            <p className="p-2 rounded bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--ink-primary)]">
              &#123; &quot;ok&quot;: true, &quot;mode&quot;: &quot;resend&quot; &#125;
            </p>
            <span className="text-[var(--ink-secondary)]">Explicit error contracts</span>
          </div>
        );
      case "HTML5 Canvas":
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between">
            <span className="text-xs font-mono text-[var(--accent-primary)] font-semibold">2D Ink Trail</span>
            <svg viewBox="0 0 220 60" className="w-full h-14" aria-hidden="true">
              <path
                d="M 10 42 Q 55 8, 108 32 T 210 22"
                fill="none"
                stroke="#722F42"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.75"
              />
              <circle cx="210" cy="22" r="4.5" fill="#722F42" />
            </svg>
            <span className="text-xs font-mono text-[var(--ink-secondary)]">rAF pooled trails · 0% idle</span>
          </div>
        );
      default:
        return (
          <div className="w-full h-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between">
            <span className="text-xs font-mono text-[var(--ink-secondary)]">Type Specimen</span>
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-4xl text-[var(--ink-primary)]">
                Aa <span className="italic text-[var(--accent-primary)]">Bb</span>
              </span>
              <span className="font-mono text-xs text-[var(--accent-primary)]">Cormorant + Mono</span>
            </div>
            <span className="text-xs font-mono text-[var(--ink-secondary)]">Editorial hierarchy &amp; print rhythm</span>
          </div>
        );
    }
  };

  return (
    <div
      data-testid="expertise-specimen-panel"
      data-tech={techName}
      className="h-[200px] rounded-2xl bg-[var(--surface-folder-1)] border border-[var(--border-subtle)] p-3 flex flex-col justify-between gap-2 overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 shrink-0">
        <span className="text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
          Live Specimen
        </span>
        <span className="text-xs font-mono text-[var(--accent-primary)] font-semibold truncate">
          {techName}
        </span>
      </div>
      <div className="flex-1 min-h-0">{renderBody()}</div>
    </div>
  );
}
