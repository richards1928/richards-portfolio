"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import richardsProfile from "../../public/images/richards-profile.jpg";
import { SITE_CONFIG } from "@/config/siteConfig";
import type { GitHubContributionData } from "@/lib/githubContributions";
import { usePassport, type RecentStamp } from "@/context/PassportContext";
import { useSitePreferences } from "@/context/SitePreferencesContext";
import {
  PassportStampCell,
  PassportStampSvg,
  STAMP_CONFIGS,
} from "@/components/PassportStamps";
import VCardQrCode from "@/components/VCardQrCode";

interface IdentityCard3DProps {
  className?: string;
  showLanyard?: boolean;
  priority?: boolean;
  enableDocking?: boolean;
  githubGraph?: GitHubContributionData;
  hideWhenInHero?: boolean;
  onDockChange?: (docked: boolean) => void;
}

const DESKTOP_DOCK_MIN_WIDTH = 1280;
const DOCK_SCALE = 0.45;
const MAX_SWING_DEG = 6;
const MAX_TILT_DEG = 8;
const UNCLIP_PULL_PX = 110;

const GRAPH_COLORS = [
  "var(--graph-0)",
  "var(--graph-1)",
  "var(--graph-2)",
  "var(--graph-3)",
  "var(--graph-4)",
];

function softClamp(val: number, max: number): number {
  const sign = val < 0 ? -1 : 1;
  const abs = Math.abs(val);
  return sign * max * Math.tanh(abs / max);
}

/** Synthesizes a crisp mechanical lanyard unclip snap via Web Audio API (opt-in only). */
function playUnclipSnapSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Short metallic click oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.045);
    oscGain.gain.setValueAtTime(0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    // Crisp transient snap burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.035);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2400;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.25, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    setTimeout(() => {
      ctx.close().catch(() => { });
    }, 150);
  } catch {
    // Ignore audio context errors
  }
}

export default function IdentityCard3D({
  className = "",
  showLanyard = true,
  priority = false,
  enableDocking = false,
  githubGraph,
  hideWhenInHero = false,
  onDockChange,
}: IdentityCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const pendulumRef = useRef<HTMLDivElement>(null);
  const dragLayerRef = useRef<HTMLDivElement>(null);
  const strapRef = useRef<HTMLDivElement>(null);

  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isDocked, setIsDocked] = useState(false);
  const { soundEnabled, toggleSound } = useSitePreferences();
  const [isDragging, setIsDragging] = useState(false);
  const [pullCue, setPullCue] = useState<"idle" | "pulling" | "ready" | "unclipped">("idle");
  const [hydTime, setHydTime] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Desktop docked stamp toast + fly-into-badge + thunk feedback
  const [dockToast, setDockToast] = useState<{
    stamp: RecentStamp;
    phase: "show" | "fly";
  } | null>(null);
  const [badgeThunkKey, setBadgeThunkKey] = useState(0);

  // Drag + 2D spring-back physics refs (60fps, zero React re-renders per frame)
  const dragPhysRef = useRef({
    pointerId: -1,
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rafId: null as number | null,
    lastFrame: 0,
  });

  const {
    collectedSet,
    count: stampCount,
    total: totalStamps,
    isComplete,
    recentStamp,
    reducedMotion,
    resetStamps,
  } = usePassport();

  // Live Hyderabad IST clock for the back face
  useEffect(() => {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat("en-US", {
          timeZone: SITE_CONFIG.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        setHydTime(`${fmt.format(new Date())} IST`);
      } catch {
        setHydTime("IST");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  // Cleanup drag spring rAF on unmount
  useEffect(() => {
    const phys = dragPhysRef.current;
    return () => {
      if (phys.rafId !== null) cancelAnimationFrame(phys.rafId);
    };
  }, []);

  // Notify parent when docking state changes (used to hand off between 3D hero badge and 2D docked badge)
  useEffect(() => {
    onDockChange?.(isDocked);
  }, [isDocked, onDockChange]);

  // Trigger enlarged stamp toast next to docked badge -> fly into badge -> badge thunk
  useEffect(() => {
    if (!recentStamp) return;

    const showTimer = setTimeout(() => {
      setDockToast({ stamp: recentStamp, phase: "show" });
    }, 0);

    const flyTimer = setTimeout(() => {
      if (!reducedMotion) {
        setDockToast((prev) =>
          prev && prev.stamp.ts === recentStamp.ts ? { ...prev, phase: "fly" } : prev
        );
      }
    }, 1050);

    const thunkTimer = setTimeout(() => {
      setBadgeThunkKey((k) => k + 1);
    }, reducedMotion ? 80 : 1480);

    const hideTimer = setTimeout(() => {
      setDockToast((prev) => (prev && prev.stamp.ts === recentStamp.ts ? null : prev));
    }, reducedMotion ? 1900 : 1750);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(flyTimer);
      clearTimeout(thunkTimer);
      clearTimeout(hideTimer);
    };
  }, [recentStamp, reducedMotion]);

  // Docking state + 60fps scroll-velocity damped spring pendulum physics (>= 1280px only)
  useEffect(() => {
    if (!enableDocking || typeof window === "undefined") return;

    let rafId: number | null = null;
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let scrollVelocity = 0;

    let angle = 0;
    let angularVelocity = 0;
    let lastFrameTime = performance.now();

    const checkDock = () => {
      const desktop = window.innerWidth >= DESKTOP_DOCK_MIN_WIDTH;
      if (!desktop) {
        setIsDocked(false);
        return false;
      }
      const heroEl = document.getElementById("hero");
      const threshold = heroEl
        ? Math.max(320, heroEl.offsetHeight * 0.58)
        : Math.max(320, window.innerHeight * 0.58);
      const shouldDock = window.scrollY > threshold;
      setIsDocked(shouldDock);
      return shouldDock;
    };

    const applyTransform = (deg: number) => {
      if (pendulumRef.current) {
        pendulumRef.current.style.transform = `rotate(${deg.toFixed(3)}deg)`;
      }
    };

    const stepSpring = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      scrollVelocity *= Math.pow(0.04, dt);

      const targetAngle = Math.max(
        -MAX_SWING_DEG,
        Math.min(MAX_SWING_DEG, -scrollVelocity * 0.003)
      );

      const stiffness = 135;
      const damping = 15;
      const acceleration = -stiffness * (angle - targetAngle) - damping * angularVelocity;
      angularVelocity += acceleration * dt;
      angle = Math.max(-MAX_SWING_DEG, Math.min(MAX_SWING_DEG, angle + angularVelocity * dt));

      applyTransform(angle);

      const settled =
        Math.abs(angle) < 0.03 &&
        Math.abs(angularVelocity) < 0.05 &&
        Math.abs(scrollVelocity) < 4;

      if (!settled) {
        rafId = requestAnimationFrame(stepSpring);
      } else {
        angle = 0;
        angularVelocity = 0;
        applyTransform(0);
        rafId = null;
      }
    };

    const onScroll = () => {
      const docked = checkDock();
      const now = performance.now();
      const dt = Math.max(8, now - lastScrollTime) / 1000;
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      lastScrollTime = now;

      if (!docked || reducedMotion) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        angle = 0;
        angularVelocity = 0;
        applyTransform(0);
        return;
      }

      const instantVelocity = Math.max(-2400, Math.min(2400, dy / dt));
      scrollVelocity = scrollVelocity * 0.45 + instantVelocity * 0.55;

      if (rafId === null) {
        lastFrameTime = now;
        rafId = requestAnimationFrame(stepSpring);
      }
    };

    const onResize = () => {
      const docked = checkDock();
      if (!docked) {
        angle = 0;
        angularVelocity = 0;
        applyTransform(0);
      }
    };

    checkDock();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [enableDocking, reducedMotion]);

  // Apply 2D drag transform & elastic lanyard stretch directly to DOM (60fps)
  const applyDragTransform = useCallback((x: number, y: number) => {
    const rot = Math.max(-14, Math.min(14, -x * 0.11));
    if (dragLayerRef.current) {
      dragLayerRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    }
    if (strapRef.current) {
      const stretch = 1 + Math.max(0, y) / 72;
      strapRef.current.style.transform = `scaleY(${stretch.toFixed(3)})`;
    }
  }, []);

  // Release spring-back physics with realistic overshoot
  const startSpringBack = useCallback(() => {
    const phys = dragPhysRef.current;
    if (phys.rafId !== null) cancelAnimationFrame(phys.rafId);

    if (reducedMotion) {
      phys.x = 0;
      phys.y = 0;
      phys.vx = 0;
      phys.vy = 0;
      applyDragTransform(0, 0);
      return;
    }

    phys.lastFrame = performance.now();
    const stiffness = 195;
    const damping = 11.5; // underdamped for realistic lanyard overshoot

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - phys.lastFrame) / 1000));
      phys.lastFrame = now;

      const ax = -stiffness * phys.x - damping * phys.vx;
      const ay = -stiffness * phys.y - damping * phys.vy;
      phys.vx += ax * dt;
      phys.vy += ay * dt;
      phys.x += phys.vx * dt;
      phys.y += phys.vy * dt;

      applyDragTransform(phys.x, phys.y);

      const settled =
        Math.abs(phys.x) < 0.2 &&
        Math.abs(phys.y) < 0.2 &&
        Math.abs(phys.vx) < 1.2 &&
        Math.abs(phys.vy) < 1.2;

      if (!settled) {
        phys.rafId = requestAnimationFrame(tick);
      } else {
        phys.x = 0;
        phys.y = 0;
        phys.vx = 0;
        phys.vy = 0;
        applyDragTransform(0, 0);
        phys.rafId = null;
      }
    };

    phys.rafId = requestAnimationFrame(tick);
  }, [applyDragTransform, reducedMotion]);

  const scrollToContact = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      const el = document.getElementById("contact");
      if (el) {
        el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [reducedMotion]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow buttons & links inside the card to handle their own clicks
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const phys = dragPhysRef.current;
    if (phys.rafId !== null) {
      cancelAnimationFrame(phys.rafId);
      phys.rafId = null;
    }

    phys.pointerId = e.pointerId;
    phys.active = true;
    phys.moved = false;
    phys.startX = e.clientX;
    phys.startY = e.clientY;
    phys.lastX = e.clientX;
    phys.lastY = e.clientY;
    phys.lastTime = performance.now();
    phys.vx = 0;
    phys.vy = 0;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if synthetic event
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const phys = dragPhysRef.current;

    if (phys.active && phys.pointerId === e.pointerId) {
      const scaleFactor = isDocked ? DOCK_SCALE : 1;
      const rawDx = (e.clientX - phys.startX) / scaleFactor;
      const rawDy = (e.clientY - phys.startY) / scaleFactor;

      if (!phys.moved && Math.hypot(rawDx, rawDy) >= 6) {
        phys.moved = true;
        setIsDragging(true);
      }

      if (phys.moved) {
        const now = performance.now();
        const dt = Math.max(8, now - phys.lastTime) / 1000;
        const stepDx = (e.clientX - phys.lastX) / scaleFactor;
        const stepDy = (e.clientY - phys.lastY) / scaleFactor;
        phys.vx = Math.max(-1800, Math.min(1800, stepDx / dt));
        phys.vy = Math.max(-1800, Math.min(1800, stepDy / dt));
        phys.lastX = e.clientX;
        phys.lastY = e.clientY;
        phys.lastTime = now;

        phys.x = softClamp(rawDx, 150);
        phys.y = rawDy >= 0 ? softClamp(rawDy, 185) : softClamp(rawDy, 60);
        applyDragTransform(phys.x, phys.y);

        if (phys.y >= UNCLIP_PULL_PX) {
          setPullCue("ready");
        } else if (phys.y >= 46) {
          setPullCue("pulling");
        } else {
          setPullCue("idle");
        }
      }
      return;
    }

    // Subtle 3D tilt toward cursor (max 8 deg) + moving glossy laminate highlight
    if (reducedMotion || !cardRef.current || e.pointerType !== "mouse") return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const strength = isDocked ? 5 : MAX_TILT_DEG;

    setRotate({
      x: (0.5 - relY) * 2 * strength,
      y: (relX - 0.5) * 2 * strength,
    });
    setGlare({
      x: Math.round(relX * 100),
      y: Math.round(relY * 100),
      active: true,
    });
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const phys = dragPhysRef.current;
    if (!phys.active || phys.pointerId !== e.pointerId) return;

    phys.active = false;
    phys.pointerId = -1;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (phys.moved) {
      const didUnclip = phys.y >= UNCLIP_PULL_PX;
      if (didUnclip) {
        if (soundEnabled) playUnclipSnapSound();
        setPullCue("unclipped");
        scrollToContact();
        setTimeout(() => setPullCue("idle"), 1100);
      } else {
        setPullCue("idle");
      }
      startSpringBack();
    }
  };

  const toggleFlip = useCallback(() => {
    setIsFlipping(true);
    setIsFlipped((prev) => !prev);
    setTimeout(() => setIsFlipping(false), reducedMotion ? 160 : 820);
  }, [reducedMotion]);

  // Hidden testing shortcut: Shift+click resets collected passport stamps
  const handleCardClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        resetStamps();
        setDockToast(null);
      }
    },
    [resetStamps]
  );

  // Double-click flips the card cleanly (doesn't interfere with drag)
  const handleCardDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("button, a")) return;
      e.preventDefault();
      toggleFlip();
    },
    [toggleFlip]
  );

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, active: false }));
  };

  const copyEmail = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
      }
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1500);
    } catch {
      // fallback
    }
  };

  const vcardFullUrl = `${SITE_CONFIG.siteUrl.replace(/\/$/, "")}${SITE_CONFIG.vcardPath}`;
  const graphWeeks = githubGraph?.weeks ?? [
    [0, 1, 2, 1, 0, 2, 1],
    [1, 2, 3, 2, 1, 0, 1],
    [0, 1, 1, 3, 2, 1, 0],
    [2, 3, 2, 1, 2, 1, 0],
    [1, 0, 2, 4, 3, 2, 1],
    [0, 2, 3, 2, 1, 1, 0],
    [1, 2, 4, 3, 2, 0, 1],
    [2, 1, 2, 3, 4, 2, 1],
    [1, 3, 2, 1, 2, 1, 0],
    [0, 2, 3, 4, 3, 2, 1],
    [2, 3, 2, 2, 3, 1, 1],
    [1, 2, 4, 3, 2, 2, 1],
  ];

  return (
    <>
      {/* Desktop Docked Stamp Toast + Flying Stamp Icon (>= 1280px when docked) */}
      {isDocked && dockToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="dock-stamp-toast"
          className="hidden xl:flex fixed top-[104px] right-[188px] z-40 pointer-events-none items-center gap-3 pl-2.5 pr-4 py-2 rounded-2xl bg-[var(--badge-bg)] border border-[var(--accent-primary)]/45 shadow-[0_14px_34px_rgba(0,0,0,0.22)] animate-fade-in"
        >
          <div
            data-testid="flying-stamp-icon"
            className={`w-11 h-11 rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 ${dockToast.phase === "fly" && !reducedMotion ? "animate-stamp-fly" : ""
              }`}
          >
            <PassportStampSvg id={dockToast.stamp.id} className="w-10 h-10" />
          </div>
          <div className="text-left leading-tight">
            <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
              Stamp collected
            </p>
            <p className="text-sm font-sans font-medium text-[var(--ink-primary)] whitespace-nowrap tabular-nums">
              {dockToast.stamp.label} · {dockToast.stamp.count}/{totalStamps}
            </p>
          </div>
        </div>
      )}

      <div
        data-testid="identity-badge-dock-shell"
        data-docked={isDocked ? "true" : "false"}
        className={
          isDocked
            ? "fixed top-[84px] right-[28px] z-40 pointer-events-auto transition-opacity duration-300 opacity-100"
            : `relative flex flex-col items-center select-none transition-opacity duration-300 ${
                hideWhenInHero ? "opacity-0 pointer-events-none" : "opacity-100"
              } ${className}`
        }
      >
        {/* Scale wrapper: 100% in hero, 45% when docked on right rail */}
        <div
          style={{
            transform: isDocked ? `scale(${DOCK_SCALE})` : "scale(1)",
            transformOrigin: isDocked ? "top right" : "top center",
            transition: reducedMotion
              ? "none"
              : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="flex flex-col items-center select-none"
        >
          {/* Swinging Lanyard Pendulum Pivot (driven at 60fps by spring physics, clamped to +-6deg) */}
          <div
            ref={pendulumRef}
            data-testid="badge-pendulum"
            style={{
              transformOrigin: "top center",
              willChange: isDocked && !reducedMotion ? "transform" : "auto",
            }}
            className="flex flex-col items-center"
          >
            {/* Thunk feedback wrapper */}
            <div
              key={badgeThunkKey}
              className={`flex flex-col items-center ${badgeThunkKey > 0 && isDocked && !reducedMotion ? "animate-badge-thunk" : ""
                }`}
            >
              {/* Hanging Lanyard Strap (stretches elastically when badge is pulled) */}
              {showLanyard && (
                <div
                  className="flex flex-col items-center pointer-events-none z-20 -mb-2"
                  aria-hidden="true"
                >
                  <div
                    ref={strapRef}
                    style={{
                      transformOrigin: "top center",
                      clipPath: "polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%)",
                    }}
                    className="w-4 h-10 sm:h-12 bg-gradient-to-b from-[#51202F] via-[#29251F] to-[#51202F] shadow-sm relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(#EAE2D6_1px,transparent_1px)] [background-size:3px_3px] opacity-20" />
                    <div className="w-0.5 h-full bg-[#722F42] mx-auto opacity-70" />
                  </div>

                  <div className="w-7 h-7 flex flex-col items-center -mt-1">
                    <div className="w-4 h-2.5 rounded-full border-2 border-[#A8A29E] bg-gradient-to-b from-[#D6D3D1] to-[#78716C] shadow-sm" />
                    <div className="w-3 h-3.5 bg-gradient-to-r from-[#D6D3D1] via-[#E7E5E4] to-[#A8A29E] rounded-xs -mt-0.5 shadow-sm border border-[#78716C]/40" />
                    <div className="w-4 h-2 bg-gradient-to-b from-[#78716C] to-[#51202F] rounded-b-md shadow-xs" />
                  </div>
                </div>
              )}

              {/* 2D Physical Drag & Spring-Overshoot Layer */}
              <div
                ref={dragLayerRef}
                data-testid="badge-drag-layer"
                style={{
                  transformOrigin: "top center",
                  willChange: isDragging ? "transform" : "auto",
                }}
                className="relative flex flex-col items-center"
              >
                {/* Pull-down unclip cue pill */}
                {pullCue !== "idle" && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="badge-pull-cue"
                    className={`absolute -top-9 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider whitespace-nowrap shadow-md ${pullCue === "ready" || pullCue === "unclipped"
                      ? "bg-[#722F42] text-[#FFFCF7]"
                      : "bg-[#29251F] text-[#FFFCF7]"
                      }`}
                  >
                    {pullCue === "unclipped"
                      ? "Unclipped → Contact"
                      : pullCue === "ready"
                        ? "Release to unclip!"
                        : "Pull down to unclip"}
                  </div>
                )}

                {/* 3D Perspective Card Container */}
                <div
                  style={{
                    perspective: "1200px",
                    WebkitPerspective: "1200px",
                  }}
                  className="relative"
                >
                  {/* Ambient Drop Shadow */}
                  <div
                    aria-hidden="true"
                    style={{
                      transform: `translate(${rotate.y * 1.2}px, ${Math.abs(rotate.x) + 20}px)`,
                      opacity: isComplete ? 0.45 : isHovered || isDragging ? 0.36 : 0.22,
                    }}
                    className={`absolute inset-x-4 -bottom-4 h-12 blur-xl rounded-full transition-all duration-300 pointer-events-none ${isComplete ? "bg-[#722F42]" : "bg-[#51202F]"
                      }`}
                  />

                  {/* Inner Rotating & Draggable Card */}
                  <div
                    ref={cardRef}
                    data-testid="identity-card-3d"
                    data-flipped={isFlipped ? "true" : "false"}
                    data-complete={isComplete ? "true" : "false"}
                    data-dragging={isDragging ? "true" : "false"}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishDrag}
                    onPointerCancel={finishDrag}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    onClick={handleCardClick}
                    onDoubleClick={handleCardDoubleClick}
                    style={{
                      touchAction: "none",
                      transformStyle: "preserve-3d",
                      WebkitTransformStyle: "preserve-3d",
                      transform: reducedMotion
                        ? `rotateY(${isFlipped ? 180 : 0}deg)`
                        : `rotateX(${rotate.x}deg) rotateY(${rotate.y + (isFlipped ? 180 : 0)}deg)`,
                      WebkitTransform: reducedMotion
                        ? `rotateY(${isFlipped ? 180 : 0}deg)`
                        : `rotateX(${rotate.x}deg) rotateY(${rotate.y + (isFlipped ? 180 : 0)}deg)`,
                      transition: reducedMotion
                        ? "transform 150ms ease-out"
                        : isFlipping
                          ? "transform 780ms cubic-bezier(0.16, 1, 0.3, 1)"
                          : isHovered
                            ? "transform 120ms ease-out"
                            : "transform 650ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    className={`w-[295px] min-[380px]:w-[310px] sm:w-[320px] h-[476px] sm:h-[488px] relative group ${isDragging ? "cursor-grabbing" : "cursor-grab"
                      }`}
                  >
                    {/* =========================================================================
                        FRONT FACE
                        ========================================================================= */}
                    <div
                      data-testid="card-front"
                      aria-hidden={isFlipped}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(0deg) translateZ(1px)",
                        WebkitTransform: "rotateY(0deg) translateZ(1px)",
                        transformStyle: "preserve-3d",
                        boxShadow: isComplete ? undefined : "var(--badge-shadow)",
                      }}
                      className={`absolute inset-0 w-full h-full rounded-[24px] bg-[var(--badge-bg)] border p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none transition-shadow duration-500 ${isComplete
                        ? "border-[var(--accent-primary)]/70 passport-complete-glow"
                        : "border-[var(--badge-border)]"
                        }`}
                    >
                      {/* Moving Glossy Laminate Highlight */}
                      {!reducedMotion && (
                        <div
                          aria-hidden="true"
                          data-testid="laminate-glare-front"
                          style={{
                            opacity: glare.active && !isFlipped ? 1 : 0,
                            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, var(--badge-glare-core) 0%, var(--badge-glare-mid) 32%, transparent 66%)`,
                          }}
                          className="absolute inset-0 rounded-[24px] pointer-events-none transition-opacity duration-200 z-30"
                        />
                      )}

                      {/* Lanyard Slot Cutout */}
                      <div
                        aria-hidden="true"
                        className="w-12 h-2 mx-auto -mt-0.5 mb-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-secondary)] flex items-center justify-center shrink-0"
                      >
                        <div className="w-6 h-0.5 rounded-full bg-[var(--ink-primary)]/30" />
                      </div>

                      {/* Badge Top Header + Opt-in Snap Sound Toggle */}
                      <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]/80 shrink-0 gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            aria-hidden="true"
                            className="w-6 h-6 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] flex items-center justify-center font-serif text-xs font-semibold tracking-tight shadow-2xs shrink-0"
                          >
                            RD
                          </div>
                          <span className="font-serif text-sm tracking-wide font-semibold text-[var(--ink-primary)] truncate">
                            RICHARDS DAKARAPU
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            data-testid="badge-sound-toggle"
                            tabIndex={isFlipped ? -1 : 0}
                            aria-pressed={soundEnabled}
                            aria-label={
                              soundEnabled
                                ? "Disable badge unclip snap sound"
                                : "Enable badge unclip snap sound"
                            }
                            title={soundEnabled ? "Snap sound: ON" : "Snap sound: OFF"}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!soundEnabled) playUnclipSnapSound();
                              toggleSound();
                            }}
                            className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${soundEnabled
                              ? "bg-[var(--accent-fill)] border-[var(--accent-fill)] text-[#FFFCF7]"
                              : "bg-[var(--surface-canvas)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                              }`}
                          >
                            {soundEnabled ? (
                              <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                              >
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <path d="M15.54 8.46a5 5 0 010 7.07" />
                              </svg>
                            ) : (
                              <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                              >
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <line x1="23" y1="9" x2="17" y2="15" />
                                <line x1="17" y1="9" x2="23" y2="15" />
                              </svg>
                            )}
                          </button>
                          <span className="text-xs font-mono tracking-wider text-[var(--accent-primary)] uppercase font-semibold tabular-nums">
                            2026
                          </span>
                        </div>
                      </div>

                      {/* Authentic Photograph Container */}
                      <div className="relative my-2 w-full h-[206px] sm:h-[214px] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-secondary)] shadow-inner shrink-0 pointer-events-none">
                        <Image
                          src={richardsProfile}
                          alt="Richards Dakarapu portrait in Hyderabad"
                          fill
                          priority={priority}
                          placeholder="blur"
                          draggable={false}
                          sizes="(max-width: 379px) 268px, (max-width: 639px) 288px, 300px"
                          className="object-cover object-[center_18%]"
                        />
                        <div className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-sm bg-[#51202F]/95 text-[#FFFCF7] border border-[#A66B78]/40 shadow-xs">
                          <span className="text-xs font-mono tracking-wider font-medium uppercase">
                            Hyderabad
                          </span>
                        </div>
                      </div>

                      {/* Identity Details */}
                      <div className="space-y-0.5 text-center shrink-0">
                        <p className="font-serif text-xl sm:text-2xl font-normal text-[var(--ink-primary)] leading-tight tracking-tight uppercase">
                          Richards Dakarapu
                        </p>
                        <p className="text-xs font-mono font-semibold text-[var(--accent-primary)] uppercase tracking-wider">
                          Full-Stack Developer
                        </p>
                        <p className="text-xs font-mono tracking-wider uppercase text-[var(--ink-secondary)]">
                          Drag · Toss · Double-click
                        </p>
                      </div>

                      {/* Bottom Footer: Passport Stamps Counter / Complete CTA + Flip Button */}
                      <div className="pt-2 border-t border-[var(--border-subtle)]/80 flex items-center justify-between gap-2 shrink-0">
                        {isComplete ? (
                          <button
                            type="button"
                            data-testid="pass-complete-cta-front"
                            tabIndex={isFlipped ? -1 : 0}
                            onClick={scrollToContact}
                            className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-mono tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>Pass complete → Let&apos;s talk</span>
                          </button>
                        ) : (
                          <span
                            data-testid="badge-stamp-counter"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-secondary)] text-xs font-mono text-[var(--ink-primary)] border border-[var(--border-subtle)] tabular-nums whitespace-nowrap"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)] shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              Stamps {stampCount}/{totalStamps}
                            </span>
                          </span>
                        )}

                        <button
                          type="button"
                          data-testid="flip-button-front"
                          tabIndex={isFlipped ? -1 : 0}
                          aria-label="Flip identity card to view passport stamps, vCard QR, live time, and GitHub activity"
                          aria-pressed={isFlipped}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (e.shiftKey) {
                              resetStamps();
                              return;
                            }
                            toggleFlip();
                          }}
                          className={`flex items-center justify-center gap-1 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] text-xs font-mono tracking-wider uppercase shadow-xs hover:bg-[var(--accent-fill-hover)] active:bg-[var(--accent-fill-hover)] transition-colors cursor-pointer shrink-0 ${isComplete ? "w-8 h-8" : "px-3 py-1.5"
                            }`}
                        >
                          {!isComplete && <span>Flip</span>}
                          <span aria-hidden="true">↺</span>
                        </button>
                      </div>
                    </div>

                    {/* =========================================================================
                        BACK FACE (Stamps + Currently Building + vCard QR + Live IST + GitHub Graph)
                        ========================================================================= */}
                    <div
                      data-testid="card-back"
                      aria-hidden={!isFlipped}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg) translateZ(1px)",
                        WebkitTransform: "rotateY(180deg) translateZ(1px)",
                        transformStyle: "preserve-3d",
                        boxShadow: isComplete ? undefined : "var(--badge-shadow)",
                      }}
                      className={`absolute inset-0 w-full h-full rounded-[24px] bg-[var(--badge-bg)] border p-3.5 flex flex-col justify-between overflow-hidden select-none transition-shadow duration-500 ${isComplete
                        ? "border-[var(--accent-primary)]/70 passport-complete-glow"
                        : "border-[var(--badge-border)]"
                        }`}
                    >
                      {/* Moving Glossy Laminate Highlight (mirrored X on back face) */}
                      {!reducedMotion && (
                        <div
                          aria-hidden="true"
                          style={{
                            opacity: glare.active && isFlipped ? 1 : 0,
                            background: `radial-gradient(circle at ${100 - glare.x}% ${glare.y}%, var(--badge-glare-core) 0%, var(--badge-glare-mid) 32%, transparent 66%)`,
                          }}
                          className="absolute inset-0 rounded-[24px] pointer-events-none transition-opacity duration-200 z-30"
                        />
                      )}

                      {/* Lanyard Slot Cutout */}
                      <div
                        aria-hidden="true"
                        className="w-10 h-1.5 mx-auto rounded-full border border-[var(--border-subtle)] bg-[var(--surface-secondary)] shrink-0"
                      />

                      {/* Back Header: Live Hyderabad Time + Stamps Counter */}
                      <div className="pb-1.5 border-b border-[var(--border-subtle)]/80 flex items-center justify-between shrink-0 gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full bg-[var(--accent-fill)] shrink-0"
                            aria-hidden="true"
                          />
                          <span
                            data-testid="badge-back-time"
                            suppressHydrationWarning
                            className="text-xs font-mono text-[var(--ink-primary)] font-semibold tabular-nums truncate"
                          >
                            HYD · {hydTime || "IST"}
                          </span>
                        </div>
                        <span
                          data-testid="badge-stamp-counter-back"
                          className="px-2 py-0.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-xs font-mono font-semibold text-[var(--accent-primary)] shrink-0 tabular-nums"
                        >
                          Stamps {stampCount}/{totalStamps}
                        </span>
                      </div>

                      {/* 3x3 Ink-Style SVG Passport Stamps Grid */}
                      <div
                        aria-label="Collected portfolio passport stamps"
                        className="grid grid-cols-3 gap-1.5"
                      >
                        {STAMP_CONFIGS.map((cfg) => (
                          <PassportStampCell
                            key={cfg.id}
                            config={cfg}
                            isStamped={collectedSet.has(cfg.id)}
                            isFresh={recentStamp?.id === cfg.id}
                            reducedMotion={reducedMotion}
                            compact
                          />
                        ))}
                      </div>

                      {/* Currently Building Strip (from src/config/siteConfig.ts) */}
                      <div
                        data-testid="badge-currently-building"
                        className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-subtle)] shrink-0"
                      >
                        <p className="text-xs font-mono text-[var(--ink-secondary)] truncate">
                          <span className="text-[var(--accent-primary)] font-semibold">Building:</span>{" "}
                          <span className="text-[var(--ink-primary)]">{SITE_CONFIG.currentlyBuilding}</span>
                        </p>
                      </div>

                      {/* Utility Row: Scannable vCard QR Code + Mini GitHub Contribution Graph */}
                      <div className="grid grid-cols-[74px_minmax(0,1fr)] gap-2.5 items-center pt-1 shrink-0">
                        {/* QR Code linking to /richards.vcf (keeps high-contrast cream quiet zone for camera scanning) */}
                        <a
                          href={SITE_CONFIG.vcardPath}
                          download="Richards-Dakarapu.vcf"
                          tabIndex={isFlipped ? 0 : -1}
                          data-testid="badge-vcard-qr"
                          aria-label="Download Richards Dakarapu vCard contact file"
                          onClick={(e) => e.stopPropagation()}
                          className="flex flex-col items-center p-1 rounded-xl bg-[#FFFCF7] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors"
                        >
                          <VCardQrCode url={vcardFullUrl} className="w-[62px] h-[62px]" />
                          <span className="text-[12px] font-mono text-[#722F42] font-semibold leading-none mt-1">
                            vCard
                          </span>
                        </a>

                        {/* Mini GitHub Contribution Graph (12 weeks x 7 days) */}
                        <div
                          data-testid="badge-github-graph"
                          className="p-2 rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <a
                              href={SITE_CONFIG.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              tabIndex={isFlipped ? 0 : -1}
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs font-mono text-[var(--ink-primary)] hover:text-[var(--accent-primary)] font-semibold truncate"
                            >
                              @{SITE_CONFIG.githubUsername}
                            </a>
                            <span className="text-xs font-mono text-[var(--ink-secondary)] tabular-nums shrink-0">
                              12w
                            </span>
                          </div>

                          <div
                            role="img"
                            aria-label={`GitHub contribution activity for ${SITE_CONFIG.githubUsername} over the last 12 weeks`}
                            className="grid grid-cols-12 gap-[2px]"
                          >
                            {graphWeeks.map((week, wIdx) => (
                              <div key={wIdx} className="flex flex-col gap-[2px]">
                                {week.map((lvl, dIdx) => (
                                  <span
                                    key={dIdx}
                                    style={{
                                      backgroundColor:
                                        GRAPH_COLORS[Math.max(0, Math.min(4, lvl))],
                                    }}
                                    className="w-full aspect-square rounded-[2px] block"
                                  />
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Bottom Footer: Complete CTA or Copy Email + Flip Return */}
                      <div className="pt-1.5 border-t border-[var(--border-subtle)]/80 flex items-center justify-between gap-2 shrink-0 relative">
                        {copiedEmail && (
                          <div
                            role="status"
                            aria-live="polite"
                            className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-mono uppercase tracking-wider shadow-md whitespace-nowrap"
                          >
                            Copied
                          </div>
                        )}

                        {isComplete ? (
                          <button
                            type="button"
                            data-testid="pass-complete-cta-back"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={scrollToContact}
                            className="flex-1 flex items-center justify-center px-2.5 py-1.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-mono tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Pass complete → Let&apos;s talk
                          </button>
                        ) : (
                          <button
                            type="button"
                            tabIndex={isFlipped ? 0 : -1}
                            aria-label={`Copy email address ${SITE_CONFIG.email}`}
                            onClick={copyEmail}
                            className="px-2.5 py-1 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer truncate"
                          >
                            {copiedEmail ? "Copied email" : "Copy email"}
                          </button>
                        )}

                        <button
                          type="button"
                          data-testid="flip-button-back"
                          tabIndex={isFlipped ? 0 : -1}
                          aria-label="Flip identity card back to front"
                          aria-pressed={isFlipped}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (e.shiftKey) {
                              resetStamps();
                              return;
                            }
                            toggleFlip();
                          }}
                          className={`flex items-center justify-center gap-1 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] text-xs font-mono tracking-wider uppercase shadow-xs hover:bg-[var(--accent-fill-hover)] active:bg-[var(--accent-fill-hover)] transition-colors cursor-pointer shrink-0 ${isComplete ? "w-8 h-8" : "px-3 py-1.5"
                            }`}
                        >
                          {!isComplete && <span>Flip</span>}
                          <span aria-hidden="true">↻</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
