"use client";

import Link from "next/link";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { SCHEMES, findScheme } from "@/lib/portal/data";
import { classFromStatus } from "@/lib/utils";

export default function StudentDashboard() {
  const { student, applications, notifications } = usePortal();
  const unread = notifications.filter((n) => !n.read);
  const eligibleCount = SCHEMES.filter((s) =>
    s.category.includes(student.category) && s.status !== "Closed",
  ).length;

  const summaryCards = [
    { label: "Available Schemes", val: SCHEMES.length, color: "text-[#1d4ed8]", bg: "bg-[#eff6ff]", border: "border-[#bfdbfe]" },
    { label: "Eligible Schemes", val: eligibleCount, color: "text-[#16a34a]", bg: "bg-[#f0fdf4]", border: "border-[#bbf7d0]" },
    { label: "My Applications", val: applications.length, color: "text-[#d97706]", bg: "bg-[#fffbeb]", border: "border-[#fde68a]" },
    { label: "Approved", val: applications.filter((a) => a.status === "Approved" || a.status === "Payment Credited").length, color: "text-[#16a34a]", bg: "bg-[#f0fdf4]", border: "border-[#bbf7d0]" },
    { label: "Pending Verification", val: applications.filter((a) => a.status.toLowerCase().includes("verification") || a.status === "Submitted").length, color: "text-[#d97706]", bg: "bg-[#fffbeb]", border: "border-[#fde68a]" },
    { label: "Payment Received", val: "₹25,000", color: "text-[#7c3aed]", bg: "bg-[#faf5ff]", border: "border-[#e9d5ff]" },
  ];

  const quickActions = [
    { label: "Apply for Scholarship", href: "/student/schemes", icon: "apply", color: "bg-[#1d4ed8]" },
    { label: "Check Eligibility", href: "/student/eligibility", icon: "check", color: "bg-[#16a34a]" },
    { label: "View Schemes", href: "/student/schemes", icon: "schemes", color: "bg-[#7c3aed]" },
    { label: "My Applications", href: "/student/applications", icon: "list", color: "bg-[#d97706]" },
    { label: "Track Application", href: "/student/applications", icon: "track", color: "bg-[#0891b2]" },
    { label: "Upload Documents", href: "/student/documents", icon: "upload", color: "bg-[#be185d]" },
    { label: "Payment Status", href: "/student/payment", icon: "pay", color: "bg-[#0d9488]" },
    { label: "Update Profile", href: "/student/profile", icon: "user", color: "bg-[#475569]" },
  ];

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student Dashboard" }]} />

      {/* Welcome bar */}
      <div className="bg-[#1e3a8a] text-white px-4 py-3 mb-3 flex flex-wrap items-center gap-3">
        <div>
          <div className="text-[10.5px] uppercase tracking-wider opacity-80">Welcome back</div>
          <div className="text-[18px] font-bold">{student.fullName}</div>
        </div>
        <div className="hidden md:flex items-center gap-3 ml-4 text-[12px]">
          <Badge k="Academic Year" v={student.academicYear} />
          <Badge k="OTR" v={student.otr} mono />
          <Badge k="Application ID" v={student.applicationId} mono />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="text-right hidden sm:block">
            <div className="text-[10.5px] opacity-80">Profile Completion</div>
            <div className="text-[16px] font-bold">{student.profileCompletion}%</div>
          </div>
          <div className="w-24 h-2 bg-white/20 rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#facc15]"
              style={{ width: `${student.profileCompletion}%` }}
            />
          </div>
        </div>
      </div>

      {/* Mobile info row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3 md:hidden">
        <InfoTile k="Academic Year" v={student.academicYear} />
        <InfoTile k="OTR" v={student.otr} mono />
        <InfoTile k="Application ID" v={student.applicationId} mono />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-4">
        {summaryCards.map((c) => (
          <div key={c.label} className={`border ${c.border} ${c.bg} p-3`}>
            <div className={`text-[20px] font-extrabold ${c.color}`}>{c.val}</div>
            <div className="text-[10.5px] uppercase tracking-wider text-slate-700 font-semibold mt-0.5">
              {c.label}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <section className="nsp-card mb-3">
        <div className="nsp-card-header">Quick Actions</div>
        <div className="nsp-card-body">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {quickActions.map((a) => (
              <Link
                key={a.label}
                href={a.href}
                className="group flex flex-col items-center text-center p-2.5 border border-slate-200 hover:border-[#1d4ed8] hover:shadow-sm transition-all"
              >
                <div className={`w-10 h-10 ${a.color} text-white flex items-center justify-center mb-1.5`}>
                  <ActionIcon name={a.icon} />
                </div>
                <div className="text-[11.5px] font-bold text-[#1e3a8a] leading-snug group-hover:underline">
                  {a.label}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Notifications */}
        <section className="nsp-card">
          <div className="nsp-card-header">
            <span>Recent Notifications</span>
            <Link href="/student/notifications" className="text-white/80 text-[10.5px] font-normal normal-case hover:underline">
              View All ({unread.length})
            </Link>
          </div>
          <ul className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
            {notifications.slice(0, 5).map((n) => (
              <li key={n.id} className="px-3 py-2 flex items-start gap-2 hover:bg-slate-50">
                <span
                  className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                    n.read ? "bg-slate-300" : "bg-[#1d4ed8]"
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[#1e3a8a] truncate">
                    {n.title}
                  </div>
                  <div className="text-[11px] text-slate-600 line-clamp-2">{n.message}</div>
                  <div className="text-[10.5px] text-slate-400 mt-0.5">{n.time}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Application Status Overview */}
        <section className="nsp-card lg:col-span-2">
          <div className="nsp-card-header">
            <span>Application Status Overview</span>
            <Link href="/student/applications" className="text-white/80 text-[10.5px] font-normal normal-case hover:underline">
              View All →
            </Link>
          </div>
          <div className="nsp-card-body p-0">
            <table className="nsp-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Scheme</th>
                  <th>Type</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((a) => {
                  const s = findScheme(a.schemeId);
                  return (
                    <tr key={a.id}>
                      <td className="font-mono text-[11.5px]">{a.id}</td>
                      <td>{a.schemeName}</td>
                      <td>{a.type}</td>
                      <td>{a.submittedOn}</td>
                      <td>
                        <span className={classFromStatus(a.status)}>{a.status}</span>
                      </td>
                      <td>
                        <Link
                          href={`/student/applications/${a.id}`}
                          className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]"
                        >
                          View / Track
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Recommended schemes */}
      <section className="nsp-card mt-3">
        <div className="nsp-card-header">
          <span>Recommended Schemes for You</span>
          <Link href="/student/schemes" className="text-white/80 text-[10.5px] font-normal normal-case hover:underline">
            View All Schemes →
          </Link>
        </div>
        <div className="nsp-card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {SCHEMES.filter(
              (s) => s.category.includes(student.category) && s.status !== "Closed",
            )
              .slice(0, 6)
              .map((s) => (
                <div
                  key={s.id}
                  className="border border-slate-200 p-3 hover:border-[#1d4ed8] hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#1e3a8a]">
                      {s.type}
                    </span>
                    <span className={classFromStatus(s.status)}>{s.status}</span>
                  </div>
                  <div className="font-semibold text-[13px] text-[#1e3a8a] leading-snug">
                    {s.name}
                  </div>
                  <div className="text-[11.5px] text-slate-600 mt-1">
                    {s.benefit} · Closes {s.closingDate}
                  </div>
                  <div className="flex gap-2 mt-2.5">
                    <Link
                      href={`/schemes/${s.id}`}
                      className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/student/apply?scheme=${s.id}`}
                      className="nsp-btn nsp-btn-primary !py-1 !px-2 !text-[11px]"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Badge({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="border border-white/20 px-2 py-1 bg-white/10">
      <div className="text-[10px] opacity-80 uppercase tracking-wider">{k}</div>
      <div className={`font-semibold ${mono ? "font-mono" : ""}`}>{v}</div>
    </div>
  );
}

function InfoTile({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="border border-slate-200 bg-white p-2">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
      <div className={`font-semibold text-[#1e3a8a] ${mono ? "font-mono" : ""} text-[12.5px]`}>{v}</div>
    </div>
  );
}

function ActionIcon({ name }: { name: string }) {
  const cls = "w-5 h-5";
  const stroke = "currentColor";
  const sw = 2;
  switch (name) {
    case "apply":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      );
    case "check":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "schemes":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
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
    case "track":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "upload":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      );
    case "pay":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <rect x="1" y="4" width="22" height="16" rx="2" />
          <line x1="1" y1="10" x2="23" y2="10" />
        </svg>
      );
    case "user":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    default:
      return null;
  }
}
