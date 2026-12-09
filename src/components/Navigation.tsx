"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSitePreferences } from "@/context/SitePreferencesContext";

const OBSERVED_SECTION_IDS = [
  "hero",
  "about",
  "work",
  "process",
  "expertise",
  "education",
  "contact",
] as const;

const NAV_ITEMS = [
  { href: "#about", id: "about", label: "About", num: "01" },
  { href: "#work", id: "work", label: "Work", num: "02" },
  { href: "#process", id: "process", label: "Process", num: "03" },
  { href: "#expertise", id: "expertise", label: "Expertise", num: "04" },
  { href: "#contact", id: "contact", label: "Contact", num: "06" },
] as const;

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const { theme, toggleTheme, setPaletteOpen } = useSitePreferences();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });

  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // Track header scroll elevation & reduced-motion preference
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(motionQuery.matches);
    const handleScroll = () => setScrolled(window.scrollY > 20);

    updateMotion();
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    motionQuery.addEventListener("change", updateMotion);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      motionQuery.removeEventListener("change", updateMotion);
    };
  }, []);

  // IntersectionObserver scroll-spy targeting the viewport middle band (-40% top, -55% bottom)
  useEffect(() => {
    const elements = OBSERVED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const intersectingIds = new Set<string>();

    const pickActiveSection = () => {
      if (intersectingIds.size > 0) {
        // Choose the intersecting section whose bounds contain the viewport midpoint (42.5%)
        const midY = window.innerHeight * 0.425;
        let bestId: string | null = null;
        let bestDist = Infinity;

        for (const id of intersectingIds) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= midY && rect.bottom >= midY) {
            bestId = id;
            break;
          }
          const centerDist = Math.abs((rect.top + rect.bottom) / 2 - midY);
          if (centerDist < bestDist) {
            bestDist = centerDist;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveSection(bestId);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            intersectingIds.add(id);
          } else {
            intersectingIds.delete(id);
          }
        }
        pickActiveSection();
      },
      {
        rootMargin: "-40% 0px -55% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Sync URL hash with active section via history.replaceState (zero scroll jump)
  const hasUserScrolledRef = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const markScrolled = () => {
      hasUserScrolledRef.current = true;
    };
    window.addEventListener("scroll", markScrolled, { passive: true, once: true });
    return () => window.removeEventListener("scroll", markScrolled);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || window.location.pathname !== "/") return;
    // Don't overwrite an initial deep-link hash (e.g. /#contact) before the user scrolls
    if (!hasUserScrolledRef.current && window.location.hash) return;

    const targetHash = activeSection === "hero" ? "" : `#${activeSection}`;
    if (window.location.hash !== targetHash) {
      const nextUrl = targetHash
        ? `${window.location.pathname}${window.location.search}${targetHash}`
        : `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, "", nextUrl);
    }
  }, [activeSection]);

  // Measure active link for the shared sliding burgundy underline indicator
  const updateIndicator = useCallback(() => {
    const activeLink = linkRefs.current[activeSection];
    const listEl = listRef.current;

    if (!activeLink || !listEl) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const listRect = listEl.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const left = Math.round((linkRect.left - listRect.left) * 10) / 10;
    const width = Math.round(linkRect.width * 10) / 10;

    setIndicator({ left, width, visible: true });
  }, [activeSection]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateIndicator);
    window.addEventListener("resize", updateIndicator, { passive: true });
    document.fonts?.ready?.then(updateIndicator).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateIndicator);
    };
  }, [updateIndicator]);

  // Lock body scroll when mobile drawer is open & support Escape key
  useEffect(() => {
    if (mobileMenuOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileMenuOpen(false);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [mobileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[var(--surface-canvas)]/92 backdrop-blur-md border-b border-[var(--border-subtle)] shadow-[0_4px_20px_rgba(41,37,31,0.03)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Main Navigation"
        className="max-w-7xl mx-auto px-4 min-[390px]:px-6 sm:px-8 h-20 flex items-center justify-between gap-4 w-full"
      >
        {/* Brand */}
        <Link
          href="#hero"
          className="group flex items-center gap-2.5 text-[var(--ink-primary)] transition-opacity min-w-0 shrink-0"
          aria-label="Richards Dakarapu — Home"
        >
          <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)] group-hover:scale-125 transition-transform shrink-0" />
          <span className="font-serif text-lg sm:text-xl tracking-tight font-medium text-[var(--ink-primary)] whitespace-nowrap">
            Richards Dakarapu
          </span>
          <span className="hidden lg:inline-block text-xs font-sans uppercase tracking-wider text-[var(--ink-secondary)] pl-2 border-l border-[var(--border-subtle)] shrink-0">
            Creative Engineer
          </span>
        </Link>

        {/* Desktop Navigation with Shared Sliding Burgundy Underline */}
        <div className="hidden md:flex items-center gap-5 lg:gap-8">
          <ul
            ref={listRef}
            className="relative flex items-center gap-5 lg:gap-7 text-sm font-sans pb-0.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <Link
                    ref={(el) => {
                      linkRefs.current[item.id] = el;
                    }}
                    href={item.href}
                    data-testid={`nav-link-${item.id}`}
                    data-active={isActive ? "true" : "false"}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative py-1 px-0.5 transition-colors duration-200 inline-block whitespace-nowrap ${
                      isActive
                        ? "text-[var(--accent-primary)] font-medium"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}

            {/* Shared Sliding Burgundy Active Indicator */}
            <span
              data-testid="nav-active-indicator"
              aria-hidden="true"
              style={{
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
                opacity: indicator.visible ? 1 : 0,
                transition: reducedMotion
                  ? "opacity 150ms ease-out"
                  : "transform 360ms cubic-bezier(0.16, 1, 0.3, 1), width 360ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out",
              }}
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[var(--accent-fill)]"
            />
          </ul>

          {/* Developer Touches: ⌘K Command Palette Hint + Sun/Moon Theme Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="navbar-cmdk-btn"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette (Ctrl or Cmd + K)"
              title="Command palette (Ctrl/Cmd + K)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-mono text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer min-h-[36px]"
            >
              <span>⌘K</span>
            </button>

            <button
              type="button"
              data-testid="theme-toggle"
              aria-pressed={theme === "dark"}
              aria-label={theme === "dark" ? "Switch to day theme" : "Switch to night shift dark theme"}
              title={theme === "dark" ? "Night Shift (Dark)" : "Day (Light)"}
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 overflow-visible"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <g
                  style={{
                    transformOrigin: "12px 12px",
                    transform: theme === "dark" ? "rotate(40deg) scale(0.95)" : "rotate(0deg) scale(1)",
                    transition: reducedMotion ? "none" : "transform 360ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                >
                  {theme === "dark" ? (
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  ) : (
                    <>
                      <circle cx="12" cy="12" r="4.2" />
                      <line x1="12" y1="2.2" x2="12" y2="4.2" />
                      <line x1="12" y1="19.8" x2="12" y2="21.8" />
                      <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
                      <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
                      <line x1="2.2" y1="12" x2="4.2" y2="12" />
                      <line x1="19.8" y1="12" x2="21.8" y2="12" />
                      <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
                      <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
                    </>
                  )}
                </g>
              </svg>
            </button>
          </div>

          <Link
            href="#contact"
            className="group inline-flex items-center gap-2 px-4 lg:px-5 py-2.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-sans tracking-wide uppercase hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 min-h-[40px] whitespace-nowrap shrink-0"
          >
            <span>Let&apos;s Connect</span>
            <svg
              className="w-3.5 h-3.5 shrink-0 transform group-hover:translate-x-1 transition-transform duration-300"
              width="14"
              height="14"
              style={{ width: "14px", height: "14px", minWidth: "14px", minHeight: "14px" }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
        </div>

        {/* Mobile Controls: Theme Toggle + Hamburger Button */}
        <div className="md:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={theme === "dark"}
            aria-label={theme === "dark" ? "Switch to day theme" : "Switch to night shift dark theme"}
            className="w-11 h-11 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {theme === "dark" ? (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4.2" />
                  <line x1="12" y1="2.2" x2="12" y2="4.2" />
                  <line x1="12" y1="19.8" x2="12" y2="21.8" />
                  <line x1="2.2" y1="12" x2="4.2" y2="12" />
                  <line x1="19.8" y1="12" x2="21.8" y2="12" />
                </>
              )}
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="shrink-0 flex flex-col justify-center items-center w-11 h-11 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors cursor-pointer"
            style={{ width: "44px", height: "44px", minWidth: "44px", minHeight: "44px" }}
          >
            <div className="w-4 h-3.5 flex flex-col justify-between" style={{ width: "16px", height: "14px" }}>
              <span
                className={`h-0.5 bg-[var(--ink-primary)] rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "rotate-45 translate-y-1.5" : ""
                }`}
              />
              <span
                className={`h-0.5 bg-[var(--ink-primary)] rounded-full transition-opacity duration-200 ${
                  mobileMenuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`h-0.5 bg-[var(--ink-primary)] rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
                }`}
              />
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <div
        className={`md:hidden fixed inset-0 top-20 bg-[var(--surface-canvas)] z-40 flex flex-col justify-between px-6 py-8 border-t border-[var(--border-subtle)] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto translate-y-0"
            : "opacity-0 pointer-events-none -translate-y-4"
        }`}
      >
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-widest text-[var(--ink-secondary)] font-mono font-medium">
            Menu Navigation
          </p>
          <ul className="space-y-2">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <li
                  key={item.id}
                  style={{
                    transitionDelay: mobileMenuOpen ? `${idx * 45}ms` : "0ms",
                  }}
                  className={`transition-all duration-300 ease-out ${
                    mobileMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-3"
                  }`}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`group flex items-center justify-between py-3 text-2xl font-serif border-b border-[var(--border-subtle)]/60 hover:text-[var(--accent-primary)] hover:pl-2 transition-all duration-200 min-h-[48px] ${
                      isActive ? "text-[var(--accent-primary)]" : "text-[var(--ink-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)] transition-opacity duration-200 ${
                          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-xs font-mono text-[var(--ink-secondary)]">
                      {item.num}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-6 border-t border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center justify-between text-xs font-sans text-[var(--ink-secondary)]">
            <span>Hyderabad, India</span>
            <span>Available for Select Work</span>
          </div>

          <Link
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full py-3.5 text-center rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-sm font-sans tracking-wide flex items-center justify-center hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:shadow-md transition-all duration-300 min-h-[48px]"
          >
            Let&apos;s Connect
          </Link>
        </div>
      </div>
    </header>
  );
}
