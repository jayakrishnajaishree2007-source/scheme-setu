"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

interface Param {
  name: string;
  in: "query" | "header" | "body" | "path";
  required?: boolean;
  type: string;
  desc: string;
}

interface Endpoint {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  desc: string;
  params?: Param[];
  body?: { [k: string]: any };
  example?: string;
  responseExample?: any;
}

const ENDPOINTS: Endpoint[] = [
  {
    method: "GET",
    path: "/api/v1/health",
    desc: "Health check. No auth required.",
    example: "curl http://localhost:3000/api/v1/health",
    responseExample: { status: "ok", service: "nsp-demo-portal-api" },
  },
  {
    method: "GET",
    path: "/api/v1/schemes",
    desc: "List all 12 demo schemes. Optional filters.",
    params: [
      { name: "category", in: "query", type: "string", desc: "Filter by category (e.g. OBC, SC, ST, General, EWS, Minority)" },
      { name: "type", in: "query", type: "string", desc: "Central | State | UGC/AICTE" },
      { name: "level", in: "query", type: "string", desc: "Higher Secondary | Diploma | Undergraduate | Postgraduate" },
      { name: "status", in: "query", type: "string", desc: "Open | Closing Soon | Closed" },
      { name: "eligibleFor", in: "query", type: "string", desc: "Alias for category. Returns schemes whose eligible categories include this value." },
    ],
    example: `curl -H "X-API-Key: $NSP_KEY" \\
  http://localhost:3000/api/v1/schemes?eligibleFor=OBC&type=Central`,
  },
  {
    method: "GET",
    path: "/api/v1/schemes/{id}",
    desc: "Get a single scheme by id, with full details (eligibility, documents, FAQ).",
    params: [
      { name: "id", in: "path", required: true, type: "string", desc: "Scheme id, e.g. tech-edu-2026" },
    ],
    example: `curl -H "X-API-Key: $NSP_KEY" \\
  http://localhost:3000/api/v1/schemes/tech-edu-2026`,
  },
  {
    method: "POST",
    path: "/api/v1/applications",
    desc: "Submit a fresh or renewal application on behalf of a student.",
    params: [
      { name: "X-API-Key", in: "header", required: true, type: "string", desc: "Your API key" },
    ],
    body: {
      schemeId: "tech-edu-2026",
      academicYear: "2026-27",
      applicationType: "Fresh",
      student: {
        fullName: "Priya Sharma",
        dob: "2005-08-12",
        gender: "Female",
        category: "OBC",
        mobile: "+91 98XXX-12345",
        email: "priya.sharma.demo@example.com",
        domicile: "Tamil Nadu",
        address: "12 Demo Nagar",
        district: "Coimbatore",
        state: "Tamil Nadu",
        pinCode: "641002",
        income: 240000,
      },
      academic: {
        institution: "Demo Polytechnic College, Coimbatore",
        institutionCode: "DEMO-POLY-CBE-001",
        course: "Diploma in Computer Networking",
        branch: "Computer Networking",
        currentYear: "Final Year",
        admissionYear: "2024",
        modeOfStudy: "Regular",
        previousQualification: "Class 10 (SSC)",
        previousPercentage: 78.4,
        rollNumber: "DEMO-2023-78901",
        registrationNumber: "DPNC-2024-0123",
        hostelStatus: "Day Scholar",
      },
      bank: {
        holderName: "Priya Sharma",
        bankName: "Demo National Bank",
        account: "XXXX1234",
        ifsc: "DEMO0001234",
        type: "Savings",
      },
      documents: [
        { name: "Bonafide Certificate", fileName: "bonafide_demo.pdf", uploadedAt: "2026-08-04T10:00:00Z" },
        { name: "Previous Marksheet", fileName: "class10_marksheet.pdf", uploadedAt: "2026-08-04T10:01:00Z" },
      ],
    },
    example: `curl -X POST http://localhost:3000/api/v1/applications \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: $NSP_KEY" \\
  -d @body.json`,
    responseExample: {
      application: {
        id: "NSP-DEMO-2026-458921",
        status: "Submitted",
        submittedAt: "2026-08-04T10:00:00Z",
        schemeId: "tech-edu-2026",
        schemeName: "Technical Education Scholarship — Demo",
        student: { fullName: "Priya Sharma" },
      },
      next: { track: "/api/v1/applications/NSP-DEMO-2026-458921" },
    },
  },
  {
    method: "GET",
    path: "/api/v1/applications/{id}",
    desc: "Fetch a previously submitted application by id.",
    params: [
      { name: "id", in: "path", required: true, type: "string", desc: "Application id, e.g. NSP-DEMO-2026-458921" },
    ],
    example: `curl -H "X-API-Key: $NSP_KEY" \\
  http://localhost:3000/api/v1/applications/NSP-DEMO-2026-458921`,
  },
  {
    method: "GET",
    path: "/api/v1/applications?studentName=...",
    desc: "List all applications for a student by full name (case-insensitive).",
    params: [
      { name: "studentName", in: "query", required: true, type: "string", desc: "Full name of the student" },
    ],
    example: `curl -H "X-API-Key: $NSP_KEY" \\
  "http://localhost:3000/api/v1/applications?studentName=Priya%20Sharma"`,
  },
  {
    method: "PATCH",
    path: "/api/v1/applications/{id}",
    desc: "Advance an application's verification status. Useful for simulating the institute / department / payment flow from your script.",
    body: {
      status: "Institute Verification",
      remarks: "Documents verified by Demo Polytechnic College",
    },
    example: `curl -X PATCH http://localhost:3000/api/v1/applications/NSP-DEMO-2026-458921 \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: $NSP_KEY" \\
  -d '{"status":"Institute Verification","remarks":"Documents OK"}'`,
  },
  {
    method: "GET",
    path: "/api/v1/admin/keys",
    desc: "Admin: list all API keys (no secrets shown). Requires X-Admin-Secret.",
    example: `curl -H "X-Admin-Secret: $NSP_ADMIN_SECRET" \\
  http://localhost:3000/api/v1/admin/keys`,
  },
  {
    method: "POST",
    path: "/api/v1/admin/keys",
    desc: "Admin: mint a new API key. The raw key is returned ONCE and cannot be retrieved later.",
    body: { label: "Friend's script" },
    example: `curl -X POST http://localhost:3000/api/v1/admin/keys \\
  -H "Content-Type: application/json" \\
  -H "X-Admin-Secret: $NSP_ADMIN_SECRET" \\
  -d '{"label":"Friend script"}'`,
  },
  {
    method: "DELETE",
    path: "/api/v1/admin/keys?id=...",
    desc: "Admin: revoke an API key by id.",
    example: `curl -X DELETE \\
  -H "X-Admin-Secret: $NSP_ADMIN_SECRET" \\
  http://localhost:3000/api/v1/admin/keys?id=key_abc123`,
  },
];

export default function ApiExplorerPage() {
  const [key, setKey] = useState("");
  const [admin, setAdmin] = useState("");
  const [active, setActive] = useState<number | null>(0);
  const [testResp, setTestResp] = useState<{ idx: number; status: number; body: any } | null>(null);
  const [testing, setTesting] = useState(false);
  // Computed only on the client to avoid a server/client mismatch
  // (server thinks the origin is localhost, the iframe thinks it's the
  // e2b preview host).
  const [base, setBase] = useState("");
  useEffect(() => {
    setBase(window.location.origin);
  }, []);

  const tryCall = async (e: Endpoint, idx: number) => {
    if (!key && !e.path.includes("/health") && !e.path.includes("/admin/keys")) {
      setTestResp({ idx, status: 0, body: { error: "missing_key", message: "Enter your API key above first" } });
      return;
    }
    setTesting(true);
    setTestResp(null);
    try {
      const url = new URL((base || window.location.origin) + e.path);
      // For try-it, use the example body or empty
      const init: RequestInit = {
        method: e.method,
        headers: {
          "Content-Type": "application/json",
          ...(e.path.includes("/admin/") ? { "X-Admin-Secret": admin } : { "X-API-Key": key }),
        },
      };
      if (e.method === "POST" || e.method === "PATCH") {
        init.body = JSON.stringify(e.body || {});
      }
      const r = await fetch(url.toString(), init);
      const body = await r.json().catch(() => ({}));
      setTestResp({ idx, status: r.status, body });
    } catch (err: any) {
      setTestResp({ idx, status: 0, body: { error: "network", message: err?.message || String(err) } });
    } finally {
      setTesting(false);
    }
  };

  const ep = active !== null ? ENDPOINTS[active] : null;

  return (
    <div>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "API Explorer" }]} />
      <PageHeader
        title="API Explorer"
        subtitle="Demo REST API for your friend's software. All endpoints below are protected by an API key."
      />

      <div className="nsp-notice nsp-notice-warn mb-3">
        <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <div>
          <b>Demo / Academic Prototype.</b> No real Aadhaar, bank or OTP data is accepted.
          Storage is a local JSON file in <code className="bg-white px-1 border border-slate-300">.data/</code> on the server.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
        <section className="nsp-card">
          <div className="nsp-card-header">Your API Key</div>
          <div className="nsp-card-body space-y-2 text-[12.5px]">
            <p className="text-slate-600">Generate one in the <Link className="nsp-link" href="/student/api-keys">API Keys</Link> page, then paste it here to test endpoints live.</p>
            <input
              className="nsp-input font-mono text-[11.5px]"
              placeholder="nsp_demo_sk_live_..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
            <div className="text-[11px] text-slate-500">Stored only in your browser for this session. Not transmitted to anyone.</div>
          </div>
        </section>
        <section className="nsp-card">
          <div className="nsp-card-header">Admin Secret (Optional)</div>
          <div className="nsp-card-body space-y-2 text-[12.5px]">
            <p className="text-slate-600">For minting / revoking API keys. Default in this demo: <code className="bg-slate-100 px-1 font-mono">nsp_demo_admin_secret_change_me</code></p>
            <input
              className="nsp-input font-mono text-[11.5px]"
              placeholder="nsp_demo_admin_secret_change_me"
              value={admin}
              onChange={(e) => setAdmin(e.target.value)}
            />
          </div>
        </section>
        <section className="nsp-card">
          <div className="nsp-card-header">Base URL</div>
          <div className="nsp-card-body text-[12.5px]">
            <p className="text-slate-600 mb-1">Use this in all requests:</p>
            <code className="block bg-slate-100 border border-slate-300 px-2 py-1.5 font-mono text-[12px] break-all">
              {base || <span className="text-slate-400">Detecting...</span>}
            </code>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <aside className="nsp-card lg:col-span-1 self-start">
          <div className="nsp-card-header">Endpoints ({ENDPOINTS.length})</div>
          <ul className="divide-y divide-slate-200 max-h-[60vh] overflow-y-auto">
            {ENDPOINTS.map((e, i) => (
              <li key={i}>
                <button
                  className={`w-full text-left px-3 py-2 text-[12px] font-mono hover:bg-slate-50 ${
                    active === i ? "bg-[#1e3a8a] text-white hover:bg-[#1e3a8a]" : ""
                  }`}
                  onClick={() => { setActive(i); setTestResp(null); }}
                >
                  <span
                    className={`inline-block px-1.5 mr-1.5 text-[10px] font-bold rounded-sm ${
                      active === i
                        ? "bg-white text-[#1e3a8a]"
                        : e.method === "GET"
                          ? "bg-[#dcfce7] text-[#166534]"
                          : e.method === "POST"
                            ? "bg-[#dbeafe] text-[#1e3a8a]"
                            : e.method === "PATCH"
                              ? "bg-[#fef3c7] text-[#92400e]"
                              : "bg-[#fee2e2] text-[#991b1b]"
                    }`}
                  >
                    {e.method}
                  </span>
                  <span className={active === i ? "text-white" : "text-slate-700"}>{e.path}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="nsp-card lg:col-span-2">
          {ep ? (
            <div>
              <div className="nsp-card-header flex-col items-start sm:flex-row sm:items-center gap-2">
                <div>
                  <span className="font-mono text-[12.5px]">{ep.method}</span>{" "}
                  <span className="font-mono">{ep.path}</span>
                </div>
                <button
                  className="nsp-btn nsp-btn-primary !py-1 !px-2 !text-[11px]"
                  onClick={() => tryCall(ep, active!)}
                  disabled={testing}
                >
                  {testing ? <><span className="nsp-spinner" /> Testing...</> : "Try it"}
                </button>
              </div>
              <div className="nsp-card-body space-y-3">
                <p className="text-[12.5px] text-slate-700">{ep.desc}</p>

                {ep.params && ep.params.length > 0 && (
                  <div>
                    <div className="nsp-sub-h">Parameters</div>
                    <table className="nsp-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>In</th>
                          <th>Type</th>
                          <th>Required</th>
                          <th>Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ep.params.map((p) => (
                          <tr key={p.name}>
                            <td className="font-mono text-[11.5px]">{p.name}</td>
                            <td>{p.in}</td>
                            <td>{p.type}</td>
                            <td>{p.required ? <span className="nsp-status nsp-status-error">Yes</span> : "No"}</td>
                            <td>{p.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {ep.body && (
                  <div>
                    <div className="nsp-sub-h">Request Body (JSON)</div>
                    <pre className="text-[11.5px] bg-slate-900 text-slate-100 p-3 overflow-x-auto border border-slate-700 font-mono whitespace-pre">{JSON.stringify(ep.body, null, 2)}</pre>
                  </div>
                )}

                {ep.example && (
                  <div>
                    <div className="nsp-sub-h">Example (curl)</div>
                    <pre className="text-[11.5px] bg-slate-900 text-slate-100 p-3 overflow-x-auto border border-slate-700 font-mono whitespace-pre">{ep.example}</pre>
                  </div>
                )}

                {ep.responseExample && (
                  <div>
                    <div className="nsp-sub-h">Example Response</div>
                    <pre className="text-[11.5px] bg-slate-900 text-slate-100 p-3 overflow-x-auto border border-slate-700 font-mono whitespace-pre">{JSON.stringify(ep.responseExample, null, 2)}</pre>
                  </div>
                )}

                {testResp && testResp.idx === active && (
                  <div>
                    <div className="nsp-sub-h">Live Response ({testResp.status || "Network Error"})</div>
                    <pre className={`text-[11.5px] p-3 overflow-x-auto border font-mono whitespace-pre ${
                      testResp.status >= 200 && testResp.status < 300
                        ? "bg-[#f0fdf4] border-[#86efac] text-slate-900"
                        : "bg-[#fef2f2] border-[#fca5a5] text-slate-900"
                    }`}>{JSON.stringify(testResp.body, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="nsp-card-body text-center py-8 text-[12.5px] text-slate-500">
              Select an endpoint from the list to view its details.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
