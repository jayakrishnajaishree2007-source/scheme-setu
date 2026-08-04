"use client";

import { useState } from "react";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { classFromStatus } from "@/lib/utils";

const GRIEVANCE_CATEGORIES = [
  "Document Verification",
  "Application Status",
  "Payment / Disbursement",
  "Eligibility Issue",
  "Technical / Portal Issue",
  "Other",
];

export default function GrievancePage() {
  const { applications, grievances, addGrievance } = usePortal();
  const [view, setView] = useState<"raise" | "track">("raise");
  const [appId, setAppId] = useState(applications[0]?.id || "");
  const [category, setCategory] = useState(GRIEVANCE_CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [submitted, setSubmitted] = useState<null | { id: string; date: string }>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !description) {
      alert("Please fill subject and description."); return;
    }
    const id = `GRV-DEMO-2026-${1000 + grievances.length + 28}`;
    const date = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    addGrievance({
      id,
      category,
      subject,
      description,
      applicationId: appId,
      submittedOn: date,
      status: "Submitted",
    });
    setSubmitted({ id, date });
    setSubject("");
    setDescription("");
    setAttachmentName("");
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Grievance" },
        ]}
      />
      <PageHeader
        title="Grievance"
        subtitle="Raise and track your grievances related to scholarship application (demo)."
      />

      <div className="flex gap-1 mb-3">
        <button
          onClick={() => setView("raise")}
          className={`nsp-tab ${view === "raise" ? "active" : ""}`}
        >
          Raise Grievance
        </button>
        <button
          onClick={() => setView("track")}
          className={`nsp-tab ${view === "track" ? "active" : ""}`}
        >
          Track Grievance ({grievances.length})
        </button>
      </div>

      {view === "raise" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <section className="nsp-card lg:col-span-2">
            <div className="nsp-card-header">Submit a Grievance</div>
            {submitted ? (
              <div className="nsp-card-body">
                <div className="nsp-notice nsp-notice-success">
                  <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <div>
                    Your grievance has been recorded. Grievance ID: <b className="font-mono">{submitted.id}</b>. Use the <b>Track Grievance</b> tab to view status.
                  </div>
                </div>
                <button
                  onClick={() => setSubmitted(null)}
                  className="nsp-btn nsp-btn-primary mt-3"
                >
                  Submit another grievance
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="nsp-card-body space-y-3">
                <div className="nsp-form-row cols-2">
                  <div>
                    <label className="nsp-label">Application ID</label>
                    <select className="nsp-select" value={appId} onChange={(e) => setAppId(e.target.value)}>
                      {applications.map((a) => (
                        <option key={a.id} value={a.id}>{a.id} — {a.schemeName.slice(0, 35)}...</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="nsp-label">Grievance Category</label>
                    <select className="nsp-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                      {GRIEVANCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="nsp-label">Subject <span className="req">*</span></label>
                  <input className="nsp-input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief subject" required />
                </div>
                <div>
                  <label className="nsp-label">Description <span className="req">*</span></label>
                  <textarea className="nsp-textarea" rows={6} value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Describe the issue in detail" />
                </div>
                <div>
                  <label className="nsp-label">Attachment (optional)</label>
                  <label className="nsp-btn nsp-btn-secondary cursor-pointer">
                    Choose File
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setAttachmentName(f.name);
                      }}
                    />
                  </label>
                  {attachmentName && (
                    <span className="ml-2 font-mono text-[11.5px] text-slate-700">{attachmentName}</span>
                  )}
                </div>
                <button type="submit" className="nsp-btn nsp-btn-primary">Submit Grievance</button>
              </form>
            )}
          </section>

          <aside className="nsp-card">
            <div className="nsp-card-header">Help</div>
            <div className="nsp-card-body text-[12.5px] text-slate-700 space-y-2">
              <p>You can use the grievance system to raise issues related to:</p>
              <ul className="list-disc pl-5 space-y-0.5">
                <li>Document verification</li>
                <li>Application status</li>
                <li>Payment / disbursement</li>
                <li>Eligibility</li>
                <li>Technical / portal issues</li>
              </ul>
              <p className="mt-2 text-slate-600">Expected response time: 7-10 working days (demo).</p>
            </div>
          </aside>
        </div>
      )}

      {view === "track" && (
        <section className="nsp-card">
          <div className="nsp-card-header">All Grievances</div>
          <div className="nsp-card-body p-0 nsp-table-responsive">
            <table className="nsp-table">
              <thead>
                <tr>
                  <th>Grievance ID</th>
                  <th>Application ID</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Submitted On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {grievances.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-slate-500 py-6">No grievances found.</td>
                  </tr>
                ) : (
                  grievances.map((g) => (
                    <tr key={g.id}>
                      <td className="font-mono text-[11.5px]">{g.id}</td>
                      <td className="font-mono text-[11.5px]">{g.applicationId}</td>
                      <td>{g.category}</td>
                      <td>{g.subject}</td>
                      <td>{g.submittedOn}</td>
                      <td><span className={classFromStatus(g.status)}>{g.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
