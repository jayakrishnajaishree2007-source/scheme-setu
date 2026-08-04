"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePortal } from "@/context/PortalContext";
import { SCHEMES } from "@/lib/portal/data";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { classFromStatus } from "@/lib/utils";

const TABS = [
  { id: "all", label: "All Schemes" },
  { id: "central", label: "Central Schemes" },
  { id: "state", label: "State Schemes" },
  { id: "ugc", label: "UGC / AICTE-style" },
  { id: "eligible", label: "Eligible for Me" },
  { id: "open", label: "Open Schemes" },
  { id: "closed", label: "Closed Schemes" },
];

export default function StudentSchemesPage() {
  const { student } = usePortal();
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [ministry, setMinistry] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [gender, setGender] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const ministries = useMemo(
    () => Array.from(new Set(SCHEMES.map((s) => s.ministry))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    return SCHEMES.filter((s) => {
      if (tab === "central" && s.type !== "Central") return false;
      if (tab === "state" && s.type !== "State") return false;
      if (tab === "ugc" && s.type !== "UGC/AICTE") return false;
      if (tab === "eligible" && !s.category.includes(student.category)) return false;
      if (tab === "open" && s.status !== "Open" && s.status !== "Closing Soon") return false;
      if (tab === "closed" && s.status !== "Closed") return false;
      if (q && !`${s.name} ${s.schemeCode}`.toLowerCase().includes(q.toLowerCase()))
        return false;
      if (ministry && s.ministry !== ministry) return false;
      if (category && !s.category.includes(category)) return false;
      if (level && s.level !== level) return false;
      if (gender !== "all" && s.gender !== "All" && s.gender !== gender) return false;
      return true;
    });
  }, [tab, q, ministry, category, level, gender, student.category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Student", href: "/student" }, { label: "Scholarship Schemes" }]} />
      <PageHeader
        title="Scholarship Schemes — AY 2026-27"
        subtitle={`Showing schemes for ${student.fullName} (${student.category}) — Academic demo only.`}
      />

      <section className="nsp-card mb-3">
        <div className="nsp-card-header">Search &amp; Filter</div>
        <div className="nsp-card-body">
          <div className="nsp-form-row cols-3">
            <div>
              <label className="nsp-label">Search by Scheme Name / Code</label>
              <input
                className="nsp-input"
                value={q}
                onChange={(e) => { setQ(e.target.value); setPage(1); }}
                placeholder="e.g. Technical, Post Matric, Merit"
              />
            </div>
            <div>
              <label className="nsp-label">Ministry / Department</label>
              <select
                className="nsp-select"
                value={ministry}
                onChange={(e) => { setMinistry(e.target.value); setPage(1); }}
              >
                <option value="">All</option>
                {ministries.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="nsp-label">Application Status</label>
              <select className="nsp-select" defaultValue="all">
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="closing">Closing Soon</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="nsp-form-row cols-4">
            <div>
              <label className="nsp-label">Scholarship Category</label>
              <select
                className="nsp-select"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              >
                <option value="">All</option>
                <option>General</option>
                <option>OBC</option>
                <option>SC</option>
                <option>ST</option>
                <option>EWS</option>
                <option>Minority</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Education Level</label>
              <select
                className="nsp-select"
                value={level}
                onChange={(e) => { setLevel(e.target.value); setPage(1); }}
              >
                <option value="">All</option>
                <option>Higher Secondary</option>
                <option>Diploma</option>
                <option>Undergraduate</option>
                <option>Postgraduate</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Course</label>
              <select className="nsp-select" defaultValue="">
                <option value="">All</option>
                <option>Engineering</option>
                <option>Diploma</option>
                <option>Medical</option>
                <option>Arts &amp; Science</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Gender</label>
              <select
                className="nsp-select"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="all">All</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <div className="nsp-tabs mb-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`nsp-tab ${tab === t.id ? "active" : ""}`}
            onClick={() => { setTab(t.id); setPage(1); }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="nsp-card" style={{ borderTopLeftRadius: 0 }}>
        <div className="nsp-card-header">
          <span>
            {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}-
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} schemes
          </span>
        </div>
        <div className="nsp-card-body p-0 nsp-table-responsive">
          <table className="nsp-table">
            <thead>
              <tr>
                <th style={{ width: 30 }}>#</th>
                <th>Scheme Name</th>
                <th>Ministry / Department</th>
                <th>Eligibility</th>
                <th>Benefit</th>
                <th>Closing Date</th>
                <th>Status</th>
                <th style={{ width: 180 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-slate-500 py-8">
                    No schemes match the selected filters.
                  </td>
                </tr>
              ) : (
                paged.map((s, idx) => {
                  const isEligible = s.category.includes(student.category);
                  return (
                    <tr key={s.id}>
                      <td>{(currentPage - 1) * pageSize + idx + 1}</td>
                      <td>
                        <div className="font-semibold text-[#1e3a8a]">{s.name}</div>
                        <div className="text-[10.5px] text-slate-500 font-mono">{s.schemeCode}</div>
                      </td>
                      <td>
                        <div className="text-[11.5px]">{s.ministry}</div>
                        <div className="text-[10.5px] text-slate-500 uppercase tracking-wider">{s.type}</div>
                      </td>
                      <td>
                        <div className="text-[11.5px]">
                          Min {s.minPercentage}% | Income ≤ ₹{s.incomeLimit.toLocaleString("en-IN")}
                        </div>
                        <div className="text-[10.5px] text-slate-500">{s.level}</div>
                      </td>
                      <td>
                        <div className="font-semibold text-[#166534]">{s.benefit}</div>
                      </td>
                      <td>{s.closingDate}</td>
                      <td>
                        <span className={classFromStatus(s.status)}>{s.status}</span>
                        {isEligible && s.status !== "Closed" && (
                          <div className="text-[10px] text-[#166534] mt-1">✓ Eligible</div>
                        )}
                      </td>
                      <td>
                        <div className="flex flex-col gap-1">
                          <Link href={`/schemes/${s.id}`} className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]">
                            View Details
                          </Link>
                          {s.status !== "Closed" && (
                            <Link href={`/student/apply?scheme=${s.id}`} className="nsp-btn nsp-btn-primary !py-1 !px-2 !text-[11px]">
                              Apply Now
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > pageSize && (
          <div className="border-t border-slate-200 px-3 py-2 flex items-center justify-between flex-wrap gap-2 bg-slate-50">
            <span className="text-[11.5px] text-slate-600">Page {currentPage} of {totalPages}</span>
            <div className="nsp-pagination">
              <button className="nsp-page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>‹ Prev</button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} className={`nsp-page-btn ${currentPage === i + 1 ? "active" : ""}`} onClick={() => setPage(i + 1)}>
                  {i + 1}
                </button>
              ))}
              <button className="nsp-page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next ›</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
