"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PassportStampSvg } from "@/components/PassportStamps";

export const PASSPORT_STAMPS = [
  { id: "about", label: "About", code: "01", category: "Profile" },
  { id: "genesis", label: "Genesis", code: "G", category: "Project" },
  { id: "magnus", label: "Magnus", code: "M", category: "Project" },
  { id: "spoorthis", label: "Spoorthi's", code: "S", category: "Project" },
  { id: "kadak", label: "KADAK CODE", code: "KC", category: "Project" },
  { id: "process", label: "Process", code: "03", category: "Workflow" },
  { id: "expertise", label: "Expertise", code: "04", category: "Stack" },
  { id: "education", label: "Education", code: "05", category: "Degree" },
  { id: "contact", label: "Contact", code: "06", category: "Connect" },
] as const;

export type StampId = (typeof PASSPORT_STAMPS)[number]["id"];

const VALID_IDS = new Set<string>(PASSPORT_STAMPS.map((s) => s.id));
const STORAGE_KEY = "passport:v2";

export interface RecentStamp {
  id: StampId;
  label: string;
  count: number;
  ts: number;
}

interface PassportContextValue {
  collected: StampId[];
  collectedSet: Set<StampId>;
  count: number;
  total: number;
  isComplete: boolean;
  recentStamp: RecentStamp | null;
  toastStamp: RecentStamp | null;
  reducedMotion: boolean;
  collectStamp: (id: StampId, options?: { silent?: boolean }) => void;
  resetStamps: () => void;
}

const PassportContext = createContext<PassportContextValue | null>(null);

export function PassportProvider({ children }: { children: React.ReactNode }) {
  const [collected, setCollected] = useState<StampId[]>([]);
  const [recentStamp, setRecentStamp] = useState<RecentStamp | null>(null);
  const [toastStamp, setToastStamp] = useState<RecentStamp | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const collectedRef = useRef<Set<StampId>>(new Set<StampId>());
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate from sessionStorage ("passport:v2") & watch prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motionQuery.matches);
    motionQuery.addEventListener("change", syncMotion);

    const hydrateTimer = setTimeout(() => {
      syncMotion();
      try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const valid = Array.from(
              new Set(
                parsed.filter(
                  (item): item is StampId => typeof item === "string" && VALID_IDS.has(item)
                )
              )
            );
            collectedRef.current = new Set(valid);
            setCollected(valid);
          }
        }
      } catch {
        // sessionStorage unavailable
      }
    }, 0);

    return () => {
      clearTimeout(hydrateTimer);
      motionQuery.removeEventListener("change", syncMotion);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const collectStamp = useCallback(
    (id: StampId, options?: { silent?: boolean }) => {
      if (collectedRef.current.has(id)) return;

      const nextSet = new Set(collectedRef.current);
      nextSet.add(id);
      collectedRef.current = nextSet;
      const nextList = Array.from(nextSet);
      setCollected(nextList);

      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // ignore storage errors
      }

      if (!options?.silent) {
        const meta = PASSPORT_STAMPS.find((s) => s.id === id);
        const event: RecentStamp = {
          id,
          label: meta ? meta.label : id,
          count: nextList.length,
          ts: Date.now(),
        };
        setRecentStamp(event);
        setToastStamp(event);

        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
          setToastStamp(null);
        }, 2300);
      }
    },
    []
  );

  const resetStamps = useCallback(() => {
    collectedRef.current = new Set<StampId>();
    setCollected([]);
    setRecentStamp(null);
    setToastStamp(null);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Observe main page sections (About, Process, Expertise, Education, Contact)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const sectionIds: StampId[] = ["about", "process", "expertise", "education", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as StampId;
            if (VALID_IDS.has(id)) {
              collectStamp(id);
            }
          }
        }
      },
      {
        rootMargin: "-15% 0px -22% 0px",
        threshold: 0.08,
      }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [collectStamp]);

  const value = useMemo<PassportContextValue>(() => {
    const collectedSet = new Set(collected);
    const total = PASSPORT_STAMPS.length;
    return {
      collected,
      collectedSet,
      count: collected.length,
      total,
      isComplete: collected.length >= total,
      recentStamp,
      toastStamp,
      reducedMotion,
      collectStamp,
      resetStamps,
    };
  }, [collected, recentStamp, toastStamp, reducedMotion, collectStamp, resetStamps]);

  return (
    <PassportContext.Provider value={value}>
      {children}
      {/* Below 1280px: Bottom Stamp Toast Pill (docked badge hidden < 1280px) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="xl:hidden pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-40"
      >
        {toastStamp && (
          <div
            data-testid="mobile-stamp-toast"
            className="inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] border border-[var(--accent-primary)]/70 shadow-[0_12px_30px_rgba(41,37,31,0.28)] text-xs font-mono tracking-wider whitespace-nowrap animate-fade-in"
          >
            <span className="w-7 h-7 rounded-full bg-[var(--surface-card)] flex items-center justify-center shrink-0">
              <PassportStampSvg id={toastStamp.id} className="w-6 h-6" />
            </span>
            <span>
              Stamp collected: {toastStamp.label} · {toastStamp.count}/{PASSPORT_STAMPS.length}
            </span>
          </div>
        )}
      </div>
    </PassportContext.Provider>
  );
}

export function usePassport() {
  const ctx = useContext(PassportContext);
  if (!ctx) {
    return {
      collected: [] as StampId[],
      collectedSet: new Set<StampId>(),
      count: 0,
      total: PASSPORT_STAMPS.length,
      isComplete: false,
      recentStamp: null,
      toastStamp: null,
      reducedMotion: false,
      collectStamp: () => {},
      resetStamps: () => {},
    };
  }
  return ctx;
}
