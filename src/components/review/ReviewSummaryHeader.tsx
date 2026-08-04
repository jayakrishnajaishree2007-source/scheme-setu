"use client";

import React from "react";
import { Scholarship, ScholarshipEligibilityResult, StudentDocument } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Award, CheckCircle2, FileCheck, ShieldCheck } from "lucide-react";

interface ReviewSummaryHeaderProps {
  scholarship?: Scholarship;
  eligibilityResult?: ScholarshipEligibilityResult;
  documents: StudentDocument[];
  isComplete: boolean;
}

export function ReviewSummaryHeader({
  scholarship,
  eligibilityResult,
  documents,
  isComplete,
}: ReviewSummaryHeaderProps) {
  const verifiedDocs = documents.filter((d) => d.status === "VERIFIED");

  return (
    <GlassCard variant="elevated" className="p-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Selected Scholarship */}
        <div className="p-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 space-y-1">
          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1">
            <Award className="w-3 h-3" /> Selected Scholarship
          </span>
          <p className="font-extrabold text-slate-900 dark:text-slate-100 truncate">
            {scholarship?.name || "Not selected"}
          </p>
        </div>

        {/* Eligibility Status */}
        <div className="p-3 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 space-y-1">
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Eligibility Status
          </span>
          <div className="pt-0.5">
            <StatusBadge status={eligibilityResult?.overallStatus || "ELIGIBLE"} />
          </div>
        </div>

        {/* Documents Status */}
        <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 space-y-1">
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
            <FileCheck className="w-3 h-3" /> Verified Documents
          </span>
          <p className="font-extrabold text-slate-900 dark:text-slate-100">
            {verifiedDocs.length} of {documents.length || 6} ready
          </p>
        </div>

        {/* Application Readiness */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Application Readiness
          </span>
          <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
            {isComplete ? "100% Ready" : "Needs Attention"}
          </p>
        </div>
      </div>
    </GlassCard>
  );
}
