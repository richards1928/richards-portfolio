"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Command } from "cmdk";
import { projectsData } from "@/data/projects";
import { SITE_CONFIG } from "@/config/siteConfig";
import { useSitePreferences } from "@/context/SitePreferencesContext";

const SECTIONS = [
  { id: "about", label: "Go to About", hint: "01" },
  { id: "work", label: "Go to Work", hint: "02" },
  { id: "process", label: "Go to Process", hint: "03" },
  { id: "expertise", label: "Go to Expertise", hint: "04" },
  { id: "education", label: "Go to Education", hint: "05" },
  { id: "contact", label: "Go to Contact", hint: "06" },
] as const;

export default function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    paletteOpen,
    setPaletteOpen,
  } = useSitePreferences();
  const [toast, setToast] = useState<string | null>(null);

  // Global Ctrl/Cmd + K shortcut + Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      } else if (e.key === "Escape" && paletteOpen) {
        e.preventDefault();
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, setPaletteOpen]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1600);
  };

  const runAction = (fn: () => void) => {
    setPaletteOpen(false);
    fn();
  };

  const goToSection = (id: string) => {
    if (pathname !== "/") {
      router.push(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  const copyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
      }
      showToast("Copied email to clipboard");
    } catch {
      showToast(SITE_CONFIG.email);
    }
  };

  const downloadResume = () => {
    const a = document.createElement("a");
    a.href = "/Richards-Dakarapu-Resume.pdf";
    a.download = "Richards-Dakarapu-Resume.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloading résumé...");
  };

  return (
    <>
      {paletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          data-testid="command-palette-dialog"
          onClick={() => setPaletteOpen(false)}
          className="fixed inset-0 z-[90] bg-black/45 backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[var(--surface-card)] border border-[var(--border-strong)] shadow-[0_24px_64px_rgba(0,0,0,0.28)] overflow-hidden"
          >
            <Command
              label="Portfolio command menu"
              className="flex flex-col"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
                <span
                  aria-hidden="true"
                  className="text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--surface-secondary)] text-[var(--accent-primary)] font-semibold"
                >
                  ⌘K
                </span>
                <Command.Input
                  autoFocus
                  data-testid="command-palette-input"
                  placeholder="Type a command or search sections..."
                  className="flex-1 bg-transparent text-base font-sans text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  aria-label="Close command palette"
                  className="px-2 py-1 rounded-md border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  ESC
                </button>
              </div>

              <Command.List className="max-h-[340px] overflow-y-auto p-2 space-y-2">
                <Command.Empty className="py-8 text-center text-sm font-mono text-[var(--ink-secondary)]">
                  No matching commands found.
                </Command.Empty>

                <Command.Group
                  heading="Navigate"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--ink-secondary)]"
                >
                  {SECTIONS.map((sec) => (
                    <Command.Item
                      key={sec.id}
                      value={`${sec.label} ${sec.id}`}
                      onSelect={() => runAction(() => goToSection(sec.id))}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-sans text-[var(--ink-primary)] cursor-pointer data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-[var(--accent-primary)] transition-colors"
                    >
                      <span>{sec.label}</span>
                      <span className="text-xs font-mono text-[var(--ink-secondary)] tabular-nums">
                        {sec.hint}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Case Studies"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--ink-secondary)]"
                >
                  {projectsData.map((proj) => (
                    <Command.Item
                      key={proj.slug}
                      value={`Open ${proj.title} case study ${proj.slug}`}
                      onSelect={() => runAction(() => router.push(`/work/${proj.slug}`))}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-sans text-[var(--ink-primary)] cursor-pointer data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-[var(--accent-primary)] transition-colors"
                    >
                      <span>Open {proj.title} case study</span>
                      <span className="text-xs font-mono text-[var(--ink-secondary)]">↗</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Actions"
                  className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--ink-secondary)]"
                >
                  <Command.Item
                    value="Copy email richardsdakarapu19@gmail.com"
                    onSelect={() => runAction(copyEmail)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-sans text-[var(--ink-primary)] cursor-pointer data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-[var(--accent-primary)] transition-colors"
                  >
                    <span>Copy email</span>
                    <span className="text-xs font-mono text-[var(--ink-secondary)]">
                      {SITE_CONFIG.email}
                    </span>
                  </Command.Item>

                  <Command.Item
                    value="Download resume pdf cv"
                    onSelect={() => runAction(downloadResume)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-sans text-[var(--ink-primary)] cursor-pointer data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-[var(--accent-primary)] transition-colors"
                  >
                    <span>Download résumé</span>
                    <span className="text-xs font-mono text-[var(--ink-secondary)]">PDF ↓</span>
                  </Command.Item>

                  <Command.Item
                    value="Toggle theme dark light night shift"
                    data-testid="cmd-toggle-theme"
                    onSelect={() =>
                      runAction(() => {
                        toggleTheme();
                        showToast(
                          theme === "dark" ? "Switched to Day theme" : "Switched to Night Shift"
                        );
                      })
                    }
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-sans text-[var(--ink-primary)] cursor-pointer data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-[var(--accent-primary)] transition-colors"
                  >
                    <span>Toggle theme</span>
                    <span className="text-xs font-mono text-[var(--accent-primary)]">
                      {theme === "dark" ? "Night Shift" : "Day"}
                    </span>
                  </Command.Item>

                  <Command.Item
                    value="Toggle sound audio snap badge"
                    data-testid="cmd-toggle-sound"
                    onSelect={() =>
                      runAction(() => {
                        toggleSound();
                        showToast(soundEnabled ? "Badge sound off" : "Badge sound on");
                      })
                    }
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-sans text-[var(--ink-primary)] cursor-pointer data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-[var(--accent-primary)] transition-colors"
                  >
                    <span>Toggle sound</span>
                    <span className="text-xs font-mono text-[var(--accent-primary)]">
                      {soundEnabled ? "On" : "Off"}
                    </span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </div>
        </div>
      )}

      {/* Command Action Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="cmdk-toast"
          className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 z-[95] px-5 py-2.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] border border-[var(--accent-primary)]/50 shadow-lg text-xs font-mono uppercase tracking-wider animate-fade-in"
        >
          {toast}
        </div>
      )}
    </>
  );
}
