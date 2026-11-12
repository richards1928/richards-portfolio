"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      const sections = ["hero", "about", "work", "expertise", "philosophy", "education", "contact"];
      const scrollPosition = window.scrollY + 180;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile drawer is open & support Escape key
  useEffect(() => {
    if (mobileMenuOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileMenuOpen(false);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [mobileMenuOpen]);

  const navItems = [
    { href: "#hero", id: "hero", label: "Home", num: "01" },
    { href: "#about", id: "about", label: "About", num: "02" },
    { href: "#work", id: "work", label: "Works", num: "03" },
    { href: "#expertise", id: "expertise", label: "Expertise", num: "04" },
    { href: "#contact", id: "contact", label: "Contact", num: "05" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#F5F0E8]/90 backdrop-blur-md border-b border-[#DDD4C8] shadow-[0_4px_20px_rgba(41,37,31,0.03)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Main Navigation"
        className="max-w-7xl mx-auto px-4 min-[390px]:px-6 sm:px-8 h-20 flex items-center justify-between w-full"
      >
        {/* Brand */}
        <Link
          href="#hero"
          className="group flex items-center gap-2.5 text-[#29251F] transition-opacity min-w-0"
          aria-label="Richards Dakarapu — Home"
        >
          <span className="w-2 h-2 rounded-full bg-[#722F42] group-hover:scale-125 transition-transform shrink-0" />
          <span className="font-serif text-lg sm:text-xl tracking-tight font-medium text-[#29251F] truncate">
            Richards Dakarapu
          </span>
          <span className="hidden md:inline-block text-[11px] font-sans uppercase tracking-widest text-[#6E655B] pl-2 border-l border-[#DDD4C8] shrink-0">
            Creative Engineer
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-7 text-sm font-sans">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={`group relative py-1 px-0.5 transition-all duration-200 inline-block ${
                      isActive
                        ? "text-[#29251F] font-medium"
                        : "text-[#6E655B] hover:text-[#29251F] hover:-translate-y-0.5"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-0.5 bg-[#722F42] rounded-full transition-all duration-300 ease-out origin-left ${
                        isActive
                          ? "opacity-100 scale-x-100"
                          : "opacity-0 scale-x-0 group-hover:opacity-40 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="#contact"
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#29251F] text-[#FFFCF7] text-xs font-sans tracking-wide uppercase hover:bg-[#722F42] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 min-h-[40px]"
          >
            <span>Let&apos;s Connect</span>
            <svg
              className="w-3.5 h-3.5 shrink-0 transform group-hover:translate-x-1 transition-transform duration-300"
              width="14"
              height="14"
              style={{ width: "14px", height: "14px", minWidth: "14px", minHeight: "14px" }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          className="md:hidden shrink-0 flex flex-col justify-center items-center w-11 h-11 rounded-full border border-[#DDD4C8] bg-[#FFFCF7] text-[#29251F] hover:border-[#29251F] transition-colors focus:outline-none cursor-pointer"
          style={{ width: "44px", height: "44px", minWidth: "44px", minHeight: "44px" }}
        >
          <div className="w-4 h-3.5 flex flex-col justify-between" style={{ width: "16px", height: "14px" }}>
            <span
              className={`h-0.5 bg-[#29251F] rounded-full transition-all duration-300 ${
                mobileMenuOpen ? "rotate-45 translate-y-1.5" : ""
              }`}
            />
            <span
              className={`h-0.5 bg-[#29251F] rounded-full transition-opacity duration-200 ${
                mobileMenuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`h-0.5 bg-[#29251F] rounded-full transition-all duration-300 ${
                mobileMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
              }`}
            />
          </div>
        </button>
      </nav>

      {/* Mobile Drawer Menu */}
      <div
        className={`md:hidden fixed inset-0 top-20 bg-[#F5F0E8] z-40 flex flex-col justify-between px-6 py-8 border-t border-[#DDD4C8] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto translate-y-0"
            : "opacity-0 pointer-events-none -translate-y-4"
        }`}
      >
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-widest text-[#6E655B] font-sans font-medium">
            Menu Navigation
          </p>
          <ul className="space-y-2">
            {navItems.map((item, idx) => (
              <li
                key={item.id}
                style={{
                  transitionDelay: mobileMenuOpen ? `${idx * 45}ms` : "0ms",
                }}
                className={`transition-all duration-300 ease-out ${
                  mobileMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-3"
                }`}
              >
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="group flex items-center justify-between py-3 text-2xl font-serif text-[#29251F] border-b border-[#DDD4C8]/60 hover:text-[#722F42] hover:pl-2 transition-all duration-200 min-h-[48px]"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#722F42] opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-xs font-sans text-[#6E655B]">
                    {item.num}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-6 border-t border-[#DDD4C8] space-y-4">
          <div className="flex items-center justify-between text-xs font-sans text-[#6E655B]">
            <span>Hyderabad, India</span>
            <span>Available for Select Work</span>
          </div>
          <Link
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full py-3.5 text-center rounded-full bg-[#29251F] text-[#FFFCF7] text-sm font-sans tracking-wide flex items-center justify-center hover:bg-[#722F42] hover:shadow-md transition-all duration-300 min-h-[48px]"
          >
            Let&apos;s Connect
          </Link>
        </div>
      </div>
    </header>
  );
}
