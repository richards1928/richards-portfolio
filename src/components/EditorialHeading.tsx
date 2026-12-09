"use client";

export function RevealLine({
  children,
  inView,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  inView: boolean;
  delayMs?: number;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] -mb-[0.06em] ${className}`}>
      <span
        style={{ transitionDelay: `${delayMs}ms` }}
        className={`block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:transform-none ${
          inView ? "translate-y-0 opacity-100" : "translate-y-[108%] opacity-0"
        }`}
      >
        {children}
      </span>
    </span>
  );
}

export function InkUnderline({
  children,
  inView,
  delayMs = 240,
  className = "",
}: {
  children: React.ReactNode;
  inView: boolean;
  delayMs?: number;
  className?: string;
}) {
  return (
    <span
      data-testid="ink-underline-word"
      data-revealed={inView ? "true" : "false"}
      className={`relative inline-block ${className}`}
    >
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.08em] left-0 w-full h-[0.22em] overflow-visible"
      >
        <path
          d="M 2 8.5 Q 38 3.2, 72 6.8 T 118 5.2"
          pathLength={1}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: inView ? 0 : 1,
            transition: `stroke-dashoffset 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
          }}
          className="motion-reduce:transition-none opacity-80"
        />
      </svg>
    </span>
  );
}
