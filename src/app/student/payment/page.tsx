"use client";

import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { classFromStatus } from "@/lib/utils";

const PAYMENT_TIMELINE = [
  "Scholarship Approved",
  "Sanction Generated",
  "Payment Initiated",
  "Bank Processing",
  "Payment Credited",
];

export default function PaymentPage() {
  const { payments } = usePortal();

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Payment Status" },
        ]}
      />
      <PageHeader
        title="Payment Status"
        subtitle="Demo PFMS-style payment tracking. No real payment has been processed."
      />

      <div className="nsp-notice nsp-notice-warn mb-3">
        <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <div>
          <b>Simulation only —</b> All transaction IDs, sanction numbers and amounts are fictional. No real payment is processed in this academic demo.
        </div>
      </div>

      <div className="space-y-3">
        {payments.map((p) => {
          const idx = PAYMENT_TIMELINE.findIndex((t) => t === p.paymentStatus);
          return (
            <section key={p.applicationId} className="nsp-card">
              <div className="nsp-card-header flex-col items-start sm:flex-row sm:items-center">
                <div>
                  <div className="text-[10.5px] font-mono opacity-80">{p.applicationId}</div>
                  <div className="text-[13.5px]">{p.scheme}</div>
                </div>
                <span className="mt-1 sm:mt-0 nsp-status nsp-status-success">{p.paymentStatus}</span>
              </div>
              <div className="nsp-card-body">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 mb-3 text-[12.5px]">
                  <Info k="Application ID" v={<span className="font-mono">{p.applicationId}</span>} />
                  <Info k="Scheme" v={p.scheme} />
                  <Info k="Sanction Number" v={<span className="font-mono">{p.sanctionNumber}</span>} />
                  <Info k="Sanction Date" v={p.sanctionDate} />
                  <Info k="Approved Amount" v={<span className="font-bold text-[#16a34a]">₹{p.approvedAmount.toLocaleString("en-IN")}</span>} />
                  <Info k="Payment Status" v={<span className="nsp-status nsp-status-success">{p.paymentStatus}</span>} />
                  <Info k="Bank Status" v={p.bankStatus} />
                  <Info k="Transaction Ref" v={<span className="font-mono">{p.txnReference}</span>} />
                  <Info k="Payment Date" v={p.paymentDate} />
                </div>

                <div className="nsp-section-h">Payment Timeline</div>
                <ol className="nsp-timeline">
                  {PAYMENT_TIMELINE.map((t, i) => {
                    const cls = i < idx ? "done" : i === idx ? "progress" : "pending";
                    return (
                      <li key={t} className={`nsp-timeline-item ${cls}`}>
                        <div className="font-semibold text-[#1e3a8a]">{t}</div>
                        {i <= idx && (
                          <div className="text-[11.5px] text-slate-500">
                            {i === idx ? "In progress" : p.paymentDate}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          );
        })}

        {payments.length === 0 && (
          <section className="nsp-card">
            <div className="nsp-card-body text-center py-8 text-[12.5px] text-slate-500">
              No payment records found. Submit an application to generate demo payment data.
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Info({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-1.5">
      <span className="text-slate-500">{k}</span>
      <span className="font-semibold text-slate-800 text-right">{v}</span>
    </div>
  );
}
