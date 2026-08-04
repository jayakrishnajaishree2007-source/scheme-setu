"use client";

import { useState } from "react";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { classFromStatus } from "@/lib/utils";

export default function RenewalPage() {
  const { applications, student, addApplication } = usePortal();
  const [selectedApp, setSelectedApp] = useState(applications[1]?.id || applications[0]?.id || "");
  const [form, setForm] = useState({
    currentYear: "Final Year",
    latestMarks: "82.5",
    incomeCert: "TN-INC-2026-99887",
    bonafide: "DPC-2026-1289",
    bankChanged: false,
  });
  const [submitted, setSubmitted] = useState<null | { id: string }>(null);

  const app = applications.find((a) => a.id === selectedApp);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `NSP-DEMO-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    addApplication({
      id,
      schemeId: app?.schemeId || "",
      schemeName: app?.schemeName || "",
      academicYear: "2026-27",
      type: "Renewal",
      submittedOn: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Submitted",
      institute: app?.institute,
      amount: app?.amount,
    });
    setSubmitted({ id });
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Renewal Application" },
        ]}
      />
      <PageHeader
        title="Renewal Application"
        subtitle="Apply for renewal of a previously approved scholarship (demo)."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <section className="nsp-card lg:col-span-1">
          <div className="nsp-card-header">Previous Scholarship</div>
          <div className="nsp-card-body space-y-2.5 text-[12.5px]">
            <div>
              <label className="nsp-label">Select Previous Application</label>
              <select className="nsp-select" value={selectedApp} onChange={(e) => setSelectedApp(e.target.value)}>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.schemeName.slice(0, 30)}...
                  </option>
                ))}
              </select>
            </div>
            {app && (
              <div className="border-t border-slate-200 pt-2 space-y-1.5">
                <Info k="Previous Application ID" v={<span className="font-mono">{app.id}</span>} />
                <Info k="Previous Scheme" v={app.schemeName} />
                <Info k="Previous Academic Year" v={app.academicYear} />
                <Info k="Previous Course Year" v="Second Year" />
                <Info k="Previous Marks" v="76.4%" />
                <Info k="Previous Scholarship" v={`₹${(app.amount || 0).toLocaleString("en-IN")}`} />
                <Info k="Renewal Status" v={<span className="nsp-status nsp-status-success">Eligible</span>} />
              </div>
            )}
            <button onClick={() => alert("Demo: A renewal application would now be created.")} className="nsp-btn nsp-btn-success w-full mt-2">
              Apply for Renewal
            </button>
          </div>
        </section>

        <section className="nsp-card lg:col-span-2">
          <div className="nsp-card-header">Renewal Form</div>
          {submitted ? (
            <div className="nsp-card-body">
              <div className="nsp-notice nsp-notice-success">
                <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <div>
                  Renewal application submitted (demo). New Application ID: <b className="font-mono">{submitted.id}</b>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="nsp-card-body space-y-3">
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Current Academic Year</label>
                  <input className="nsp-input" value="2026-27" readOnly />
                </div>
                <div>
                  <label className="nsp-label">Current Year / Semester</label>
                  <select className="nsp-select" value={form.currentYear} onChange={(e) => setForm({ ...form, currentYear: e.target.value })}>
                    <option>First Year</option>
                    <option>Second Year</option>
                    <option>Third Year</option>
                    <option>Final Year</option>
                  </select>
                </div>
              </div>
              <div className="nsp-form-row cols-2">
                <div>
                  <label className="nsp-label">Latest Marks / CGPA</label>
                  <input className="nsp-input" value={form.latestMarks} onChange={(e) => setForm({ ...form, latestMarks: e.target.value })} />
                </div>
                <div>
                  <label className="nsp-label">Income Certificate Number</label>
                  <input className="nsp-input" value={form.incomeCert} onChange={(e) => setForm({ ...form, incomeCert: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="nsp-label">Bonafide Certificate Number</label>
                <input className="nsp-input" value={form.bonafide} onChange={(e) => setForm({ ...form, bonafide: e.target.value })} />
              </div>
              <div>
                <label className="flex items-start gap-2 text-[12.5px] font-semibold">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={form.bankChanged}
                    onChange={(e) => setForm({ ...form, bankChanged: e.target.checked })}
                  />
                  <span>My bank account information has changed since the last application.</span>
                </label>
              </div>
              {form.bankChanged && (
                <div className="border border-slate-200 bg-slate-50 p-3 text-[12.5px] text-slate-700">
                  <b>Note:</b> Please update the bank details in your <a className="nsp-link" href="/student/profile">Profile</a> before submitting this renewal.
                </div>
              )}
              <div className="flex gap-2">
                <button type="submit" className="nsp-btn nsp-btn-primary">Submit Renewal</button>
                <button type="button" className="nsp-btn nsp-btn-secondary" onClick={() => alert("Draft saved (demo).")}>
                  Save Draft
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

function Info({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-1.5 last:border-0">
      <span className="text-slate-500">{k}</span>
      <span className="font-semibold text-slate-800 text-right">{v}</span>
    </div>
  );
}
