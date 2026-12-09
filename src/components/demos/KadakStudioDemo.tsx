"use client";

import { useState } from "react";
import Image from "next/image";
import genesisCover from "../../../public/work/genesis/cover.webp";
import magnusCover from "../../../public/work/magnus/cover.webp";
import spoorthisCover from "../../../public/work/spoorthis/cover.webp";

type ServiceKey = "business" | "ecommerce" | "webapp";

const SERVICES: Array<{
  key: ServiceKey;
  label: string;
  headline: string;
  metric: string;
  domain: string;
}> = [
  {
    key: "business",
    label: "Business site",
    headline: "Fast local SEO & lead funnels",
    metric: "99 Lighthouse · Sub-second load",
    domain: "genesisdiagnostic.in",
  },
  {
    key: "ecommerce",
    label: "E-commerce",
    headline: "Catalogues, 3D previews & checkout",
    metric: "3D WebGL · Instant inquiries",
    domain: "magnusofficefurniture.com",
  },
  {
    key: "webapp",
    label: "Web app",
    headline: "Custom dashboards, auth & PostgreSQL",
    metric: "Next.js · REST APIs · Drizzle",
    domain: "app.kadakcode.studio",
  },
];

export default function KadakStudioDemo({ isVisible }: { isVisible: boolean }) {
  const [active, setActive] = useState<ServiceKey>("business");
  const current = SERVICES.find((s) => s.key === active) ?? SERVICES[0];

  return (
    <div
      data-testid="demo-kadak"
      data-paused={isVisible ? "false" : "true"}
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-20 bg-[var(--surface-canvas)]/96 backdrop-blur-xs p-3 sm:p-4 flex flex-col justify-between gap-2.5 animate-fade-in"
    >
      {/* Top Service Picker Toggle (pr-28 keeps top-right Close Demo pill completely clear) */}
      <div className="flex flex-wrap items-center gap-2 pr-28">
        <div
          role="tablist"
          aria-label="KADAK CODE service preview"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border-subtle)]"
        >
          {SERVICES.map((svc) => {
            const isSelected = active === svc.key;
            return (
              <button
                key={svc.key}
                type="button"
                role="tab"
                data-testid={`kadak-service-${svc.key}`}
                aria-selected={isSelected}
                onClick={() => setActive(svc.key)}
                className={`px-2.5 py-1 rounded-full text-xs font-mono transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] shadow-xs"
                    : "text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                }`}
              >
                {svc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crossfading Browser Preview Stage */}
      <div className="relative flex-1 min-h-0 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm overflow-hidden flex flex-col">
        {/* Browser Chrome */}
        <div className="h-6 px-3 bg-[var(--surface-secondary)]/90 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" />
            <span className="w-2 h-2 rounded-full bg-[var(--accent-soft)]/70" />
            <span className="w-2 h-2 rounded-full bg-[var(--border-subtle)]" />
          </div>
          <span className="text-xs font-mono text-[var(--ink-secondary)] truncate">
            {current.domain}
          </span>
        </div>

        {/* Crossfade Panels */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          {/* 1. Business Site */}
          <div
            aria-hidden={active !== "business"}
            className={`absolute inset-0 transition-opacity duration-350 ${
              active === "business" ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="grid grid-cols-2 h-full gap-1.5 p-2 bg-[var(--surface-canvas)]">
              <div className="relative rounded-lg overflow-hidden border border-[var(--border-subtle)]">
                <Image
                  src={genesisCover}
                  alt="Genesis Diagnostic business website"
                  fill
                  sizes="260px"
                  className="object-cover object-[14%_center]"
                />
              </div>
              <div className="relative rounded-lg overflow-hidden border border-[var(--border-subtle)]">
                <Image
                  src={spoorthisCover}
                  alt="Spoorthi's The Duckling institutional website"
                  fill
                  sizes="260px"
                  className="object-cover object-[18%_center]"
                />
              </div>
            </div>
          </div>

          {/* 2. E-Commerce */}
          <div
            aria-hidden={active !== "ecommerce"}
            className={`absolute inset-0 transition-opacity duration-350 ${
              active === "ecommerce" ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="relative w-full h-full">
              <Image
                src={magnusCover}
                alt="Magnus Office Furniture e-commerce showcase"
                fill
                sizes="520px"
                className="object-cover object-[12%_center]"
              />
              <div className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-[var(--btn-solid-bg)]/92 text-[var(--btn-solid-text)] border border-[#A66B78]/50 text-xs font-mono">
                Executive Desk · ₹38,500 · In Stock
              </div>
            </div>
          </div>

          {/* 3. Web App Dashboard */}
          <div
            aria-hidden={active !== "webapp"}
            className={`absolute inset-0 p-3 bg-[var(--surface-card)] flex flex-col justify-between transition-opacity duration-350 ${
              active === "webapp" ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-subtle)]">
                <p className="text-xs font-mono text-[var(--ink-secondary)]">API Latency</p>
                <p className="font-mono text-base font-semibold text-[var(--accent-primary)] tabular-nums">
                  42ms
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-subtle)]">
                <p className="text-xs font-mono text-[var(--ink-secondary)]">Uptime</p>
                <p className="font-mono text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                  99.98%
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-subtle)]">
                <p className="text-xs font-mono text-[var(--ink-secondary)]">Queries</p>
                <p className="font-mono text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                  Typed
                </p>
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] font-mono text-xs flex items-center justify-between">
              <span>POST /api/orders · 200 OK</span>
              <span className="text-[#E6C5CC]">PostgreSQL</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Metric Strip */}
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[var(--ink-primary)] font-medium truncate">{current.headline}</span>
        <span className="text-[var(--accent-primary)] font-semibold shrink-0">{current.metric}</span>
      </div>
    </div>
  );
}
