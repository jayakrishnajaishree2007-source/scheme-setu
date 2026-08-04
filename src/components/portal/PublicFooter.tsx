"use client";

import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="mt-8 border-t-2 border-[#1e3a8a] bg-white">
      <div className="bg-[#0b1c4d] text-white text-[11px] py-2">
        <div className="max-w-7xl mx-auto px-3 flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 National Scholarship Demo Portal — Academic Prototype</span>
          <span>Last Updated: 04 Aug 2026</span>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-3 py-6 grid grid-cols-2 md:grid-cols-5 gap-4 text-[12px]">
        <div>
          <div className="font-bold text-[#1e3a8a] uppercase text-[11px] tracking-wider mb-2 border-b border-slate-300 pb-1">Quick Links</div>
          <ul className="space-y-1.5 text-slate-700">
            <li key="ql-home"><Link className="nsp-link" href="/">Home</Link></li>
            <li key="ql-about"><Link className="nsp-link" href="/about">About</Link></li>
            <li key="ql-schemes"><Link className="nsp-link" href="/schemes">Schemes</Link></li>
            <li key="ql-login"><Link className="nsp-link" href="/student/login">Student Login</Link></li>
            <li key="ql-track"><Link className="nsp-link" href="/track">Track Application</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-bold text-[#1e3a8a] uppercase text-[11px] tracking-wider mb-2 border-b border-slate-300 pb-1">Student</div>
          <ul className="space-y-1.5 text-slate-700">
            <li key="st-reg"><Link className="nsp-link" href="/student/register">New Registration</Link></li>
            <li key="st-login"><Link className="nsp-link" href="/student/login">Login</Link></li>
            <li key="st-profile"><Link className="nsp-link" href="/student/profile">My Profile</Link></li>
            <li key="st-schemes"><Link className="nsp-link" href="/student/schemes">Scholarship Schemes</Link></li>
            <li key="st-grievance"><Link className="nsp-link" href="/student/grievance">Grievance</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-bold text-[#1e3a8a] uppercase text-[11px] tracking-wider mb-2 border-b border-slate-300 pb-1">Help</div>
          <ul className="space-y-1.5 text-slate-700">
            <li key="h-faq"><Link className="nsp-link" href="/faq">FAQ</Link></li>
            <li key="h-contact"><Link className="nsp-link" href="/contact">Contact Us</Link></li>
            <li key="h-manual"><Link className="nsp-link" href="/about">User Manual &amp; Guidelines (Demo)</Link></li>
            <li key="h-api"><Link className="nsp-link" href="/api-explorer">API Explorer (Demo)</Link></li>
            <li key="h-keys"><Link className="nsp-link" href="/api-keys">API Keys (Demo)</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-bold text-[#1e3a8a] uppercase text-[11px] tracking-wider mb-2 border-b border-slate-300 pb-1">External (Demo)</div>
          <ul className="space-y-1.5 text-slate-700">
            <li key="e-pfms"><a className="nsp-link" href="#pfms" onClick={(e) => e.preventDefault()}>Demo PFMS</a></li>
            <li key="e-aadhaar"><a className="nsp-link" href="#aadhaar" onClick={(e) => e.preventDefault()}>Demo Aadhaar (Mock)</a></li>
            <li key="e-ugc"><a className="nsp-link" href="#ugc" onClick={(e) => e.preventDefault()}>Demo UGC</a></li>
            <li key="e-aicte"><a className="nsp-link" href="#aicte" onClick={(e) => e.preventDefault()}>Demo AICTE</a></li>
          </ul>
        </div>
        <div>
          <div className="font-bold text-[#1e3a8a] uppercase text-[11px] tracking-wider mb-2 border-b border-slate-300 pb-1">Disclaimer</div>
          <p className="text-[11.5px] text-slate-700 leading-relaxed">
            This is an academic demonstration portal. It is <b>not</b> the official National Scholarship Portal of the Government of India. All data shown is fictional.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-200 px-3 py-3 text-center text-[11px] text-slate-500">
        Designed &amp; maintained for academic study only. No real applications are submitted or processed.
      </div>
    </footer>
  );
}
