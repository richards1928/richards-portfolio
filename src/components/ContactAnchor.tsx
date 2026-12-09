"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import RichardsSignature from "@/components/RichardsSignature";
import { InkUnderline, RevealLine } from "@/components/EditorialHeading";
import {
  BUDGET_OPTIONS,
  buildContactMailtoUrl,
  CONTACT_EMAIL,
  contactSchema,
  type ContactFieldErrors,
  type ContactFormValues,
} from "@/lib/contactSchema";

const PHONE = "+91 6281967780";
const GITHUB_URL = "https://github.com/richards1928";
const LINKEDIN_URL =
  process.env.NEXT_PUBLIC_LINKEDIN_URL ||
  "https://www.linkedin.com/in/richards-dakarapu-59124b3a7";
const RESUME_PATH = "/Richards-Dakarapu-Resume.pdf";

type SubmitState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; mode: "resend" | "mailto"; message: string; mailtoUrl?: string }
  | { status: "error"; message: string; mailtoUrl?: string };

export default function ContactAnchor() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.1 });

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState<string>("");
  const [project, setProject] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: "idle" });

  // Copy toast state (1.5s duration)
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<"email" | "phone" | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showCopiedToast = (label: string, key: "email" | "phone") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setCopiedKey(key);
    setToastMessage(label);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      setCopiedKey(null);
    }, 1500);
  };

  const copyToClipboard = async (text: string, key: "email" | "phone") => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      showCopiedToast(
        key === "email" ? "Copied email to clipboard" : "Copied phone to clipboard",
        key
      );
    } catch {
      // Fallback via hidden textarea for restricted clipboard contexts
      try {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
        showCopiedToast(
          key === "email" ? "Copied email to clipboard" : "Copied phone to clipboard",
          key
        );
      } catch {
        // Ignore if browser blocks clipboard entirely
      }
    }
  };

  const clearFieldError = (field: keyof ContactFormValues) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const openMailtoLink = (mailtoUrl: string) => {
    try {
      const a = document.createElement("a");
      a.href = mailtoUrl;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      // User also gets an explicit "Open email app" link in the UI
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = contactSchema.safeParse({
      name,
      email,
      budget,
      project,
    });

    if (!parsed.success) {
      const errors: ContactFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactFormValues | undefined;
        if (key && !errors[key]) {
          errors[key] = issue.message;
        }
      }
      setFieldErrors(errors);
      setSubmitState({ status: "idle" });
      return;
    }

    setFieldErrors({});
    setSubmitState({ status: "loading" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: "resend" | "mailto";
        message?: string;
        error?: string;
        mailtoUrl?: string;
        fieldErrors?: ContactFieldErrors;
      };

      if (!res.ok || !payload.ok) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSubmitState({
          status: "error",
          message:
            payload.error ||
            "Something went wrong sending your message. Please try emailing directly.",
          mailtoUrl: payload.mailtoUrl || buildContactMailtoUrl(parsed.data),
        });
        return;
      }

      if (payload.mode === "mailto") {
        const mailtoUrl = payload.mailtoUrl || buildContactMailtoUrl(parsed.data);
        openMailtoLink(mailtoUrl);
        setSubmitState({
          status: "success",
          mode: "mailto",
          message:
            payload.message ||
            "Opening your email client with your project details pre-filled.",
          mailtoUrl,
        });
      } else {
        setSubmitState({
          status: "success",
          mode: "resend",
          message:
            payload.message ||
            "Thanks — your message has been sent. I'll reply within 24 hours.",
        });
      }

      setName("");
      setEmail("");
      setBudget("");
      setProject("");
    } catch {
      const fallbackUrl = buildContactMailtoUrl(parsed.data);
      setSubmitState({
        status: "error",
        message:
          "Network error while sending. You can send your message directly via your email app.",
        mailtoUrl: fallbackUrl,
      });
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isLoading = submitState.status === "loading";

  return (
    <footer
      id="contact"
      aria-label="Contact Richards Dakarapu"
      className="relative section-spacing px-4 min-[390px]:px-6 sm:px-8 bg-[var(--surface-secondary)] border-t border-[var(--border-subtle)] scroll-mt-20 z-10 overflow-x-clip dock-safe-gutter"
    >
      {/* Ambient Burgundy Glow Orbs */}
      <div
        className="hidden sm:block glow-orb-burgundy animate-ambient-slow top-10 left-10 -z-10"
        aria-hidden="true"
      />
      <div
        className="hidden sm:block glow-orb-burgundy-soft animate-ambient-medium bottom-20 right-10 -z-10"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto space-y-12 md:space-y-14">
        {/* Section Eyebrow Header */}
        <div className="pb-6 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-wider text-[var(--ink-secondary)] uppercase">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" aria-hidden="true" />
            <span className="font-semibold text-[var(--ink-primary)] tabular-nums">06 / CONTACT</span>
          </div>
          <div className="px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]">
            Hyderabad, India · Direct Channels
          </div>
        </div>

        {/* Central Closing Statement */}
        <div
          ref={headerRef}
          className={`text-center space-y-5 max-w-4xl mx-auto transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)] animate-pulse" aria-hidden="true" />
            <span>Available for Select Projects in 2026</span>
          </div>

          <h2 className="font-serif text-4xl min-[390px]:text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-normal text-[var(--ink-primary)] leading-[1.08] tracking-tight">
            <RevealLine inView={headerInView} delayMs={0}>
              Let&apos;s Build Something
            </RevealLine>
            <RevealLine inView={headerInView} delayMs={120}>
              <InkUnderline
                inView={headerInView}
                delayMs={320}
                className="font-script text-5xl min-[390px]:text-6xl sm:text-7xl md:text-8xl lg:text-[6.25rem] text-[var(--accent-primary)] font-normal"
              >
                Beautiful.
              </InkUnderline>
            </RevealLine>
          </h2>

          <p className="font-sans text-base sm:text-lg text-[var(--ink-secondary)] max-w-2xl mx-auto leading-relaxed">
            Share a few lines about what you&apos;re building and I&apos;ll get back to you within a day.
          </p>
        </div>

        {/* Short Project Inquiry Form */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(41,37,31,0.05)]">
            {submitState.status === "success" ? (
              <div
                role="status"
                aria-live="polite"
                data-testid="contact-form-success"
                className="py-6 text-center space-y-5"
              >
                <div
                  aria-hidden="true"
                  className="w-12 h-12 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] mx-auto flex items-center justify-center text-xl font-mono"
                >
                  ✓
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
                    {submitState.mode === "mailto" ? "Email Draft Ready" : "Message Sent"}
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[var(--ink-primary)] font-normal">
                    {submitState.mode === "mailto"
                      ? "Ready in your email app."
                      : "Thanks for reaching out."}
                  </h3>
                  <p className="font-sans text-[15px] sm:text-base text-[var(--ink-secondary)] max-w-md mx-auto leading-relaxed">
                    {submitState.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {submitState.mode === "mailto" && submitState.mailtoUrl && (
                    <a
                      href={submitState.mailtoUrl}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] text-xs font-mono uppercase tracking-wider hover:bg-[var(--accent-fill-hover)] transition-colors min-h-[44px]"
                    >
                      <span>Open Email App</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmitState({ status: "idle" })}
                    className="px-6 py-3 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer min-h-[44px]"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-label="Project inquiry form"
                data-testid="contact-form"
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] font-semibold"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      disabled={isLoading}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFieldError("name");
                      }}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
                      placeholder="Your name"
                      className={`w-full rounded-xl bg-[var(--surface-canvas)]/70 border px-4 py-3 text-base font-sans text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/75 transition-colors focus:bg-[var(--surface-card)] focus:border-[var(--accent-primary)] disabled:opacity-60 ${
                        fieldErrors.name ? "border-[var(--accent-primary)]" : "border-[var(--border-subtle)]"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p
                        id="contact-name-error"
                        role="alert"
                        className="text-xs font-sans text-[var(--accent-primary)] font-medium"
                      >
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] font-semibold"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      disabled={isLoading}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError("email");
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
                      placeholder="you@company.com"
                      className={`w-full rounded-xl bg-[var(--surface-canvas)]/70 border px-4 py-3 text-base font-sans text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/75 transition-colors focus:bg-[var(--surface-card)] focus:border-[var(--accent-primary)] disabled:opacity-60 ${
                        fieldErrors.email ? "border-[var(--accent-primary)]" : "border-[var(--border-subtle)]"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="text-xs font-sans text-[var(--accent-primary)] font-medium"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Budget Range Select */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-budget"
                    className="block text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] font-semibold"
                  >
                    Budget Range
                  </label>
                  <select
                    id="contact-budget"
                    name="budget"
                    required
                    disabled={isLoading}
                    value={budget}
                    onChange={(e) => {
                      setBudget(e.target.value);
                      clearFieldError("budget");
                    }}
                    aria-invalid={Boolean(fieldErrors.budget)}
                    aria-describedby={fieldErrors.budget ? "contact-budget-error" : undefined}
                    className={`w-full rounded-xl bg-[var(--surface-canvas)]/70 border px-4 py-3 text-base font-sans text-[var(--ink-primary)] transition-colors focus:bg-[var(--surface-card)] focus:border-[var(--accent-primary)] disabled:opacity-60 cursor-pointer ${
                      fieldErrors.budget ? "border-[var(--accent-primary)]" : "border-[var(--border-subtle)]"
                    }`}
                  >
                    <option value="">Select a budget range</option>
                    {BUDGET_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.budget && (
                    <p
                      id="contact-budget-error"
                      role="alert"
                      className="text-xs font-sans text-[var(--accent-primary)] font-medium"
                    >
                      {fieldErrors.budget}
                    </p>
                  )}
                </div>

                {/* What are you building? */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-project"
                    className="block text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] font-semibold"
                  >
                    What are you building?
                  </label>
                  <textarea
                    id="contact-project"
                    name="project"
                    rows={4}
                    required
                    disabled={isLoading}
                    value={project}
                    onChange={(e) => {
                      setProject(e.target.value);
                      clearFieldError("project");
                    }}
                    aria-invalid={Boolean(fieldErrors.project)}
                    aria-describedby={fieldErrors.project ? "contact-project-error" : undefined}
                    placeholder="Briefly describe your website, app, timeline, or goals..."
                    className={`w-full rounded-xl bg-[var(--surface-canvas)]/70 border px-4 py-3 text-base font-sans text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/75 transition-colors focus:bg-[var(--surface-card)] focus:border-[var(--accent-primary)] disabled:opacity-60 resize-y min-h-[112px] ${
                      fieldErrors.project ? "border-[var(--accent-primary)]" : "border-[var(--border-subtle)]"
                    }`}
                  />
                  {fieldErrors.project && (
                    <p
                      id="contact-project-error"
                      role="alert"
                      className="text-xs font-sans text-[var(--accent-primary)] font-medium"
                    >
                      {fieldErrors.project}
                    </p>
                  )}
                </div>

                {/* Server / Network Error Banner */}
                {submitState.status === "error" && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-[var(--surface-folder-2)] border border-[var(--accent-primary)]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <p className="text-[15px] font-sans text-[var(--ink-primary)]">
                      {submitState.message}
                    </p>
                    {submitState.mailtoUrl && (
                      <a
                        href={submitState.mailtoUrl}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent-fill)] text-[#FFFCF7] text-xs font-mono uppercase tracking-wider whitespace-nowrap hover:bg-[var(--accent-fill-hover)] transition-colors shrink-0"
                      >
                        <span>Open Email</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}

                {/* Submit Row */}
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs font-mono text-[var(--ink-secondary)]">
                    Replies sent from {CONTACT_EMAIL}
                  </p>
                  <button
                    type="submit"
                    disabled={isLoading}
                    data-testid="contact-submit"
                    className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-mono uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed min-h-[48px]"
                  >
                    {isLoading ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="w-4 h-4 rounded-full border-2 border-[#FFFCF7]/30 border-t-[#FFFCF7] animate-spin motion-reduce:animate-none"
                        />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform"
                        >
                          →
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Action Row: Email, LinkedIn, GitHub, Download Résumé + Copy Utilities */}
        <div className="max-w-4xl mx-auto space-y-4">
          <div
            role="group"
            aria-label="Direct contact links and resume"
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-mono uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
            >
              <span>Email</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
            >
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-mono uppercase tracking-wider text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>

            <a
              href={RESUME_PATH}
              download="Richards-Dakarapu-Resume.pdf"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--accent-primary)] bg-[var(--surface-card)] text-xs font-mono uppercase tracking-wider text-[var(--accent-primary)] font-semibold hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[46px]"
            >
              <span>Download Résumé</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          {/* Quick Copy Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono">
            <button
              type="button"
              data-testid="copy-email-btn"
              aria-label={`Copy email address ${CONTACT_EMAIL} to clipboard`}
              onClick={() => copyToClipboard(CONTACT_EMAIL, "email")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-xs font-mono text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer min-h-[40px]"
            >
              <span>{copiedKey === "email" ? "Copied" : `Copy ${CONTACT_EMAIL}`}</span>
            </button>

            <button
              type="button"
              data-testid="copy-phone-btn"
              aria-label={`Copy phone number ${PHONE} to clipboard`}
              onClick={() => copyToClipboard(PHONE, "phone")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-xs font-mono text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer min-h-[40px] tabular-nums"
            >
              <span>{copiedKey === "phone" ? "Copied" : `Copy ${PHONE}`}</span>
            </button>
          </div>
        </div>

        {/* Calligraphic Fountain-Pen Signature Sign-off */}
        <div className="pt-10 pb-4 border-t border-[var(--border-subtle)] flex flex-col items-center justify-center text-center space-y-2">
          <RichardsSignature variant="footer" />
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
            Full-Stack Developer · Portfolio 2026
          </p>
        </div>

        {/* Bottom Sub-Footer & Back to Top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[var(--ink-secondary)] pt-2">
          <p>© 2026 Richards Dakarapu. All rights reserved.</p>
          <button
            type="button"
            aria-label="Scroll back to top of page"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer min-h-[40px]"
          >
            <span>BACK TO TOP</span>
            <span
              className="transform group-hover:-translate-y-1 transition-transform"
              aria-hidden="true"
            >
              ↑
            </span>
          </button>
        </div>
      </div>

      {/* 1.5s Copied Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
      >
        {toastMessage && (
          <div
            data-testid="copied-toast"
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] border border-[var(--accent-primary)]/60 shadow-[0_14px_35px_rgba(41,37,31,0.28)] text-xs font-mono uppercase tracking-wider animate-fade-in"
          >
            <span
              className="w-2 h-2 rounded-full bg-[var(--accent-soft)] shrink-0"
              aria-hidden="true"
            />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </footer>
  );
}
