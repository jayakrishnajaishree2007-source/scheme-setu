"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { DemoKeyOverlay } from "./DemoKeyOverlay";

const PUBLIC_NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Schemes", href: "/schemes" },
  { label: "Student", href: "/student/login" },
  { label: "Institute", href: "/about" },
  { label: "Track Application", href: "/track" },
  { label: "Contact Us", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize =
      fontScale === "sm" ? "12px" : fontScale === "lg" ? "15px" : "13px";
  }, [fontScale]);

  return (
    <header className="bg-white border-b-2 border-[#1e3a8a]">
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 z-50 bg-[#1e3a8a] text-white px-3 py-2 text-xs"
      >
        Skip to Main Content
      </a>

      {/* Top utility bar */}
      <div className="bg-[#0b1c4d] text-white text-[11px]">
        <div className="max-w-7xl mx-auto px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="hidden sm:inline">Government of India (Demo) | Ministry of Education (Demo)</span>
            <span className="sm:hidden">GoI (Demo) | MoE (Demo)</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <a href="#main-content" className="hover:underline">Skip to Main Content</a>
            <span className="text-white/40">|</span>
            <a href="#sr" onClick={(e)=>e.preventDefault()} className="hover:underline">Screen Reader Access</a>
            <span className="text-white/40">|</span>
            <div className="flex items-center gap-1">
              <span className="mr-1 hidden sm:inline">Font Size:</span>
              <button
                onClick={() => setFontScale("sm")}
                className={`px-1.5 py-0.5 border border-white/30 ${fontScale === "sm" ? "bg-white text-[#0b1c4d]" : ""}`}
                aria-label="Small font"
              >A-</button>
              <button
                onClick={() => setFontScale("md")}
                className={`px-1.5 py-0.5 border border-white/30 ${fontScale === "md" ? "bg-white text-[#0b1c4d]" : ""}`}
                aria-label="Medium font"
              >A</button>
              <button
                onClick={() => setFontScale("lg")}
                className={`px-1.5 py-0.5 border border-white/30 ${fontScale === "lg" ? "bg-white text-[#0b1c4d]" : ""}`}
                aria-label="Large font"
              >A+</button>
            </div>
            <span className="text-white/40 hidden sm:inline">|</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as "en" | "hi")}
              className="bg-[#0b1c4d] text-white border border-white/30 px-1.5 py-0.5 text-[11px]"
              aria-label="Language"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="max-w-7xl mx-auto px-3 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3">
          {/* Government emblem placeholder */}
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fff8e1] border-2 border-[#d97706] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 64 64" className="w-9 h-9 sm:w-10 sm:h-10" aria-label="Government Emblem (Demo)">
              <circle cx="32" cy="32" r="29" fill="#fff8e1" stroke="#d97706" strokeWidth="1.5" />
              <path d="M32 12 L36 24 L48 24 L38 32 L42 44 L32 36 L22 44 L26 32 L16 24 L28 24 Z" fill="#d97706" opacity="0.85" />
              <circle cx="32" cy="32" r="3" fill="#1e3a8a" />
              <text x="32" y="56" textAnchor="middle" fontSize="6" fill="#1e3a8a" fontWeight="700">DEMO</text>
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[15px] sm:text-[18px] font-bold text-[#1e3a8a]">
              National Scholarship Demo Portal
            </div>
            <div className="text-[10.5px] sm:text-[11.5px] text-[#475569]">
              Ministry of Education — Academic Demonstration
            </div>
          </div>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden md:inline-block text-[10.5px] font-bold px-2 py-1 bg-[#fef3c7] text-[#92400e] border border-[#fbbf24] uppercase tracking-wider">
            Demo Portal — Not an Official Government Website
          </span>
          <button
            onClick={() => setMobileNavOpen((s) => !s)}
            className="md:hidden p-2 border border-[#1e3a8a] text-[#1e3a8a]"
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileNavOpen ? (
                <path d="M6 6L18 18M6 18L18 6" />
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Main nav */}
      <nav className="bg-[#1e3a8a] text-white" ref={menuRef}>
        <div className="max-w-7xl mx-auto px-1 hidden md:flex items-stretch">
          {PUBLIC_NAV.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2.5 text-[12.5px] font-semibold border-r border-[#1d4ed8] hover:bg-[#1d4ed8] transition-colors ${
                  isActive ? "bg-[#facc15] text-[#0b1c4d]" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="ml-auto flex items-stretch gap-1">
            <div className="flex items-center px-1">
              <DemoKeyOverlay />
            </div>
            <button
              onClick={() => router.push("/student/login")}
              className="px-3.5 py-2.5 text-[12.5px] font-semibold bg-[#16a34a] hover:bg-[#15803d] flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
              </svg>
              Student Login
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileNavOpen && (
          <div className="md:hidden flex flex-col border-t border-[#1d4ed8]">
            {PUBLIC_NAV.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`px-3 py-2.5 text-[13px] font-semibold border-b border-[#1d4ed8] hover:bg-[#1d4ed8] ${
                    isActive ? "bg-[#facc15] text-[#0b1c4d]" : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={() => {
                setMobileNavOpen(false);
                router.push("/student/login");
              }}
              className="text-left px-3 py-2.5 text-[13px] font-semibold bg-[#16a34a] hover:bg-[#15803d]"
            >
              Student Login
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
