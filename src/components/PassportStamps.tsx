"use client";

import type { StampId } from "@/context/PassportContext";

export interface StampConfig {
  id: StampId;
  shortTitle: string;
  sub: string;
  rotation: number;
  inkColor: string;
  shape: "circle" | "oval" | "rect" | "hex";
}

export const STAMP_CONFIGS: StampConfig[] = [
  { id: "about", shortTitle: "01", sub: "ABOUT", rotation: -5, inkColor: "var(--accent-primary)", shape: "rect" },
  { id: "genesis", shortTitle: "G", sub: "GENESIS", rotation: 4, inkColor: "var(--accent-primary)", shape: "circle" },
  { id: "magnus", shortTitle: "M", sub: "MAGNUS", rotation: -4, inkColor: "var(--ink-primary)", shape: "hex" },
  { id: "spoorthis", shortTitle: "S", sub: "DUCKLING", rotation: 5, inkColor: "var(--accent-primary)", shape: "oval" },
  { id: "kadak", shortTitle: "KC", sub: "KADAK", rotation: -3, inkColor: "var(--ink-primary)", shape: "rect" },
  { id: "process", shortTitle: "03", sub: "PROCESS", rotation: 4, inkColor: "var(--accent-primary)", shape: "oval" },
  { id: "expertise", shortTitle: "04", sub: "STACK", rotation: -5, inkColor: "var(--accent-primary)", shape: "circle" },
  { id: "education", shortTitle: "05", sub: "B.TECH", rotation: 3, inkColor: "var(--ink-primary)", shape: "rect" },
  { id: "contact", shortTitle: "06", sub: "HELLO", rotation: -4, inkColor: "var(--accent-primary)", shape: "circle" },
];

const STAMP_MAP = new Map<StampId, StampConfig>(STAMP_CONFIGS.map((c) => [c.id, c]));

function StampGlyph({ id, inkColor }: { id: StampId; inkColor: string }) {
  switch (id) {
    case "genesis":
      return (
        <g stroke={inkColor} fill="none" strokeWidth="1.8" strokeLinecap="round">
          <path d="M35 16v8M31 20h8" />
          <text
            x="24"
            y="28"
            textAnchor="middle"
            fill={inkColor}
            stroke="none"
            fontSize="16"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            G
          </text>
        </g>
      );
    case "magnus":
      return (
        <path
          d="M17 29V15l7 8 7-8v14"
          stroke={inkColor}
          fill="none"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case "spoorthis":
      return (
        <g>
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fill={inkColor}
            fontSize="17"
            fontWeight="700"
            fontStyle="italic"
            fontFamily="Georgia, serif"
          >
            S
          </text>
          <circle cx="33" cy="17" r="1.5" fill={inkColor} />
        </g>
      );
    case "kadak":
      return (
        <text
          x="24"
          y="26"
          textAnchor="middle"
          fill={inkColor}
          fontSize="11.5"
          fontWeight="700"
          fontFamily="monospace"
          letterSpacing="-0.5"
        >
          &lt;KC/&gt;
        </text>
      );
    case "contact":
      return (
        <path
          d="M15 18h18v11H15z M15 18l9 6.5 9-6.5"
          stroke={inkColor}
          fill="none"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    default: {
      const cfg = STAMP_MAP.get(id);
      return (
        <text
          x="24"
          y="26"
          textAnchor="middle"
          fill={inkColor}
          fontSize="13"
          fontWeight="700"
          fontFamily="monospace"
        >
          {cfg?.shortTitle ?? "★"}
        </text>
      );
    }
  }
}

export function PassportStampSvg({
  id,
  className = "w-[54px] h-[54px]",
}: {
  id: StampId;
  className?: string;
}) {
  const config = STAMP_MAP.get(id) ?? STAMP_CONFIGS[0];

  return (
    <svg
      viewBox="0 0 48 48"
      className={`${className} overflow-visible opacity-95`}
      aria-label={`${config.sub} passport stamp`}
      role="img"
    >
      {config.shape === "circle" && (
        <>
          <circle
            cx="24"
            cy="24"
            r="21"
            fill="none"
            stroke={config.inkColor}
            strokeWidth="1.6"
            strokeDasharray="18 2 10 1.5"
          />
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="none"
            stroke={config.inkColor}
            strokeWidth="0.8"
            opacity="0.7"
          />
        </>
      )}
      {config.shape === "oval" && (
        <>
          <ellipse
            cx="24"
            cy="24"
            rx="22"
            ry="18"
            fill="none"
            stroke={config.inkColor}
            strokeWidth="1.6"
            strokeDasharray="16 2 12 1.5"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="19"
            ry="15"
            fill="none"
            stroke={config.inkColor}
            strokeWidth="0.8"
            opacity="0.7"
          />
        </>
      )}
      {config.shape === "rect" && (
        <>
          <rect
            x="3"
            y="7"
            width="42"
            height="34"
            rx="4"
            fill="none"
            stroke={config.inkColor}
            strokeWidth="1.6"
            strokeDasharray="20 2 14 1.5"
          />
          <rect
            x="6"
            y="10"
            width="36"
            height="28"
            rx="2.5"
            fill="none"
            stroke={config.inkColor}
            strokeWidth="0.75"
            opacity="0.7"
          />
        </>
      )}
      {config.shape === "hex" && (
        <polygon
          points="24,4 43,14 43,34 24,44 5,34 5,14"
          fill="none"
          stroke={config.inkColor}
          strokeWidth="1.6"
          strokeDasharray="16 2 12 1.5"
        />
      )}

      <StampGlyph id={config.id} inkColor={config.inkColor} />

      <text
        x="24"
        y="36.5"
        textAnchor="middle"
        fill={config.inkColor}
        fontSize="5.4"
        fontWeight="700"
        fontFamily="monospace"
        letterSpacing="0.6"
      >
        {config.sub}
      </text>
    </svg>
  );
}

interface PassportStampCellProps {
  config: StampConfig;
  isStamped: boolean;
  isFresh: boolean;
  reducedMotion: boolean;
  compact?: boolean;
}

export function PassportStampCell({
  config,
  isStamped,
  isFresh,
  reducedMotion,
  compact = false,
}: PassportStampCellProps) {
  return (
    <div
      data-testid={`passport-stamp-${config.id}`}
      data-stamped={isStamped ? "true" : "false"}
      className={`relative flex items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--surface-canvas)] overflow-visible ${
        compact ? "h-[46px]" : "h-[58px]"
      }`}
    >
      {!isStamped ? (
        <span className="text-[12px] font-mono text-[var(--ink-secondary)] uppercase tracking-wider select-none">
          {config.shortTitle}
        </span>
      ) : (
        <div
          style={
            {
              "--stamp-rot": `${config.rotation}deg`,
              transform: `rotate(${config.rotation}deg)`,
            } as React.CSSProperties
          }
          className={`relative flex items-center justify-center ${
            isFresh && !reducedMotion ? "animate-stamp-thunk" : ""
          }`}
        >
          {isFresh && !reducedMotion && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-[#722F42]/25 animate-ink-bleed pointer-events-none"
            />
          )}
          <PassportStampSvg
            id={config.id}
            className={compact ? "w-[42px] h-[42px]" : "w-[54px] h-[54px]"}
          />
        </div>
      )}
    </div>
  );
}
