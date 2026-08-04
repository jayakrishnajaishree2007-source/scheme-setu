"use client";

import { useState } from "react";
import Link from "next/link";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { DEMO_APPLICATIONS, findScheme } from "@/lib/portal/data";
import { classFromStatus } from "@/lib/utils";

const TIMELINE = [
  { key: "Submitted", label: "Application Submitted" },
  { key: "Institute Verification", label: "Institute Verification" },
  { key: "District Verification", label: "District / Nodal Verification" },
  { key: "Department Verification", label: "Department Verification" },
  { key: "Approved", label: "Scholarship Approved" },
  { key: "Payment Processing", label: "Payment Processing" },
  { key: "Payment Credited", label: "Payment Disbursed" },
];

export default function TrackPage() {
  const [appId, setAppId] = useState("");
  const [dob, setDob] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captcha] = useState(() => "T7K2P");
  const [result, setResult] = useState<null | {
    app: (typeof DEMO_APPLICATIONS)[number];
    schemeName: string;
    remarks: string;
  }>(null);
  const [error, setError] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!appId || !dob) {
      setError("Please enter both Application ID and Date of Birth.");
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captcha) {
      setError("Invalid captcha. Please try again.");
      return;
    }
    const app = DEMO_APPLICATIONS.find(
      (a) => a.id.toLowerCase() === appId.trim().toLowerCase(),
    );
    if (!app) {
      setError(
        "No application found with this ID. Try NSP-DEMO-2026-458921, NSP-DEMO-2025-339201 or NSP-DEMO-2025-100821.",
      );
      return;
    }
    const s = findScheme(app.schemeId);
    setResult({
      app,
      schemeName: s?.name || app.schemeName,
      remarks:
        app.status === "Department Verification"
          ? "Your application is currently with the Department. Expected completion: 10 working days (demo)."
          : app.status === "Payment Credited"
            ? "Scholarship amount has been credited to your bank account (demo)."
            : app.status === "Approved"
              ? "Scholarship has been approved. Payment processing is being initiated (demo)."
              : "Your application is in progress (demo).",
    });
  };

  const currentIndex = result
    ? TIMELINE.findIndex((s) => s.key === result.app.status)
    : -1;

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Track Application" }]} />
      <PageHeader
        title="Track Application Status"
        subtitle="Track your scholarship application using the Application ID and Date of Birth (demo only)."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="lg:col-span-1 nsp-card">
          <div className="nsp-card-header">Application Tracking</div>
          <form onSubmit={handleTrack} className="nsp-card-body space-y-3">
            <div>
              <label className="nsp-label">
                Application ID <span className="req">*</span>
              </label>
              <input
                className="nsp-input"
                placeholder="NSP-DEMO-2026-XXXXXX"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="nsp-label">
                Date of Birth <span className="req">*</span>
              </label>
              <input
                className="nsp-input"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="nsp-label">
                Captcha <span className="req">*</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="border border-slate-300 bg-slate-100 px-3 py-1.5 font-mono tracking-widest text-[16px] text-[#1e3a8a] font-bold select-none">
                  {captcha}
                </div>
                <button
                  type="button"
                  className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]"
                  onClick={() => window.location.reload()}
                >
                  ↻ Refresh
                </button>
              </div>
              <input
                className="nsp-input mt-2"
                placeholder="Enter the captcha above"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                required
              />
            </div>
            {error && (
              <div className="nsp-notice nsp-notice-danger">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <div>{error}</div>
              </div>
            )}
            <button type="submit" className="nsp-btn nsp-btn-primary w-full">
              Track Status
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              Demo IDs to try: <b>NSP-DEMO-2026-458921</b>, <b>NSP-DEMO-2025-339201</b>
            </p>
          </form>
        </section>

        <section className="lg:col-span-2 nsp-card">
          <div className="nsp-card-header">Application Status</div>
          <div className="nsp-card-body">
            {!result ? (
              <EmptyState
                title="No application selected"
                desc="Enter a valid Application ID, DOB, and captcha to view the application status (demo)."
              />
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12.5px]">
                  <Info k="Application ID" v={result.app.id} mono />
                  <Info k="Scheme" v={result.schemeName} />
                  <Info k="Academic Year" v={result.app.academicYear} />
                  <Info k="Application Type" v={result.app.type} />
                  <Info k="Institute" v={result.app.institute || "—"} />
                  <Info k="Submitted On" v={result.app.submittedOn} />
                  <Info
                    k="Current Status"
                    v={
                      <span className={classFromStatus(result.app.status)}>
                        {result.app.status}
                      </span>
                    }
                  />
                  <Info k="Last Updated" v="04 Aug 2026, 09:15 AM" />
                </div>

                <div>
                  <div className="nsp-section-h">Verification Timeline</div>
                  <ol className="nsp-timeline">
                    {TIMELINE.map((stage, i) => {
                      let cls = "pending";
                      if (i < currentIndex) cls = "done";
                      else if (i === currentIndex) cls = "progress";
                      return (
                        <li key={stage.key} className={`nsp-timeline-item ${cls}`}>
                          <div className="font-semibold text-[#1e3a8a]">{stage.label}</div>
                          {i < currentIndex && (
                            <div className="text-[11.5px] text-slate-500">
                              Completed on {result.app.submittedOn}
                            </div>
                          )}
                          {i === currentIndex && (
                            <div className="text-[11.5px] text-[#1d4ed8] font-semibold">
                              In progress — Estimated 7 working days
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="nsp-notice nsp-notice-info">
                  <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <div>
                    <b>Remarks:</b> {result.remarks}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href="/student/login" className="nsp-btn nsp-btn-primary">
                    Login for Full Details
                  </Link>
                  <button
                    onClick={() => window.print()}
                    className="nsp-btn nsp-btn-secondary"
                  >
                    Print Status
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Info({ k, v, mono }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between border border-slate-200 px-2.5 py-1.5 bg-slate-50">
      <span className="text-slate-500">{k}</span>
      <span className={`font-semibold text-slate-800 ${mono ? "font-mono" : ""}`}>{v}</span>
    </div>
  );
}

function EmptyState({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="text-center py-10">
      <div className="w-12 h-12 mx-auto bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
        <svg className="w-6 h-6 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </div>
      <div className="text-[14px] font-semibold text-[#1e3a8a]">{title}</div>
      <p className="text-[12.5px] text-slate-600 mt-1 max-w-md mx-auto">{desc}</p>
    </div>
  );
}
