export default function PaperGrain() {
  return (
    <div
      data-testid="paper-grain-overlay"
      aria-hidden="true"
      className="paper-grain-layer pointer-events-none fixed inset-0 z-[1]"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <filter id="editorial-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#editorial-paper-grain)" />
      </svg>
    </div>
  );
}
