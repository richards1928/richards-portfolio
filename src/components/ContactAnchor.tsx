"use client";

import { useState } from "react";
import { useInView } from "@/hooks/useInView";
import IdentityCard3D from "@/components/IdentityCard3D";

export default function ContactAnchor() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.15 });

  const email = "richardsdakarapu19@gmail.com";
  const phone = "+91 6281967780";
  const github = "https://github.com/richards1928";

  const copyToClipboard = async (text: string, type: "email" | "phone") => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      if (type === "email") {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2400);
      } else {
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 2400);
      }
    } catch {
      // fallback
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer
      id="contact"
      aria-label="Closing Experience and Contact"
      className="relative pt-20 sm:pt-28 pb-16 px-4 min-[390px]:px-6 sm:px-8 max-w-7xl mx-auto scroll-mt-20 z-10 overflow-x-clip"
    >
      {/* Ambient Burgundy Glow Orbs in Closing Section */}
      <div className="hidden sm:block glow-orb-burgundy animate-ambient-slow top-10 left-10 -z-10" aria-hidden="true" />
      <div className="hidden sm:block glow-orb-burgundy-soft animate-ambient-medium bottom-20 right-10 -z-10" aria-hidden="true" />

      <div className="space-y-16 sm:space-y-20">
        {/* Suspended Lanyard Badge Returning at the Top of Closing */}
        <div className="flex flex-col items-center justify-center">
          <div className="text-center mb-4 space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#722F42] font-semibold">
              COMMUNICATION PASS
            </span>
            <p className="text-xs font-sans text-[#6E655B]">
              Click card to view communication channels or flip back
            </p>
          </div>
          <IdentityCard3D showLanyard={true} />
        </div>

        {/* Central Closing Statement: "Let's Build Something Beautiful." */}
        <div
          ref={headerRef}
          className={`text-center space-y-6 max-w-4xl mx-auto transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFCF7] border border-[#DDD4C8] text-xs font-mono uppercase tracking-widest text-[#29251F] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#722F42] animate-pulse" />
            <span>NOW ACCEPTING SELECT PROJECTS FOR 2026</span>
          </div>

          <h2 className="font-serif text-4xl min-[390px]:text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-normal text-[#29251F] leading-[1.08] tracking-tight">
            Let&apos;s Build Something{" "}
            <span className="font-script text-5xl min-[390px]:text-6xl sm:text-7xl md:text-8xl lg:text-[6.5rem] text-[#722F42] block sm:inline sm:ml-2 font-normal">
              Beautiful.
            </span>
          </h2>

          <p className="font-sans text-base sm:text-lg md:text-xl text-[#6E655B] font-light max-w-2xl mx-auto leading-relaxed">
            I&apos;m always open to meaningful collaborations, ambitious ideas, and creative engineering challenges.
          </p>

          <p className="text-[11px] font-mono tracking-widest uppercase text-[#722F42] font-semibold">
            LET&apos;S CREATE SOMETHING PEOPLE REMEMBER
          </p>

          {/* Direct Interactive Contact Pill Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <a
              href={`mailto:${email}`}
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#29251F] text-[#FFFCF7] text-xs font-sans uppercase tracking-wider hover:bg-[#722F42] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[48px]"
            >
              <span>Send An Email</span>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform">
                ↗
              </span>
            </a>

            <button
              type="button"
              onClick={() => copyToClipboard(email, "email")}
              className="px-6 py-3.5 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-xs font-sans uppercase tracking-wider text-[#29251F] hover:border-[#722F42] hover:text-[#722F42] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer min-h-[48px]"
            >
              {copiedEmail ? "Copied to Clipboard!" : "Copy Email"}
            </button>

            <button
              type="button"
              onClick={() => copyToClipboard(phone, "phone")}
              className="px-6 py-3.5 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-xs font-sans uppercase tracking-wider text-[#29251F] hover:border-[#722F42] hover:text-[#722F42] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer min-h-[48px]"
            >
              {copiedPhone ? "Copied Phone!" : "Copy Phone"}
            </button>

            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-xs font-sans uppercase tracking-wider text-[#29251F] hover:border-[#722F42] hover:text-[#722F42] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 min-h-[48px]"
            >
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* Reference Calligraphic Signature Sign-off (Frame 22) */}
        <div className="pt-16 pb-8 border-t border-[#DDD4C8] flex flex-col items-center justify-center text-center space-y-2">
          <div className="font-script text-4xl sm:text-5xl text-[#722F42] font-normal">
            Richards
          </div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#6E655B]">
            Creative Full-Stack Engineer · Portfolio 2026
          </p>
          <p className="text-[11px] font-sans text-[#722F42]">
            Hyderabad, India · Designed with intention · Engineered for reliability
          </p>
        </div>

        {/* Bottom Sub-Footer & Back to Top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#78716A] pt-4">
          <p>© 2026 Richards Dakarapu. All rights reserved.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 hover:text-[#1D1B18] transition-colors cursor-pointer min-h-[40px]"
          >
            <span>BACK TO TOP</span>
            <span className="transform group-hover:-translate-y-1 transition-transform">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}