"use client";

import Link from "next/link";
import { ANNOUNCEMENTS } from "@/lib/portal/data";

export default function HomePage() {
  const services = [
    {
      title: "Student Login",
      desc: "Login to your existing account to access dashboard, applications and documents.",
      href: "/student/login",
      icon: "user",
      color: "bg-[#1d4ed8]",
    },
    {
      title: "New Student Registration",
      desc: "Register as a new student and generate your One Time Registration (OTR) ID.",
      href: "/student/register",
      icon: "register",
      color: "bg-[#16a34a]",
    },
    {
      title: "OTR Registration",
      desc: "First time on the portal? Create your OTR to apply for any scheme.",
      href: "/student/register",
      icon: "id",
      color: "bg-[#7c3aed]",
    },
    {
      title: "Apply for Scholarship",
      desc: "Browse eligible schemes and apply for academic year 2026-27.",
      href: "/student/schemes",
      icon: "apply",
      color: "bg-[#d97706]",
    },
    {
      title: "Track Application Status",
      desc: "Track your submitted application with application ID and DOB.",
      href: "/track",
      icon: "track",
      color: "bg-[#0891b2]",
    },
    {
      title: "View Scholarship Schemes",
      desc: "Browse all central, state and UGC/AICTE-style demo schemes.",
      href: "/schemes",
      icon: "schemes",
      color: "bg-[#be185d]",
    },
  ];

  const importantLinks = [
    { label: "Ministry of Education (Demo)", href: "/about" },
    { label: "UGC — University Grants Commission (Demo)", href: "/about" },
    { label: "AICTE — Technical Education (Demo)", href: "/about" },
    { label: "State Scholarship Portals (Demo)", href: "/schemes" },
    { label: "Demo PFMS — Public Financial Management System", href: "/student/payment" },
    { label: "Institute Verification Manual (Demo PDF)", href: "/about" },
  ];

  const helpLinks = [
    { label: "User Manual (Demo PDF)", href: "/about" },
    { label: "How to Register", href: "/faq" },
    { label: "How to Apply for Scholarship", href: "/faq" },
    { label: "Document Specifications", href: "/faq" },
    { label: "Frequently Asked Questions", href: "/faq" },
    { label: "Contact Helpdesk", href: "/contact" },
  ];

  return (
    <div className="space-y-4">
      {/* Important service tiles */}
      <section className="nsp-card">
        <div className="nsp-card-header">Important Services</div>
        <div className="nsp-card-body">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {services.map((s) => (
              <Link
                key={s.title}
                href={s.href}
                className="group flex flex-col items-center text-center p-3 border border-slate-200 hover:border-[#1d4ed8] hover:shadow-sm transition-all"
              >
                <div className={`w-12 h-12 ${s.color} text-white flex items-center justify-center mb-2`}>
                  {s.icon === "user" && (
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                    </svg>
                  )}
                  {s.icon === "register" && (
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6" />
                    </svg>
                  )}
                  {s.icon === "id" && (
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="16" rx="1" />
                      <circle cx="9" cy="10" r="2" />
                      <line x1="15" y1="8" x2="17" y2="8" />
                      <line x1="15" y1="12" x2="17" y2="12" />
                      <line x1="7" y1="15" x2="17" y2="15" />
                    </svg>
                  )}
                  {s.icon === "apply" && (
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="9" y1="13" x2="15" y2="13" />
                      <line x1="9" y1="17" x2="13" y2="17" />
                    </svg>
                  )}
                  {s.icon === "track" && (
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  )}
                  {s.icon === "schemes" && (
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                  )}
                </div>
                <div className="text-[12px] font-bold text-[#1e3a8a] leading-snug group-hover:underline">
                  {s.title}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* About + Welcome */}
        <section className="lg:col-span-2 nsp-card">
          <div className="nsp-card-header">About the Demo Portal</div>
          <div className="nsp-card-body space-y-3 text-[13px] leading-relaxed text-slate-700">
            <p>
              The <b>National Scholarship Demo Portal (Academic Prototype)</b> showcases the workflow
              and information architecture used by an NSP-style service. It is intended for academic
              study, demonstrations, and student onboarding exercises.
            </p>
            <p>
              The portal provides a single-window for several pre-matric and post-matric scholarships
              offered by <i>demo</i> Central Ministries, State Departments, and the <i>demo</i> UGC / AICTE
              bodies. Students can register once (OTR), discover eligible schemes, apply, upload
              documents, and track applications through the verification chain.
            </p>
            <div className="nsp-notice nsp-notice-warn">
              <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <div>
                <b>Important Notice —</b> This portal does <b>not</b> accept real Aadhaar, real bank
                credentials or any real government identifiers. All data displayed is fictional and is
                used for academic demonstration only.
              </div>
            </div>
            <p>
              Eligible candidates can apply for the academic year <b>2026-27</b>. The demo window for fresh
              applications closes on <b>31 October 2026</b>.
            </p>
          </div>
        </section>

        {/* Announcements marquee */}
        <section className="nsp-card">
          <div className="nsp-card-header">
            <span>Announcements</span>
            <Link href="/about" className="text-white/80 text-[10.5px] font-normal normal-case hover:underline">View All</Link>
          </div>
          <div className="nsp-card-body p-0">
            <div className="nsp-marquee-pause bg-[#fff7ed] border-b border-[#fdba74]">
              <div className="nsp-marquee py-2 text-[12.5px] font-semibold text-[#9a3412]">
                {ANNOUNCEMENTS.map((a, i) => (
                  <span key={i} className="mx-8 inline-block">
                    ★ {a}
                  </span>
                ))}
              </div>
            </div>
            <ul className="divide-y divide-slate-200 text-[12.5px]">
              {ANNOUNCEMENTS.map((a, i) => (
                <li key={i} className="px-3 py-2 flex items-start gap-2">
                  <span className="text-[#1d4ed8] font-bold">›</span>
                  <span className="text-slate-700">{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Important Links + Help */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="nsp-card">
          <div className="nsp-card-header">Important Links</div>
          <div className="nsp-card-body nsp-link-list">
            {importantLinks.map((l) => (
              <Link key={l.label} href={l.href}>{l.label}</Link>
            ))}
          </div>
        </section>
        <section className="nsp-card">
          <div className="nsp-card-header">Help &amp; Support</div>
          <div className="nsp-card-body nsp-link-list">
            {helpLinks.map((l) => (
              <Link key={l.label} href={l.href}>{l.label}</Link>
            ))}
          </div>
        </section>
      </div>

      {/* Statistics row */}
      <section className="nsp-card">
        <div className="nsp-card-header">Demo Statistics (Academic Showcase)</div>
        <div className="nsp-card-body grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Scholarship Schemes", val: "12", color: "text-[#1d4ed8]" },
            { label: "Demo Institutions", val: "8,420", color: "text-[#16a34a]" },
            { label: "Demo Applications", val: "5.2 Cr", color: "text-[#d97706]" },
            { label: "Demo Disbursed", val: "₹ 4,820 Cr", color: "text-[#7c3aed]" },
          ].map((s) => (
            <div key={s.label} className="border border-slate-200 p-3 text-center">
              <div className={`text-[22px] font-extrabold ${s.color}`}>{s.val}</div>
              <div className="text-[11px] text-slate-600 uppercase tracking-wider mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
