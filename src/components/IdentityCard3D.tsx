"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface IdentityCard3DProps {
  className?: string;
  showLanyard?: boolean;
}

export default function IdentityCard3D({
  className = "",
  showLanyard = true,
}: IdentityCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const toggleFlip = () => {
    setIsFlipping(true);
    setIsFlipped((prev) => !prev);
    setTimeout(() => setIsFlipping(false), 850);
  };

  // Desktop mouse parallax with damping
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  // Passive gentle floating motion
  const [idleOffset, setIdleOffset] = useState(0);
  useEffect(() => {
    let frame: number;
    let startTime: number | null = null;

    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const elapsed = (time - startTime) / 1000;
      setIdleOffset(Math.sin(elapsed * 1.6) * 4);
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const copyToClipboard = async (text: string, type: "email" | "phone", e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      if (type === "email") {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2200);
      } else {
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 2200);
      }
    } catch {
      // fallback
    }
  };

  const email = "richardsdakarapu19@gmail.com";
  const phone = "+91 6281967780";
  const github = "https://github.com/richards1928";
  const location = "Hyderabad, India";

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Hanging Lanyard String & Metal Swivel Snap Clip in Burgundy & Espresso */}
      {showLanyard && (
        <div className="flex flex-col items-center pointer-events-none z-20 -mb-2">
          {/* Lanyard Fabric Strap */}
          <div
            className="w-4 h-14 sm:h-16 bg-gradient-to-b from-[#51202F] via-[#29251F] to-[#51202F] shadow-sm relative overflow-hidden"
            style={{
              clipPath: "polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%)",
            }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(#EAE2D6_1px,transparent_1px)] [background-size:3px_3px] opacity-20" />
            <div className="w-0.5 h-full bg-[#722F42] mx-auto opacity-70" />
          </div>

          {/* Metal Swivel Trigger Snap Clip */}
          <div className="w-7 h-7 flex flex-col items-center -mt-1">
            <div className="w-4 h-2.5 rounded-full border-2 border-[#A8A29E] bg-gradient-to-b from-[#D6D3D1] to-[#78716C] shadow-sm" />
            <div className="w-3 h-3.5 bg-gradient-to-r from-[#D6D3D1] via-[#E7E5E4] to-[#A8A29E] rounded-xs -mt-0.5 shadow-sm border border-[#78716C]/40" />
            <div className="w-4 h-2 bg-gradient-to-b from-[#78716C] to-[#51202F] rounded-b-md shadow-xs" />
          </div>
        </div>
      )}

      {/* 
        CANONICAL 3D CARD STRUCTURE:
        1. Parent container with explicit perspective
        2. Inner card container with transform-style: preserve-3d, rotated by flip state
        3. Front Face with backface-visibility: hidden and translateZ(1px)
        4. Back Face with backface-visibility: hidden, rotateY(180deg) and translateZ(1px)
      */}
      <div
        style={{
          perspective: "1200px",
          WebkitPerspective: "1200px",
        }}
        className="relative"
      >
        {/* Dynamic Subtle Burgundy Ambient Drop Shadow */}
        <div
          style={{
            transform: `translate(${rotate.y * 1.2}px, ${Math.abs(rotate.x) + 20}px)`,
            opacity: isHovered ? 0.35 : 0.22,
          }}
          className="absolute inset-x-4 -bottom-4 h-12 bg-[#51202F] blur-xl rounded-full transition-all duration-300 pointer-events-none"
        />

        {/* 2. Inner Rotating Card with preserve-3d */}
        <div
          ref={cardRef}
          data-testid="identity-card-3d"
          data-flipped={isFlipped ? "true" : "false"}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={toggleFlip}
          style={{
            transformStyle: "preserve-3d",
            WebkitTransformStyle: "preserve-3d",
            transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y + (isFlipped ? 180 : 0)}deg) translateY(${idleOffset}px)`,
            WebkitTransform: `rotateX(${rotate.x}deg) rotateY(${rotate.y + (isFlipped ? 180 : 0)}deg) translateY(${idleOffset}px)`,
            transition: isFlipping
              ? "transform 800ms cubic-bezier(0.16, 1, 0.3, 1)"
              : isHovered
              ? "transform 150ms ease-out"
              : "transform 800ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="w-[300px] min-[380px]:w-[320px] sm:w-[340px] h-[480px] sm:h-[500px] relative cursor-pointer group active:scale-[0.985]"
        >
          {/* =========================================================================
              3. FRONT FACE (Authentic Photo + Minimal Burgundy ID Layout)
              ========================================================================= */}
          <div
            data-testid="card-front"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(0deg) translateZ(1px)",
              WebkitTransform: "rotateY(0deg) translateZ(1px)",
              transformStyle: "preserve-3d",
            }}
            className="absolute inset-0 w-full h-full rounded-[24px] bg-[#FFFCF7] border border-[#DDD4C8] shadow-tactile-deep p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
          >
            {/* Lanyard Slot Cutout */}
            <div className="w-12 h-2 mx-auto -mt-0.5 mb-2 rounded-full border border-[#DDD4C8] bg-[#EAE2D6] flex items-center justify-center shrink-0">
              <div className="w-6 h-0.5 rounded-full bg-[#29251F]/30" />
            </div>

            {/* Badge Top Header: RD Monogram & PASS 2026 */}
            <div className="flex items-center justify-between pb-2 border-b border-[#DDD4C8]/80 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#722F42] text-[#FFFCF7] flex items-center justify-center font-serif text-[11px] font-semibold tracking-tight shadow-2xs">
                  RD
                </div>
                <span className="font-serif text-sm tracking-wider font-semibold text-[#29251F]">
                  RICHARDS DAKARAPU
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-widest text-[#722F42] uppercase font-semibold">
                <span>PASS 2026</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#722F42]" />
              </div>
            </div>

            {/* Authentic Photograph Container */}
            <div className="relative my-2 w-full h-[230px] sm:h-[245px] rounded-xl overflow-hidden border border-[#DDD4C8] bg-[#EAE2D6] shadow-inner group-hover:scale-[1.01] transition-transform shrink-0">
              <Image
                src="/images/richards-profile.jpg"
                alt="Richards Dakarapu - Personal Developer Identity"
                fill
                priority
                sizes="(max-width: 640px) 320px, 340px"
                className="object-cover object-[center_18%]"
              />
              {/* Subtle Burgundy Badge Tag on Photo */}
              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-sm bg-[#51202F]/90 backdrop-blur-xs text-[#FFFCF7] border border-[#A66B78]/40 shadow-xs">
                <span className="text-[9px] font-mono tracking-wider font-medium uppercase">
                  HYDERABAD, IN
                </span>
              </div>
            </div>

            {/* Identity Details */}
            <div className="space-y-0.5 text-center shrink-0">
              <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#29251F] leading-tight tracking-tight uppercase">
                RICHARDS DAKARAPU
              </h3>
              <p className="text-[11px] font-mono font-semibold text-[#722F42] uppercase tracking-widest">
                FULL-STACK DEVELOPER
              </p>
              <p className="text-[10px] font-mono tracking-widest uppercase text-[#6E655B]">
                HYDERABAD, INDIA
              </p>
            </div>

            {/* Bottom Footer: Status & "FLIP CARD" Button */}
            <div className="pt-2 border-t border-[#DDD4C8]/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAE2D6]/80 text-[10px] font-sans text-[#29251F] border border-[#DDD4C8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#722F42] animate-pulse" />
                <span>Available for work</span>
              </div>

              <button
                type="button"
                data-testid="flip-button-front"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFlip();
                }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#722F42] text-[#FFFCF7] text-[10px] font-mono tracking-wider uppercase shadow-xs hover:bg-[#51202F] active:bg-[#51202F] transition-colors cursor-pointer"
              >
                <span>FLIP CARD</span>
                <span className="text-xs">↺</span>
              </button>
            </div>
          </div>

          {/* =========================================================================
              4. BACK FACE (Prominent Contact Details in Warm Ivory + Burgundy)
              ========================================================================= */}
          <div
            data-testid="card-back"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(1px)",
              WebkitTransform: "rotateY(180deg) translateZ(1px)",
              transformStyle: "preserve-3d",
            }}
            className="absolute inset-0 w-full h-full rounded-[24px] bg-[#FFFCF7] border border-[#DDD4C8] shadow-tactile-deep p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
          >
            {/* Lanyard Slot Cutout */}
            <div className="w-12 h-2 mx-auto -mt-0.5 mb-2 rounded-full border border-[#DDD4C8] bg-[#EAE2D6] flex items-center justify-center shrink-0">
              <div className="w-6 h-0.5 rounded-full bg-[#29251F]/30" />
            </div>

            {/* Back Header: RD Monogram & BACK OF CARD label */}
            <div className="pb-2 border-b border-[#DDD4C8]/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#722F42] text-[#FFFCF7] flex items-center justify-center font-serif text-xs font-semibold shadow-xs">
                  RD
                </div>
                <div>
                  <h4 className="font-serif text-sm font-semibold text-[#29251F] tracking-tight leading-none">
                    Richards Dakarapu
                  </h4>
                  <p className="text-[9px] font-mono uppercase tracking-widest text-[#722F42] font-medium mt-0.5">
                    BACK OF CARD · DIGITAL BUSINESS CARD
                  </p>
                </div>
              </div>
              <div className="px-2 py-0.5 rounded-full bg-[#EAE2D6] border border-[#DDD4C8] text-[9px] font-mono font-medium text-[#29251F]">
                HYDERABAD
              </div>
            </div>

            {/* Three Contact Rows: EMAIL, PHONE, GITHUB */}
            <div className="space-y-2.5 my-auto">
              {/* 01 — EMAIL */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="group/row p-2.5 rounded-xl bg-[#F5F0E8]/90 border border-[#DDD4C8] hover:border-[#722F42] hover:bg-[#F5F0E8] transition-all duration-200"
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#6E655B] mb-1">
                  <span className="flex items-center gap-1.5 font-semibold text-[#29251F]">
                    <span className="text-[#722F42]">01</span>
                    <span>EMAIL</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => copyToClipboard(email, "email", e)}
                    className="px-2 py-0.5 rounded bg-[#29251F] text-[#FFFCF7] text-[9px] uppercase font-mono hover:bg-[#722F42] transition-colors cursor-pointer"
                  >
                    {copiedEmail ? "Copied!" : "Copy"}
                  </button>
                </div>
                <a
                  href={`mailto:${email}`}
                  data-testid="email-link"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 text-xs font-mono text-[#29251F] hover:text-[#722F42] transition-colors truncate"
                >
                  <svg
                    className="w-4 h-4 text-[#722F42] shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="truncate font-medium">{email}</span>
                </a>
              </div>

              {/* 02 — PHONE */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="group/row p-2.5 rounded-xl bg-[#F5F0E8]/90 border border-[#DDD4C8] hover:border-[#722F42] hover:bg-[#F5F0E8] transition-all duration-200"
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#6E655B] mb-1">
                  <span className="flex items-center gap-1.5 font-semibold text-[#29251F]">
                    <span className="text-[#722F42]">02</span>
                    <span>PHONE</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => copyToClipboard(phone, "phone", e)}
                    className="px-2 py-0.5 rounded bg-[#29251F] text-[#FFFCF7] text-[9px] uppercase font-mono hover:bg-[#722F42] transition-colors cursor-pointer"
                  >
                    {copiedPhone ? "Copied!" : "Copy"}
                  </button>
                </div>
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  data-testid="phone-link"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 text-xs font-mono text-[#29251F] hover:text-[#722F42] transition-colors"
                >
                  <svg
                    className="w-4 h-4 text-[#722F42] shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span className="font-medium">{phone}</span>
                </a>
              </div>

              {/* 03 — GITHUB */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="group/row p-2.5 rounded-xl bg-[#F5F0E8]/90 border border-[#DDD4C8] hover:border-[#722F42] hover:bg-[#F5F0E8] transition-all duration-200"
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#6E655B] mb-1">
                  <span className="flex items-center gap-1.5 font-semibold text-[#29251F]">
                    <span className="text-[#722F42]">03</span>
                    <span>GITHUB</span>
                  </span>
                  <span className="text-[9px] font-mono text-[#722F42] font-semibold">PROFILE</span>
                </div>
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="github-link"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center justify-between gap-2 text-xs font-mono text-[#29251F] hover:text-[#722F42] transition-colors"
                >
                  <div className="flex items-center gap-2 truncate">
                    <svg
                      className="w-4 h-4 text-[#722F42] shrink-0"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      />
                    </svg>
                    <span className="font-medium">richards1928</span>
                  </div>
                  <span className="text-xs text-[#722F42]">↗</span>
                </a>
              </div>
            </div>

            {/* Location & Academic Note */}
            <div className="px-2.5 py-1.5 rounded-lg bg-[#EAE2D6]/70 border border-[#DDD4C8] flex items-center justify-between text-[10px] font-mono text-[#6E655B] shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#722F42]" />
                <span className="text-[#29251F] font-medium">{location}</span>
              </div>
              <span className="text-[#722F42] font-semibold">B.Tech CSM · 8.56 CGPA</span>
            </div>

            {/* Bottom Footer: "FLIP CARD" Return Button */}
            <div className="pt-2 border-t border-[#DDD4C8]/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#6E655B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#722F42]" />
                <span>Click to return</span>
              </div>

              <button
                type="button"
                data-testid="flip-button-back"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFlip();
                }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#722F42] text-[#FFFCF7] text-[10px] font-mono tracking-wider uppercase shadow-xs hover:bg-[#51202F] active:bg-[#51202F] transition-colors cursor-pointer"
              >
                <span>FLIP CARD</span>
                <span className="text-xs">↻</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
