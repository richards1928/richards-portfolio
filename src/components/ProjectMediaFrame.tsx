"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Project } from "@/data/projects";
import genesisCover from "../../public/work/genesis/cover.webp";
import magnusCover from "../../public/work/magnus/cover.webp";
import spoorthisCover from "../../public/work/spoorthis/cover.webp";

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
      {/* Static Screenshot (always visible until interactive demo mounts/loads) */}
      {project.coverImage ? (
        <Image
          src={project.coverImage}
          alt={project.coverAlt}
          fill
          priority={priority}
          placeholder="blur"
          sizes={sizes}
          className={`object-cover ${project.coverPosition}`}
        />
      ) : (
        /* TODO: Drop a custom studio screenshot at /public/work/kadak/cover.webp (or reel.mp4) to replace this live client-work collage */
        <div
          data-testid="kadak-collage"
          className="absolute inset-0 bg-gradient-to-br from-[var(--surface-canvas)] via-[var(--surface-secondary)] to-[var(--surface-folder-3)] overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-20 bg-[radial-gradient(#722F42_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none"
            aria-hidden="true"
          />

          <div className="absolute left-[4%] top-[8%] w-[52%] rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[0_14px_30px_rgba(41,37,31,0.14)] overflow-hidden -rotate-3">
            <div className="h-5 px-2.5 bg-[var(--surface-canvas)] border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-soft)]/70" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-subtle)]" />
              </div>
              <span className="font-mono text-[9px] text-[var(--ink-secondary)] truncate">
                genesisdiagnostic.in
              </span>
            </div>
            <div className="relative w-full aspect-[16/10]">
              <Image
                src={genesisCover}
                alt="Genesis Diagnostic client platform built by KADAK CODE"
                fill
                placeholder="blur"
                sizes="(max-width: 768px) 45vw, 320px"
                className="object-cover object-[14%_center]"
              />
            </div>
          </div>

          <div className="absolute right-[4%] top-[10%] w-[50%] rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[0_14px_30px_rgba(41,37,31,0.14)] overflow-hidden rotate-3">
            <div className="h-5 px-2.5 bg-[var(--surface-canvas)] border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-soft)]/70" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-subtle)]" />
              </div>
              <span className="font-mono text-[9px] text-[var(--ink-secondary)] truncate">
                spoorthisduckling.in
              </span>
            </div>
            <div className="relative w-full aspect-[16/10]">
              <Image
                src={spoorthisCover}
                alt="Spoorthi's The Duckling school website built by KADAK CODE"
                fill
                placeholder="blur"
                sizes="(max-width: 768px) 45vw, 320px"
                className="object-cover object-[18%_center]"
              />
            </div>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 bottom-[7%] w-[58%] rounded-xl bg-[var(--surface-card)] border border-[var(--accent-primary)]/35 shadow-[0_20px_42px_rgba(41,37,31,0.22)] overflow-hidden -rotate-1 z-10">
            <div className="h-5 px-2.5 bg-[#29251F] flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-soft)]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--surface-secondary)]/60" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--surface-secondary)]/35" />
              </div>
              <span className="font-mono text-[9px] text-[#F5F0E8] truncate">
                magnusofficefurniture.com
              </span>
            </div>
            <div className="relative w-full aspect-[16/10]">
              <Image
                src={magnusCover}
                alt="Magnus Office Furniture 3D showcase built by KADAK CODE"
                fill
                placeholder="blur"
                sizes="(max-width: 768px) 52vw, 380px"
                className="object-cover object-[10%_center]"
              />
            </div>
          </div>

          <div className="absolute bottom-3 left-3 z-10 px-3 py-1 rounded-full bg-[var(--btn-solid-bg)]/92 text-[var(--btn-solid-text)] border border-[var(--accent-primary)]/50 shadow-sm">
            <span className="font-mono text-xs uppercase tracking-wider">
              KADAK CODE · 3 Live Builds
            </span>
          </div>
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
