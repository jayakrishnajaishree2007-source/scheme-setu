"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePortal } from "@/context/PortalContext";
import { DemoKeyOverlay } from "./DemoKeyOverlay";

export function StudentHeader({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const router = useRouter();
  const { student, logout, notifications } = usePortal();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = () => {
    if (confirm("Are you sure you want to logout?")) {
      logout();
      router.push("/student/login");
    }
  };

  return (
    <header className="bg-white border-b-2 border-[#1e3a8a] sticky top-0 z-30">
      <div className="bg-[#0b1c4d] text-white text-[10.5px]">
        <div className="max-w-full px-3 py-1 flex items-center justify-between gap-2">
          <span className="truncate">Government of India (Demo) | Ministry of Education (Demo) | Student Portal</span>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Last Login: 04 Aug 2026, 09:00 AM</span>
            <span className="text-white/40 hidden md:inline">|</span>
            <DemoKeyOverlay />
          </div>
        </div>
      </div>
      <div className="px-3 py-2 flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 border border-[#1e3a8a] text-[#1e3a8a]"
          aria-label="Open menu"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <Link href="/student" className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#fff8e1] border-2 border-[#d97706] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 64 64" className="w-6 h-6">
              <circle cx="32" cy="32" r="29" fill="#fff8e1" stroke="#d97706" strokeWidth="2" />
              <path d="M32 12 L36 24 L48 24 L38 32 L42 44 L32 36 L22 44 L26 32 L16 24 L28 24 Z" fill="#d97706" opacity="0.85" />
              <text x="32" y="55" textAnchor="middle" fontSize="6" fill="#1e3a8a" fontWeight="700">DEMO</text>
            </svg>
          </div>
          <div className="leading-tight min-w-0 hidden sm:block">
            <div className="text-[14px] font-bold text-[#1e3a8a] truncate">
              National Scholarship Demo Portal
            </div>
            <div className="text-[10.5px] text-slate-600 truncate">
              Student Dashboard — Academic Demonstration
            </div>
          </div>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden md:inline-block text-[10.5px] font-bold px-2 py-1 bg-[#fef3c7] text-[#92400e] border border-[#fbbf24] uppercase tracking-wider">
            Demo Portal
          </span>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setNotifOpen((s) => !s);
                setMenuOpen(false);
              }}
              className="relative p-2 border border-slate-300 text-[#1e3a8a] hover:bg-slate-50"
              aria-label="Notifications"
            >
              <svg className="w-4.5 h-4.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#dc2626] text-white text-[9px] font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center" style={{minWidth: 16, height: 16}}>
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-1 w-80 max-w-[90vw] bg-white border border-slate-300 shadow-lg z-50">
                <div className="bg-[#1e3a8a] text-white text-[12px] font-semibold px-3 py-2 flex items-center justify-between">
                  <span>Notifications ({unreadCount} unread)</span>
                  <Link className="text-white/80 text-[10.5px] hover:underline" href="/student/notifications" onClick={() => setNotifOpen(false)}>
                    View all
                  </Link>
                </div>
                <ul className="max-h-72 overflow-y-auto divide-y divide-slate-200">
                  {notifications.slice(0, 5).map((n) => (
                    <li key={n.id} className="px-3 py-2 hover:bg-slate-50">
                      <div className="flex items-start gap-2">
                        <span
                          className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                            n.read ? "bg-slate-300" : "bg-[#1d4ed8]"
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold text-[#1e3a8a]">
                            {n.title}
                          </div>
                          <div className="text-[11.5px] text-slate-600 line-clamp-2">
                            {n.message}
                          </div>
                          <div className="text-[10.5px] text-slate-400 mt-0.5">
                            {n.time}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Profile menu */}
          <div className="relative">
            <button
              onClick={() => {
                setMenuOpen((s) => !s);
                setNotifOpen(false);
              }}
              className="flex items-center gap-1.5 px-2 py-1.5 border border-slate-300 hover:bg-slate-50"
            >
              <div className="w-7 h-7 bg-[#1e3a8a] text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                {student.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="text-left leading-tight hidden md:block">
                <div className="text-[12px] font-semibold text-[#1e3a8a]">
                  {student.fullName}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  {student.studentId}
                </div>
              </div>
              <svg className="w-3.5 h-3.5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1 w-60 bg-white border border-slate-300 shadow-lg z-50 text-[12.5px]">
                <div className="px-3 py-2 border-b border-slate-200 bg-slate-50">
                  <div className="font-semibold text-[#1e3a8a]">{student.fullName}</div>
                  <div className="text-[11px] text-slate-500 font-mono">{student.otr}</div>
                </div>
                <Link
                  href="/student/profile"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 hover:bg-slate-50 border-b border-slate-100"
                >
                  My Profile
                </Link>
                <Link
                  href="/student/applications"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 hover:bg-slate-50 border-b border-slate-100"
                >
                  My Applications
                </Link>
                <Link
                  href="/student/notifications"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 hover:bg-slate-50 border-b border-slate-100"
                >
                  Notifications
                </Link>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full text-left px-3 py-2 text-[#b91c1c] hover:bg-red-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
