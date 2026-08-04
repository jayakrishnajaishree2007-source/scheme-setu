"use client";

import React from "react";
import { GlassCard } from "@/components/GlassCard";
import { FileCheck, CheckCircle2, Award } from "lucide-react";
import { DocumentProgressInfo } from "@/lib/documents/validation";
import { Scholarship } from "@/types";

interface DocumentProgressSummaryProps {
  progress: DocumentProgressInfo;
  selectedScholarship?: Scholarship;
}

export function DocumentProgressSummary({ progress, selectedScholarship }: DocumentProgressSummaryProps) {
  return (
    <GlassCard variant="elevated" className="p-4 sm:p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            {progress.isComplete ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <FileCheck className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Document Locker Progress
              </h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50">
                {progress.uploaded} of {progress.required} uploaded
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              {selectedScholarship ? (
                <>
                  <Award className="w-3.5 h-3.5 text-purple-500" />
                  <span>Required for <strong>{selectedScholarship.name}</strong></span>
                </>
              ) : (
                <span>Common application documents (select a scholarship to see scheme-specific requirements)</span>
              )}
            </p>
          </div>
        </div>

        {/* Progress Bar & Percentage Pill */}
        <div className="flex items-center gap-3 w-full sm:w-48">
          <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">
            {progress.percentage}%
          </span>
        </div>
      </div>
    </GlassCard>
  );
}
