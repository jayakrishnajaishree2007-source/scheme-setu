"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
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

export default function ApplicationTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { applications, payments } = usePortal();
  const app = applications.find((a) => a.id === id);
  if (!app) return notFound();
  const idx = TIMELINE.findIndex((s) => s.key === app.status);
  const payment = payments.find((p) => p.applicationId === app.id);

  // Mock timestamps
  const submittedDate = app.submittedOn;
  const instituteDate = (() => {
    const d = new Date(submittedDate);
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  })();
  const districtDate = (() => {
    const d = new Date(submittedDate);
    d.setDate(d.getDate() + 10);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  })();

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "My Applications", href: "/student/applications" },
          { label: app.id },
        ]}
      />
      <PageHeader
        title="Application Tracking"
        subtitle={`Real-time status of ${app.id} (demo).`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <section className="nsp-card lg:col-span-2">
          <div className="nsp-card-header">Verification Timeline</div>
          <div className="nsp-card-body">
            <ol className="nsp-timeline">
              {TIMELINE.map((stage, i) => {
                let cls = "pending";
                let date = null;
                if (i < idx) {
                  cls = "done";
                  if (i === 0) date = submittedDate;
                  else if (i === 1) date = instituteDate;
                  else if (i === 2) date = districtDate;
                  else date = "04 Aug 2026";
                } else if (i === idx) {
                  cls = "progress";
                  date = "04 Aug 2026";
                }
                return (
                  <li key={stage.key} className={`nsp-timeline-item ${cls}`}>
                    <div className="font-semibold text-[#1e3a8a]">{stage.label}</div>
                    {date && (
                      <div className="text-[11.5px] text-slate-500">
                        {i === idx ? "In progress — " : "Completed on "}
                        {date}
                      </div>
                    )}
                    {i === idx && (
                      <div className="text-[11.5px] text-[#1d4ed8] font-semibold">
                        Estimated 7 working days remaining
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <aside className="space-y-3">
          <section className="nsp-card">
            <div className="nsp-card-header">Application Details</div>
            <div className="nsp-card-body text-[12.5px] space-y-1.5">
              <Info k="Application ID" v={<span className="font-mono">{app.id}</span>} />
              <Info k="Scheme" v={app.schemeName} />
              <Info k="Academic Year" v={app.academicYear} />
              <Info k="Type" v={app.type} />
              <Info k="Institute" v={app.institute || "—"} />
              <Info k="Submitted On" v={app.submittedOn} />
              <Info k="Current Status" v={<span className={classFromStatus(app.status)}>{app.status}</span>} />
              <Info k="Last Updated" v="04 Aug 2026, 09:15 AM" />
            </div>
          </section>

          <section className="nsp-card">
            <div className="nsp-card-header">Remarks</div>
            <div className="nsp-card-body text-[12.5px] text-slate-700">
              {app.status === "Department Verification" && (
                <p>Your application is currently with the Department. Expected completion: 10 working days (demo).</p>
              )}
              {app.status === "Payment Credited" && payment && (
                <p>Scholarship amount of <b>₹{payment.approvedAmount.toLocaleString("en-IN")}</b> has been credited to your bank account on {payment.paymentDate} (demo).</p>
              )}
              {app.status === "Approved" && (
                <p>Scholarship has been approved. Payment processing is being initiated (demo).</p>
              )}
              {app.status === "Submitted" && (
                <p>Your application has been submitted. It will be forwarded to the institute for verification (demo).</p>
              )}
            </div>
          </section>

          <div className="flex flex-col gap-2">
            <button onClick={() => window.print()} className="nsp-btn nsp-btn-secondary">Print Status</button>
            <Link href="/student/grievance" className="nsp-btn nsp-btn-danger">Raise Grievance</Link>
            <Link href="/student" className="nsp-btn nsp-btn-ghost">← Back to Dashboard</Link>
          </div>
        </aside>
      </div>

      {payment && (
        <section className="nsp-card mt-3">
          <div className="nsp-card-header">Payment Details</div>
          <div className="nsp-card-body grid grid-cols-1 md:grid-cols-2 gap-3 text-[12.5px]">
            <Info k="Sanction Number" v={<span className="font-mono">{payment.sanctionNumber}</span>} />
            <Info k="Sanction Date" v={payment.sanctionDate} />
            <Info k="Approved Amount" v={`₹${payment.approvedAmount.toLocaleString("en-IN")}`} />
            <Info k="Payment Status" v={<span className="nsp-status nsp-status-success">{payment.paymentStatus}</span>} />
            <Info k="Bank Status" v={payment.bankStatus} />
            <Info k="Transaction Ref" v={<span className="font-mono">{payment.txnReference}</span>} />
            <Info k="Payment Date" v={payment.paymentDate} />
          </div>
        </section>
      )}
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
