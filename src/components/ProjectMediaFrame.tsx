"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Project } from "@/data/projects";

// Code-split interactive demos — never loaded until card is active & interacted with
const Magnus3DDemo = dynamic(() => import("@/components/demos/Magnus3DDemo"), {
  ssr: false,
});
const GenesisSearchDemo = dynamic(() => import("@/components/demos/GenesisSearchDemo"), {
  ssr: false,
});
const SpoorthisDoodleDemo = dynamic(() => import("@/components/demos/SpoorthisDoodleDemo"), {
  ssr: false,
});
const KadakStudioDemo = dynamic(() => import("@/components/demos/KadakStudioDemo"), {
  ssr: false,
});

interface ProjectMediaFrameProps {
  project: Project;
  sizes: string;
  priority?: boolean;
  dimmed?: boolean;
  interactive?: boolean;
  className?: string;
}

const DEMO_HINTS: Record<string, string> = {
  magnus: "Interactive 3D",
  genesis: "Try test search",
  spoorthis: "Playful doodles",
  kadak: "Pick a service",
};

export default function ProjectMediaFrame({
  project,
  sizes,
  priority = false,
  dimmed = false,
  interactive = true,
  className = "",
}: ProjectMediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [tappedOpen, setTappedOpen] = useState(false);

  // Track viewport visibility so off-screen demos pause/unmount
  useEffect(() => {
    if (!interactive || typeof window === "undefined") return;
    const el = frameRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [interactive]);

  const isCardActive = !dimmed;
  const isDemoActive = interactive && isCardActive && inView && (engaged || tappedOpen);
  const shouldMountDemo =
    project.slug === "magnus"
      ? isDemoActive // Unmount WebGL when inactive or off-screen to save GPU memory
      : interactive && isCardActive && (engaged || tappedOpen);

  const hintLabel = DEMO_HINTS[project.slug];

  return (
    <div
      ref={frameRef}
      tabIndex={interactive && isCardActive ? 0 : -1}
      data-testid={`media-frame-${project.slug}`}
      data-demo-active={isDemoActive ? "true" : "false"}
      onMouseEnter={() => {
        if (interactive && isCardActive) setEngaged(true);
      }}
      onMouseLeave={() => {
        if (!tappedOpen) setEngaged(false);
      }}
      onFocus={() => {
        if (interactive && isCardActive) setEngaged(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null) && !tappedOpen) {
          setEngaged(false);
        }
      }}
      className={`relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-secondary)] shadow-tactile-card transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        dimmed ? "opacity-55" : "opacity-100"
      } ${className}`}
    >
      {/* Static Cover Visual (always visible until interactive demo mounts/loads) */}
      {project.coverImage && (
        <div
          style={project.coverBg ? { backgroundColor: project.coverBg } : undefined}
          className="absolute inset-0"
        >
          <Image
            src={project.coverImage}
            alt={project.coverAlt}
            fill
            priority={priority}
            placeholder="blur"
            sizes={sizes}
            className={
              project.coverFit === "contain"
                ? `object-contain p-3 sm:p-4 ${project.coverPosition}`
                : `object-cover ${project.coverPosition}`
            }
          />
        </div>
      )}

      {/* Lazy-Loaded Code-Split Interactive Demo */}
      {shouldMountDemo && project.slug === "magnus" && (
        <Magnus3DDemo isVisible={isDemoActive} />
      )}
      {shouldMountDemo && project.slug === "genesis" && (
        <GenesisSearchDemo isVisible={isDemoActive} />
      )}
      {shouldMountDemo && project.slug === "spoorthis" && (
        <SpoorthisDoodleDemo isVisible={isDemoActive} />
      )}
      {shouldMountDemo && project.slug === "kadak" && (
        <KadakStudioDemo isVisible={isDemoActive} />
      )}

      {/* Subtle Tap / Toggle Pill (enables touch activation on mobile & clean exit) */}
      {interactive && isCardActive && hintLabel && (
        <button
          type="button"
          data-testid={`demo-toggle-${project.slug}`}
          aria-pressed={isDemoActive}
          aria-label={
            isDemoActive
              ? `Close ${project.title} interactive preview`
              : `Open ${project.title} interactive preview: ${hintLabel}`
          }
          onClick={(e) => {
            e.stopPropagation();
            if (isDemoActive) {
              setTappedOpen(false);
              setEngaged(false);
            } else {
              setTappedOpen(true);
              setEngaged(true);
            }
          }}
          className={`absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider shadow-sm transition-colors cursor-pointer ${
            isDemoActive
              ? "bg-[var(--btn-solid-bg)]/92 text-[var(--btn-solid-text)] hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7]"
              : "bg-[var(--surface-card)]/95 text-[var(--ink-primary)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isDemoActive ? "bg-[var(--accent-soft)]" : "bg-[var(--accent-fill)]"
            }`}
            aria-hidden="true"
          />
          <span>{isDemoActive ? "Close demo" : hintLabel}</span>
        </button>
      )}
    </div>
  );
}
