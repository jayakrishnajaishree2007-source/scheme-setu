"use client";

import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSelector } from "./LanguageSelector";
import { JourneyIndicator } from "./JourneyIndicator";
import { Sparkles, User, Menu, ShieldCheck } from "lucide-react";
import { useState } from "react";

export function AppHeader({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full h-16 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-4 md:px-6 flex items-center justify-between transition-colors">
      {/* Brand & Mobile Menu */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            aria-label="Toggle student context sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-slate-900 dark:text-slate-100 text-base leading-tight tracking-tight flex items-center gap-1">
              Scheme Setu <span className="text-blue-600 dark:text-blue-400">AI</span>
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Scholarship Application Agent
            </span>
          </div>
        </Link>

        {/* Demo Mode Connection Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[11px] font-semibold border border-amber-200/80 dark:border-amber-900/50">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>Demo Mode</span>
        </div>
      </div>

      {/* Center Journey Progress Indicator */}
      <JourneyIndicator />

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        <LanguageSelector />
        <ThemeToggle />

        {/* Profile Control */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 transition-all shadow-2xs cursor-pointer"
            aria-label="Student Profile Menu"
          >
            <User className="w-4 h-4" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Student Session
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" /> Active Session (Local)
                </p>
              </div>
              <div className="py-1">
                <Link
                  href="/app"
                  onClick={() => setShowProfileMenu(false)}
                  className="block px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Chat Agent Workspace
                </Link>
                <Link
                  href="/app/documents"
                  onClick={() => setShowProfileMenu(false)}
                  className="block px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Document Locker
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
