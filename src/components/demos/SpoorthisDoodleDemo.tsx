"use client";

export default function SpoorthisDoodleDemo({ isVisible }: { isVisible: boolean }) {
  const playState = isVisible ? "running" : "paused";

  return (
    <div
      data-testid="demo-spoorthis"
      data-paused={isVisible ? "false" : "true"}
      className="absolute inset-0 z-20 pointer-events-none overflow-hidden"
    >
      {/* Hand-drawn Crayon Doodle Border & Playful Accents */}
      <svg
        viewBox="0 0 640 400"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Playful Crayon Frame Path */}
        <path
          d="M 18 28 Q 160 12, 320 20 T 622 26 Q 630 200, 620 372 Q 460 386, 320 378 T 18 372 Q 10 200, 18 28 Z"
          fill="none"
          stroke="#F4B400"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2100"
          style={{ animationPlayState: playState }}
          className="animate-crayon-draw opacity-90"
        />

        {/* Top-Right Crayon Sunburst */}
        <g
          stroke="#E88B2E"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
          style={{ animationPlayState: playState }}
          className="animate-crayon-draw"
          strokeDasharray="260"
        >
          <circle cx="578" cy="64" r="16" fill="#FDE68A" fillOpacity="0.65" />
          <path d="M578 36v-8M578 92v8M550 64h-8M606 64h8M558 44l-6-6M598 84l6 6M598 44l6-6M558 84l-6 6" />
        </g>

        {/* Top-Left Playful Star & Squiggle */}
        <path
          d="M 52 54 L 58 68 L 73 70 L 62 79 L 65 94 L 52 86 L 39 94 L 42 79 L 31 70 L 46 68 Z"
          fill="#FFFCF7"
          fillOpacity="0.85"
          stroke="#722F42"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeDasharray="220"
          style={{ animationPlayState: playState }}
          className="animate-crayon-draw"
        />

        {/* Rainbow Arc Top Center */}
        <path
          d="M 255 56 Q 320 12, 385 56"
          fill="none"
          stroke="#722F42"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="180"
          style={{ animationPlayState: playState }}
          className="animate-crayon-draw"
        />
        <path
          d="M 268 60 Q 320 24, 372 60"
          fill="none"
          stroke="#F4B400"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="160"
          style={{ animationPlayState: playState }}
          className="animate-crayon-draw"
        />
      </svg>

      {/* Waddling Tiny Duck Across Bottom Edge */}
      <div
        data-testid="spoorthis-waddling-duck"
        style={{ animationPlayState: playState }}
        className="absolute bottom-2.5 left-0 animate-duck-walk"
      >
        <div
          style={{ animationPlayState: playState }}
          className="animate-duck-waddle flex items-center gap-1"
        >
          <svg
            viewBox="0 0 64 52"
            className="w-12 h-10 drop-shadow-md"
            role="img"
            aria-label="Playful waddling duckling illustration"
          >
            {/* Little webbed feet */}
            <path
              d="M24 44 L22 49 M24 44 L28 49 M37 44 L36 49 M37 44 L42 49"
              stroke="#E88B2E"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Body */}
            <ellipse cx="29" cy="34" rx="17" ry="12" fill="#FCD34D" stroke="#29251F" strokeWidth="2.2" />
            {/* Wing */}
            <path
              d="M21 32 Q29 27 36 34 Q29 39 21 32 Z"
              fill="#F59E0B"
              stroke="#29251F"
              strokeWidth="1.8"
            />
            {/* Tail tuft */}
            <path
              d="M12 31 L7 25 L14 28 Z"
              fill="#FCD34D"
              stroke="#29251F"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Head */}
            <circle cx="43" cy="20" r="10.5" fill="#FCD34D" stroke="#29251F" strokeWidth="2.2" />
            {/* Beak */}
            <path
              d="M52 19 L61 21 L52 24 Z"
              fill="#EA580C"
              stroke="#29251F"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Eye & blush */}
            <circle cx="46" cy="18" r="2" fill="#29251F" />
            <circle cx="42" cy="22.5" r="2.2" fill="#F43F5E" opacity="0.45" />
          </svg>
        </div>
      </div>

      {/* Subtle Bottom-Right Caption */}
      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[var(--surface-card)]/95 border border-[var(--border-subtle)] shadow-xs">
        <span className="text-xs font-mono text-[var(--accent-primary)] font-semibold">
          Nursery – Grade 7
        </span>
      </div>
    </div>
  );
}
