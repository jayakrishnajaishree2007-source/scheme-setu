"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { classFromStatus } from "@/lib/utils";

export default function MyApplicationsPage() {
  const { applications } = usePortal();
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (typeFilter !== "all" && a.type !== typeFilter) return false;
      if (yearFilter !== "all" && a.academicYear !== yearFilter) return false;
      if (q && !`${a.id} ${a.schemeName}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [applications, statusFilter, typeFilter, yearFilter, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "My Applications" },
        ]}
      />
      <PageHeader
        title="My Applications"
        subtitle="Track all your scholarship applications across years (demo)."
      />

      <section className="nsp-card mb-3">
        <div className="nsp-card-header">Search &amp; Filter</div>
        <div className="nsp-card-body">
          <div className="nsp-form-row cols-4">
            <div>
              <label className="nsp-label">Search</label>
              <input
                className="nsp-input"
                value={q}
                onChange={(e) => { setQ(e.target.value); setPage(1); }}
                placeholder="Application ID / Scheme"
              />
            </div>
            <div>
              <label className="nsp-label">Status</label>
              <select className="nsp-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
                <option value="all">All</option>
                <option>Submitted</option>
                <option>Institute Verification</option>
                <option>District Verification</option>
                <option>Department Verification</option>
                <option>Approved</option>
                <option>Payment Processing</option>
                <option>Payment Credited</option>
                <option>Rejected</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Application Type</label>
              <select className="nsp-select" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
                <option value="all">All</option>
                <option>Fresh</option>
                <option>Renewal</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Academic Year</label>
              <select className="nsp-select" value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setPage(1); }}>
                <option value="all">All</option>
                <option>2026-27</option>
                <option>2025-26</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="nsp-card">
        <div className="nsp-card-header">
          <span>{filtered.length} application{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="nsp-card-body p-0 nsp-table-responsive">
          <table className="nsp-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Scheme</th>
                <th>Academic Year</th>
                <th>Type</th>
                <th>Submitted Date</th>
                <th>Current Status</th>
                <th style={{ width: 200 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-slate-500 py-6">
                    No applications found.
                  </td>
                </tr>
              ) : (
                paged.map((a) => (
                  <tr key={a.id}>
                    <td className="font-mono text-[11.5px]">{a.id}</td>
                    <td>
                      <div className="font-semibold text-[#1e3a8a]">{a.schemeName}</div>
                      <div className="text-[10.5px] text-slate-500">{a.institute}</div>
                    </td>
                    <td>{a.academicYear}</td>
                    <td>{a.type}</td>
                    <td>{a.submittedOn}</td>
                    <td>
                      <span className={classFromStatus(a.status)}>{a.status}</span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <Link
                          href={`/student/applications/${a.id}`}
                          className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]"
                        >
                          View / Track
                        </Link>
                        <button
                          onClick={() => window.print()}
                          className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px]"
                        >
                          Print
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
                <button key={i} className={`nsp-page-btn ${currentPage === i + 1 ? "active" : ""}`} onClick={() => setPage(i + 1)}>{i + 1}</button>
              ))}
              <button className="nsp-page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next ›</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
