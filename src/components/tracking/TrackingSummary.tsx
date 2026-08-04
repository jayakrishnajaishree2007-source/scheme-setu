"use client";

import React from "react";
import { MockSubmissionData } from "@/lib/submission/mockSubmission";
import { TrackingProgressInfo } from "@/lib/tracking/mockTracking";
import { GlassCard } from "@/components/GlassCard";
import { Award, Calendar, ShieldCheck, CheckCircle2 } from "lucide-react";

interface TrackingSummaryProps {
  submissionData: MockSubmissionData;
  progress: TrackingProgressInfo;
}

export function TrackingSummary({ submissionData, progress }: TrackingSummaryProps) {
  return (
    <GlassCard variant="elevated" className="p-5 space-y-4 border-slate-200/80 dark:border-slate-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Application Receipt Summary
            </h3>
            <span className="text-[10px] text-slate-500">Demo Reference Data</span>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {progress.percentage}% Complete
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 space-y-1">
          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1">
            <Award className="w-3 h-3" /> Scholarship Scheme
          </span>
          <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
            {submissionData.scholarshipName}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 space-y-1">
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
            Mock Reference
          </span>
          <p className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
            {submissionData.referenceNumber}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Calendar className="w-3 h-3 text-slate-400" /> Submitted Date
          </span>
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            {new Date(submissionData.submittedAt).toLocaleDateString()}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 space-y-1">
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Current Stage
          </span>
          <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
            {progress.currentStageTitle}
          </p>
        </div>
      </div>
    </GlassCard>
  );
}
