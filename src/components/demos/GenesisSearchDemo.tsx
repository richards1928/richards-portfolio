"use client";

import { useMemo, useState } from "react";

interface LabTest {
  id: string;
  name: string;
  category: "Blood" | "Genetic" | "Preventive";
  turnaround: string;
  price: string;
}

const MOCK_TESTS: LabTest[] = [
  { id: "cbc", name: "Complete Blood Count (CBC)", category: "Blood", turnaround: "4 hrs", price: "₹350" },
  { id: "thyroid", name: "Thyroid Profile (T3, T4, TSH)", category: "Blood", turnaround: "6 hrs", price: "₹550" },
  { id: "hba1c", name: "HbA1c Diabetes Panel", category: "Blood", turnaround: "4 hrs", price: "₹480" },
  { id: "lipid", name: "Lipid & Cholesterol Profile", category: "Preventive", turnaround: "6 hrs", price: "₹650" },
  { id: "genetic", name: "Comprehensive Genetic Screening", category: "Genetic", turnaround: "7 days", price: "₹6,500" },
  { id: "brca", name: "Hereditary DNA Risk Panel", category: "Genetic", turnaround: "10 days", price: "₹9,200" },
  { id: "vitamins", name: "Vitamin D & B12 Profile", category: "Preventive", turnaround: "8 hrs", price: "₹1,100" },
  { id: "exec", name: "Full Body Preventive Checkup", category: "Preventive", turnaround: "12 hrs", price: "₹2,400" },
];

const CATEGORIES = ["All", "Blood", "Genetic", "Preventive"] as const;

export default function GenesisSearchDemo({ isVisible }: { isVisible: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_TESTS.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div
      data-testid="demo-genesis"
      data-paused={isVisible ? "false" : "true"}
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-20 bg-[#29251F]/35 backdrop-blur-[3px] p-3 sm:p-4 flex items-center justify-center animate-fade-in"
    >
      <div className="w-full max-w-[460px] max-h-full rounded-2xl bg-[var(--surface-card)]/98 border border-[var(--border-subtle)] shadow-[0_18px_40px_rgba(41,37,31,0.22)] p-3.5 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)] shrink-0" aria-hidden="true" />
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold truncate">
              Genesis · Find a Test
            </span>
          </div>
          <span className="text-xs font-mono text-[var(--ink-secondary)] tabular-nums shrink-0">
            {results.length}/{MOCK_TESTS.length} tests
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <label htmlFor="genesis-demo-search" className="sr-only">
            Search diagnostic tests
          </label>
          <input
            id="genesis-demo-search"
            data-testid="genesis-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tests (Thyroid, CBC, DNA...)"
            className="w-full rounded-xl bg-[var(--surface-canvas)] border border-[var(--border-subtle)] pl-3.5 pr-14 py-2 text-sm font-sans text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/75 focus:bg-[var(--surface-card)] focus:border-[var(--accent-primary)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-[var(--surface-secondary)] text-xs font-mono text-[var(--ink-primary)] hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter test category">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent-fill)] text-[#FFFCF7]"
                    : "bg-[var(--surface-canvas)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Animated Filtered Result Rows */}
        <ul
          data-testid="genesis-search-results"
          className="space-y-1.5 overflow-y-auto max-h-[168px] pr-0.5"
        >
          {results.length === 0 ? (
            <li className="py-4 text-center text-xs font-mono text-[var(--ink-secondary)]">
              No matching lab tests found.
            </li>
          ) : (
            results.slice(0, 5).map((test, idx) => (
              <li
                key={test.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className="px-3 py-2 rounded-xl bg-[var(--surface-canvas)]/90 border border-[var(--border-subtle)] flex items-center justify-between gap-2 animate-slide-up-1"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-sans font-medium text-[var(--ink-primary)] truncate">
                    {test.name}
                  </p>
                  <p className="text-xs font-mono text-[var(--ink-secondary)]">
                    {test.category} · Report in {test.turnaround}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[var(--accent-primary)] tabular-nums shrink-0">
                  {test.price}
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
