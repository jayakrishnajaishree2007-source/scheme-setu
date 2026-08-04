"use client";

import { useState, useMemo, use } from "react";
import Link from "next/link";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";
import { SCHEMES, Scheme } from "@/lib/portal/data";

type Result = { scheme: Scheme; status: "eligible" | "partial" | "ineligible"; reasons: string[] };

function evaluate(s: Scheme, data: Record<string, string>): Omit<Result, "scheme"> {
  const reasons: string[] = [];
  let score = 0;
  let max = 0;

  // Category
  max++;
  if (s.category.includes(data.category)) {
    score++;
    reasons.push(`✓ Category (${data.category}) is eligible for this scheme.`);
  } else {
    reasons.push(`✗ Category ${data.category} is not in the eligible list (${s.category.join(", ")}).`);
  }

  // Gender
  max++;
  if (s.gender === "All" || s.gender === data.gender) {
    score++;
    reasons.push(`✓ Gender (${s.gender === "All" ? "All" : data.gender}) is eligible.`);
  } else {
    reasons.push(`✗ This scheme is for ${s.gender} candidates only.`);
  }

  // Income
  const income = parseInt(data.income || "0", 10);
  max++;
  if (income > 0 && income <= s.incomeLimit) {
    score++;
    reasons.push(`✓ Annual family income ₹${income.toLocaleString("en-IN")} is within the limit.`);
  } else if (income > s.incomeLimit) {
    reasons.push(`✗ Annual family income ₹${income.toLocaleString("en-IN")} exceeds the limit ₹${s.incomeLimit.toLocaleString("en-IN")}.`);
  } else {
    reasons.push(`? Annual family income not provided.`);
  }

  // Percentage
  const pct = parseFloat(data.percentage || "0");
  max++;
  if (pct >= s.minPercentage) {
    score++;
    reasons.push(`✓ Previous marks ${pct}% satisfy the minimum ${s.minPercentage}%.`);
  } else if (pct > 0) {
    reasons.push(`✗ Previous marks ${pct}% are below the required ${s.minPercentage}%.`);
  } else {
    reasons.push(`? Previous marks not provided.`);
  }

  // Domicile
  max++;
  if (
    s.domicile.some(
      (d) =>
        d.toLowerCase().includes("all") ||
        d.toLowerCase().includes(data.domicile.toLowerCase()),
    )
  ) {
    score++;
    reasons.push(`✓ Domicile (${data.domicile}) is accepted.`);
  } else {
    reasons.push(`✗ Domicile (${data.domicile}) is not in eligible list.`);
  }

  // Education level
  max++;
  if (s.level === data.level) {
    score++;
    reasons.push(`✓ Education level (${data.level}) matches.`);
  } else {
    reasons.push(`✗ Education level (${data.level}) does not match (scheme is for ${s.level}).`);
  }

  // Disability (if scheme is PWD)
  if (s.id === "pwd-2026") {
    max++;
    if (data.disability === "Yes") {
      score++;
      reasons.push(`✓ Disability status confirmed.`);
    } else {
      reasons.push(`✗ This scheme is only for persons with disabilities.`);
    }
  }

  // Hosteller
  max++;
  if (data.hosteller) {
    score += 0.5;
    reasons.push(`? Hosteller status recorded as ${data.hosteller}.`);
  }

  const ratio = score / max;
  let status: Result["status"] = "ineligible";
  if (ratio >= 0.85) status = "eligible";
  else if (ratio >= 0.5) status = "partial";

  return { status, reasons };
}

export default function EligibilityPage({
  searchParams,
}: {
  searchParams: Promise<{ scheme?: string }>;
}) {
  const sp = use(searchParams);
  const { student } = usePortal();

  const [data, setData] = useState({
    domicile: student.domicile,
    category: student.category,
    gender: student.gender,
    income: String(student.income),
    course: "Diploma",
    level: "Diploma",
    year: "3",
    percentage: String(student.previousPercentage),
    disability: student.disability === "None" ? "No" : "Yes",
    hosteller: student.hostelStatus,
  });
  const [results, setResults] = useState<Result[] | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const list: Result[] = SCHEMES.map((s) => ({
      scheme: s,
      ...evaluate(s, data),
    }));
    // If user came from a specific scheme page, sort that one first
    if (sp.scheme) {
      list.sort((a, b) => {
        if (a.scheme.id === sp.scheme) return -1;
        if (b.scheme.id === sp.scheme) return 1;
        return 0;
      });
    }
    setResults(list);
  };

  const grouped = useMemo(() => {
    if (!results) return { eligible: [], partial: [], ineligible: [] };
    return {
      eligible: results.filter((r) => r.status === "eligible"),
      partial: results.filter((r) => r.status === "partial"),
      ineligible: results.filter((r) => r.status === "ineligible"),
    };
  }, [results]);

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Check Eligibility" },
        ]}
      />
      <PageHeader
        title="Scheme Eligibility Checker"
        subtitle="Auto-filled from your profile. Edit any field to test other scenarios (demo)."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <section className="nsp-card lg:col-span-1">
          <div className="nsp-card-header">Your Details</div>
          <form onSubmit={handleCheck} className="nsp-card-body space-y-2.5">
            <div>
              <label className="nsp-label">State (Domicile)</label>
              <input className="nsp-input" value={data.domicile} onChange={(e) => setData({ ...data, domicile: e.target.value })} />
            </div>
            <div>
              <label className="nsp-label">Category</label>
              <select className="nsp-select" value={data.category} onChange={(e) => setData({ ...data, category: e.target.value })}>
                <option>General</option>
                <option>OBC</option>
                <option>SC</option>
                <option>ST</option>
                <option>EWS</option>
                <option>Minority</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Gender</label>
              <select className="nsp-select" value={data.gender} onChange={(e) => setData({ ...data, gender: e.target.value })}>
                <option>Male</option>
                <option>Female</option>
                <option>Transgender</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Annual Family Income (₹)</label>
              <input className="nsp-input" type="number" value={data.income} onChange={(e) => setData({ ...data, income: e.target.value })} />
            </div>
            <div>
              <label className="nsp-label">Current Course</label>
              <input className="nsp-input" value={data.course} onChange={(e) => setData({ ...data, course: e.target.value })} />
            </div>
            <div>
              <label className="nsp-label">Education Level</label>
              <select className="nsp-select" value={data.level} onChange={(e) => setData({ ...data, level: e.target.value })}>
                <option>Higher Secondary</option>
                <option>Diploma</option>
                <option>Undergraduate</option>
                <option>Postgraduate</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Year of Study</label>
              <input className="nsp-input" value={data.year} onChange={(e) => setData({ ...data, year: e.target.value })} />
            </div>
            <div>
              <label className="nsp-label">Previous Exam %</label>
              <input className="nsp-input" type="number" value={data.percentage} onChange={(e) => setData({ ...data, percentage: e.target.value })} />
            </div>
            <div>
              <label className="nsp-label">Disability Status</label>
              <select className="nsp-select" value={data.disability} onChange={(e) => setData({ ...data, disability: e.target.value })}>
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>
            <div>
              <label className="nsp-label">Hosteller / Day Scholar</label>
              <select className="nsp-select" value={data.hosteller} onChange={(e) => setData({ ...data, hosteller: e.target.value })}>
                <option>Day Scholar</option>
                <option>Hosteller</option>
              </select>
            </div>
            <button type="submit" className="nsp-btn nsp-btn-primary w-full">
              Check Eligible Schemes
            </button>
          </form>
        </section>

        <section className="nsp-card lg:col-span-2">
          <div className="nsp-card-header">Eligibility Results</div>
          <div className="nsp-card-body space-y-4">
            {!results ? (
              <div className="text-center py-10 text-[12.5px] text-slate-500">
                Fill in your details and click <b>Check Eligible Schemes</b>.
              </div>
            ) : (
              <>
                <ResultGroup
                  title="Eligible Schemes"
                  results={grouped.eligible}
                  accent="success"
                  count={grouped.eligible.length}
                />
                <ResultGroup
                  title="Possibly Eligible — Additional Information Required"
                  results={grouped.partial}
                  accent="pending"
                  count={grouped.partial.length}
                />
                <ResultGroup
                  title="Not Eligible"
                  results={grouped.ineligible}
                  accent="error"
                  count={grouped.ineligible.length}
                />
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function ResultGroup({
  title,
  results,
  accent,
  count,
}: {
  title: string;
  results: Result[];
  accent: "success" | "pending" | "error";
  count: number;
}) {
  if (count === 0) return null;
  return (
    <div>
      <div className={`nsp-section-h flex items-center justify-between`}>
        <span>{title}</span>
        <span
          className={`nsp-status ${
            accent === "success"
              ? "nsp-status-success"
              : accent === "pending"
                ? "nsp-status-pending"
                : "nsp-status-error"
          }`}
        >
          {count} scheme{count !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="space-y-2.5">
        {results.map((r) => (
          <div
            key={r.scheme.id}
            className={`border p-3 ${
              accent === "success"
                ? "border-[#bbf7d0] bg-[#f0fdf4]"
                : accent === "pending"
                  ? "border-[#fde68a] bg-[#fffbeb]"
                  : "border-[#fecaca] bg-[#fef2f2]"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[10.5px] font-mono text-slate-500">{r.scheme.schemeCode}</span>
              <span className="nsp-status nsp-status-info">{r.scheme.type}</span>
              {r.scheme.status === "Closed" && (
                <span className="nsp-status nsp-status-error">Closed</span>
              )}
            </div>
            <div className="font-semibold text-[#1e3a8a] text-[13.5px]">{r.scheme.name}</div>
            <div className="text-[12px] text-slate-700 mt-0.5">{r.scheme.benefit}</div>
            <ul className="text-[11.5px] mt-2 space-y-0.5 text-slate-700 list-disc pl-5">
              {r.reasons.slice(0, 3).map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 mt-2.5">
              <Link href={`/schemes/${r.scheme.id}`} className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]">
                View Details
              </Link>
              {accent === "success" && r.scheme.status !== "Closed" && (
                <Link href={`/student/apply?scheme=${r.scheme.id}`} className="nsp-btn nsp-btn-primary !py-1 !px-2 !text-[11px]">
                  Apply Now
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
