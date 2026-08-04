"use client";

import { useState, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { findScheme, SCHEMES } from "@/lib/portal/data";
import { classFromStatus } from "@/lib/utils";

export default function SchemeDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const scheme = findScheme(id);
  if (!scheme) return notFound();

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Schemes", href: "/schemes" },
          { label: scheme.name },
        ]}
      />

      {/* Header */}
      <section className="nsp-card mb-3">
        <div className="nsp-card-header flex-col items-start sm:flex-row sm:items-center">
          <div>
            <div className="text-[10.5px] font-mono mb-1 opacity-80">{scheme.schemeCode}</div>
            <div className="text-[15px]">{scheme.name}</div>
            <div className="text-[11px] font-normal normal-case opacity-80 mt-0.5">
              {scheme.ministry}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
            <span className={`${classFromStatus(scheme.status)} !bg-white/15 !text-white !border-white/30`}>
              {scheme.status}
            </span>
            <span className="nsp-status nsp-status-info">{scheme.type}</span>
          </div>
        </div>
        <div className="nsp-card-body grid grid-cols-2 md:grid-cols-4 gap-3 text-[12.5px]">
          <Detail label="Academic Year" value="2026-27" />
          <Detail label="Application Type" value="Fresh / Renewal" />
          <Detail label="Opening Date" value={scheme.openingDate} />
          <Detail label="Closing Date" value={scheme.closingDate} />
          <Detail label="Defective Verification Deadline" value={scheme.defectiveVerificationDeadline} />
          <Detail label="Institute Verification Deadline" value={scheme.instituteVerificationDeadline} />
          <Detail label="Scholarship Amount" value={scheme.benefit} />
          <Detail label="Education Level" value={scheme.level} />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Panel title="Scheme Objective">
            <p className="text-[13px] text-slate-700 leading-relaxed">{scheme.objective}</p>
          </Panel>

          <Panel title="Eligibility Criteria">
            <ul className="list-disc pl-5 text-[13px] text-slate-700 space-y-1.5">
              {scheme.eligibility.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </Panel>

          <Panel title="Eligible Courses">
            <ul className="list-disc pl-5 text-[13px] text-slate-700 space-y-1">
              {scheme.eligibleCourses.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </Panel>

          <Panel title="Required Documents">
            <ul className="list-disc pl-5 text-[13px] text-slate-700 space-y-1">
              {scheme.requiredDocuments.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </Panel>

          <Panel title="Selection Process">
            <p className="text-[13px] text-slate-700">{scheme.selectionProcess}</p>
          </Panel>

          <Panel title="Renewal Criteria">
            <ul className="list-disc pl-5 text-[13px] text-slate-700 space-y-1">
              {scheme.renewalCriteria.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </Panel>

          <Panel title="Terms &amp; Conditions">
            <ol className="list-decimal pl-5 text-[13px] text-slate-700 space-y-1.5">
              {scheme.terms.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ol>
          </Panel>

          <Panel title="Frequently Asked Questions">
            <div className="divide-y divide-slate-200">
              {scheme.faq.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={i}>
                    <button
                      className="w-full text-left flex items-start justify-between gap-2 py-2 text-[13px] font-semibold text-[#1e3a8a]"
                      onClick={() => setOpenFaq(open ? null : i)}
                    >
                      <span>
                        <span className="text-[#1d4ed8] mr-1.5">Q{i + 1}.</span>
                        {f.q}
                      </span>
                      <span className="text-[#1d4ed8]">{open ? "−" : "+"}</span>
                    </button>
                    {open && (
                      <p className="text-[12.5px] text-slate-700 pb-2.5 pl-5">{f.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="Guidelines">
            <p className="text-[13px] text-slate-700">{scheme.guidelines}</p>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="nsp-btn nsp-btn-secondary mt-2"
            >
              Download Demo Guidelines (PDF)
            </a>
          </Panel>
        </div>

        <aside className="space-y-3">
          <section className="nsp-card">
            <div className="nsp-card-header">Quick Apply</div>
            <div className="nsp-card-body space-y-2">
              <p className="text-[12px] text-slate-600">
                Use the eligibility checker first to confirm you qualify (demo).
              </p>
              <Link
                href={`/student/eligibility?scheme=${scheme.id}`}
                className="nsp-btn nsp-btn-secondary w-full"
              >
                Check Eligibility
              </Link>
              <Link
                href={`/student/apply?scheme=${scheme.id}`}
                className="nsp-btn nsp-btn-primary w-full"
              >
                Apply Now
              </Link>
              <Link href="/schemes" className="nsp-btn nsp-btn-ghost w-full">
                ← Back to Schemes
              </Link>
            </div>
          </section>

          <section className="nsp-card">
            <div className="nsp-card-header">Key Conditions</div>
            <div className="nsp-card-body text-[12.5px] text-slate-700 space-y-2">
              <KeyVal k="Income Limit" v={`≤ ₹${scheme.incomeLimit.toLocaleString("en-IN")}`} />
              <KeyVal k="Min Marks" v={`${scheme.minPercentage}%`} />
              <KeyVal k="Eligible Category" v={scheme.category.join(", ")} />
              <KeyVal k="Gender" v={scheme.gender} />
              {scheme.ageLimit && <KeyVal k="Age Limit" v={scheme.ageLimit} />}
              <KeyVal k="Domicile" v={scheme.domicile.join(", ")} />
            </div>
          </section>

          <section className="nsp-card">
            <div className="nsp-card-header">Contact (Demo)</div>
            <div className="nsp-card-body text-[12.5px] text-slate-700 space-y-1">
              <p><b>Demo Helpdesk:</b> 1800-000-0000</p>
              <p><b>Email:</b> helpdesk.demo@example.in</p>
              <p><b>Hours:</b> Mon-Fri, 10:00 - 17:00</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="nsp-card">
      <div className="nsp-card-header">{title}</div>
      <div className="nsp-card-body">{children}</div>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase font-semibold text-slate-500 tracking-wider">
        {label}
      </div>
      <div className="text-[13px] font-semibold text-slate-800 mt-0.5">{value}</div>
    </div>
  );
}

function KeyVal({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-1.5 last:border-0">
      <span className="text-slate-500">{k}</span>
      <span className="font-semibold text-slate-800 text-right">{v}</span>
    </div>
  );
}
