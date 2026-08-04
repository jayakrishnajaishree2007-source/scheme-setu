"use client";

import { useState, useMemo } from "react";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { classFromStatus } from "@/lib/utils";

export default function DocumentsPage() {
  const { documents, addDocument, updateDocument, removeDocument } = usePortal();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return documents.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (q && !`${d.name} ${d.fileName}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [documents, q, statusFilter]);

  const counts = {
    total: documents.length,
    verified: documents.filter((d) => d.status === "Verified").length,
    pending: documents.filter((d) => d.status === "Pending").length,
    rejected: documents.filter((d) => d.status === "Rejected").length,
    expired: documents.filter((d) => d.status === "Expired").length,
  };

  const handleUploadNew = () => {
    const types = ["Aadhar (Demo)", "Income Cert", "Community Cert", "Bonafide Cert", "Marksheet"];
    const type = types[Math.floor(Math.random() * types.length)];
    const name = `${type.toLowerCase().replace(/[^a-z]/g, "")}_${Date.now()}.pdf`;
    addDocument({
      id: `doc-${Date.now()}`,
      name: type,
      type: type.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 12),
      fileName: name,
      uploadedOn: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Pending",
    });
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Documents" },
        ]}
      />
      <PageHeader
        title="Document Centre"
        subtitle="Manage all your uploaded certificates and IDs in one place (demo)."
      />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-3">
        <Stat label="Total" val={counts.total} color="text-[#1e3a8a]" />
        <Stat label="Verified" val={counts.verified} color="text-[#16a34a]" />
        <Stat label="Pending" val={counts.pending} color="text-[#d97706]" />
        <Stat label="Rejected" val={counts.rejected} color="text-[#dc2626]" />
        <Stat label="Expired" val={counts.expired} color="text-[#475569]" />
      </div>

      <section className="nsp-card mb-3">
        <div className="nsp-card-header">Search &amp; Filter</div>
        <div className="nsp-card-body">
          <div className="nsp-form-row cols-3">
            <div>
              <label className="nsp-label">Search</label>
              <input className="nsp-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents" />
            </div>
            <div>
              <label className="nsp-label">Status</label>
              <select className="nsp-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All</option>
                <option>Verified</option>
                <option>Pending</option>
                <option>Rejected</option>
                <option>Expired</option>
              </select>
            </div>
            <div className="flex items-end">
              <button onClick={handleUploadNew} className="nsp-btn nsp-btn-primary w-full">
                + Upload New Document
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="nsp-card">
        <div className="nsp-card-header">All Documents</div>
        <div className="nsp-card-body p-0 nsp-table-responsive">
          <table className="nsp-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Document Number</th>
                <th>Uploaded Date</th>
                <th>Verification Status</th>
                <th>File</th>
                <th style={{ width: 220 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-slate-500 py-6">
                    No documents match the filter.
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="font-semibold text-[#1e3a8a]">{d.name}</div>
                      <div className="text-[10.5px] text-slate-500 font-mono">{d.type}</div>
                    </td>
                    <td className="font-mono text-[11.5px]">{d.number || "—"}</td>
                    <td>{d.uploadedOn}</td>
                    <td>
                      <span className={classFromStatus(d.status)}>{d.status}</span>
                    </td>
                    <td className="font-mono text-[11px] text-slate-700">{d.fileName}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <label className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px] cursor-pointer">
                          {d.status === "Verified" ? "Replace" : "Upload"}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                updateDocument(d.id, { fileName: f.name, status: "Pending", uploadedOn: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) });
                              }
                            }}
                          />
                        </label>
                        <button onClick={() => alert(`Demo: viewing ${d.fileName}`)} className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px]">View</button>
                        <button onClick={() => { if (confirm("Delete this document (demo)?")) removeDocument(d.id); }} className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px] text-[#b91c1c]">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, val, color }: { label: string; val: number; color: string }) {
  return (
    <div className="border border-slate-200 bg-white p-2.5 text-center">
      <div className={`text-[18px] font-extrabold ${color}`}>{val}</div>
      <div className="text-[10.5px] uppercase tracking-wider text-slate-600 font-semibold">{label}</div>
    </div>
  );
}
