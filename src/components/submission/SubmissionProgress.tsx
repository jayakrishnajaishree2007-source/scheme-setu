"use client";

import React, { useEffect, useState } from "react";
import { SUBMISSION_STAGES } from "@/lib/submission/mockSubmission";
import { GlassCard } from "@/components/GlassCard";
import { CheckCircle2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";

interface SubmissionProgressProps {
  onComplete: () => void;
}

export function SubmissionProgress({ onComplete }: SubmissionProgressProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  useEffect(() => {
    if (activeStageIdx >= SUBMISSION_STAGES.length) {
      onComplete();
      return;
    }

    const stage = SUBMISSION_STAGES[activeStageIdx];
    const timer = setTimeout(() => {
      setActiveStageIdx((prev) => prev + 1);
    }, stage.durationMs);

    return () => clearTimeout(timer);
  }, [activeStageIdx, onComplete]);

  const percentage = Math.min(100, Math.round(((activeStageIdx + 1) / SUBMISSION_STAGES.length) * 100));

  return (
    <GlassCard variant="elevated" className="p-8 max-w-xl mx-auto space-y-6 text-center shadow-2xl border-blue-200 dark:border-blue-900/50">
      {/* Visual Animation Icon Header */}
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/20">
        <Sparkles className="w-8 h-8 animate-pulse" />
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Mock Government Submission
        </span>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
          Preparing your application
        </h2>
        <p className="text-xs text-slate-500">
          No data is being submitted to the National Scholarship Portal.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
          {percentage}% Complete
        </span>
      </div>

      {/* Stage Sequence Steps */}
      <div className="space-y-2.5 pt-2 text-left text-xs max-w-md mx-auto">
        {SUBMISSION_STAGES.map((stg, idx) => {
          const isDone = idx < activeStageIdx;
          const isCurrent = idx === activeStageIdx;

          return (
            <div
              key={stg.id}
              className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all ${
                isDone
                  ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/60 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300"
                  : isCurrent
                  ? "bg-blue-50/70 dark:bg-blue-950/30 border-blue-200/60 dark:border-blue-900/50 text-blue-700 dark:text-blue-300 font-bold"
                  : "bg-slate-50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800 text-slate-400 opacity-60"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : isCurrent ? (
                  <RefreshCw className="w-4 h-4 text-blue-500 animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                )}
                <span>{stg.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Security Disclosure */}
      <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Securing application package locally for session preview</span>
      </div>
    </GlassCard>
  );
}
