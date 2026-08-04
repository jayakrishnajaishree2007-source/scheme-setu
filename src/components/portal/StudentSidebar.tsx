"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePortal } from "@/context/PortalContext";
import { useState } from "react";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", href: "/student", icon: "dashboard" },
  { label: "My Profile", href: "/student/profile", icon: "user" },
  { label: "Scholarship Schemes", href: "/student/schemes", icon: "schemes" },
  { label: "Check Eligibility", href: "/student/eligibility", icon: "check" },
  { label: "Apply for Scholarship", href: "/student/apply", icon: "apply" },
  { label: "My Applications", href: "/student/applications", icon: "list" },
  { label: "Renewal Application", href: "/student/renewal", icon: "renew" },
  { label: "Documents", href: "/student/documents", icon: "doc" },
  { label: "Payment Status", href: "/student/payment", icon: "pay" },
  { label: "Grievance", href: "/student/grievance", icon: "grievance" },
  { label: "Notifications", href: "/student/notifications", icon: "bell" },
  { label: "API Keys", href: "/student/api-keys", icon: "key" },
  { label: "Help & FAQ", href: "/student/help", icon: "help" },
];

export function StudentSidebar({ mobile = false, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, notifications, student } = usePortal();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <aside className="nsp-sidebar w-full">
      {mobile && (
        <div className="nsp-sidebar-section flex items-center justify-between">
          <span>Student Menu</span>
          {onClose && (
            <button onClick={onClose} className="text-white text-[18px] leading-none">
              ×
            </button>
          )}
        </div>
      )}
      {/* Profile card */}
      <div className="px-3 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 bg-[#1e3a8a] text-white flex items-center justify-center font-bold rounded-full">
            {student.fullName
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-[12.5px] text-[#1e3a8a] truncate">
              {student.fullName}
            </div>
            <div className="text-[10.5px] text-slate-500 font-mono truncate">
              {student.studentId}
            </div>
            <div className="text-[10.5px] text-[#166534] mt-0.5">
              ● Active Session
            </div>
          </div>
        </div>
        <div className="mt-2.5">
          <div className="flex justify-between text-[10.5px] text-slate-600 mb-0.5">
            <span>Profile Completion</span>
            <span className="font-semibold">{student.profileCompletion}%</span>
          </div>
          <div className="h-1.5 bg-slate-200 rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#16a34a] transition-all"
              style={{ width: `${student.profileCompletion}%` }}
            />
          </div>
        </div>
      </div>
      <div className="nsp-sidebar-section">Main Menu</div>
      <nav>
        {SIDEBAR_ITEMS.map((it) => {
          // Highlight "My Applications" on both the list and the [id] detail page
          const isActive =
            pathname === it.href ||
            (it.href === "/student/applications" &&
              pathname?.startsWith("/student/applications/"));
          const showBadge = it.icon === "bell" && unreadCount > 0;
          return (
            <Link
              key={it.label + it.href}
              href={it.href}
              onClick={() => onClose?.()}
              className={`nsp-sidebar-item ${isActive ? "active" : ""}`}
            >
              <SidebarIcon name={it.icon} />
              <span>{it.label}</span>
              {showBadge && <span className="badge">{unreadCount}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-2 bg-slate-50">
        <button
          onClick={() => {
            if (confirm("Are you sure you want to logout?")) {
              logout();
              router.push("/student/login");
              onClose?.();
            }
          }}
          className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] font-semibold text-[#b91c1c] border border-[#fecaca] bg-white hover:bg-red-50 transition-colors"
          type="button"
        >
          <SidebarIcon name="logout" />
          <span>Logout</span>
        </button>
      </div>
      <div className="px-3 py-2 text-[10.5px] text-slate-500 border-t border-slate-200 bg-slate-50">
        <div>OTR: <span className="font-mono">{student.otr}</span></div>
        <div className="mt-0.5">AY: {student.academicYear}</div>
      </div>
    </aside>
  );
}

function SidebarIcon({ name }: { name: string }) {
  const cls = "w-4 h-4 shrink-0";
  const stroke = "currentColor";
  const sw = 2;
  switch (name) {
    case "dashboard":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <rect x="3" y="3" width="7" height="9" />
          <rect x="14" y="3" width="7" height="5" />
          <rect x="14" y="12" width="7" height="9" />
          <rect x="3" y="16" width="7" height="5" />
        </svg>
      );
    case "user":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "schemes":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      );
    case "check":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "apply":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      );
    case "list":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      );
    case "status":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "renew":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
      );
    case "doc":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case "pay":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <rect x="1" y="4" width="22" height="16" rx="2" />
          <line x1="1" y1="10" x2="23" y2="10" />
        </svg>
      );
    case "grievance":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "bell":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case "help":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "logout":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    case "key":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
        </svg>
      );
    default:
      return null;
  }
}
