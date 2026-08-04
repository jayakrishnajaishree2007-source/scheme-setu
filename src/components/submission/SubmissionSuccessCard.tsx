"use client";

import React from "react";
import { MockSubmissionData } from "@/lib/submission/mockSubmission";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Award, Calendar, ArrowRight, ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";

interface SubmissionSuccessCardProps {
  data: MockSubmissionData;
}

export function SubmissionSuccessCard({ data }: SubmissionSuccessCardProps) {
  return (
    <GlassCard variant="elevated" className="p-8 max-w-xl mx-auto space-y-6 text-center shadow-2xl border-emerald-200 dark:border-emerald-900/50">
      {/* Success Animated Badge */}
      <div className="w-16 h-16 rounded-3xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 animate-in zoom-in duration-500">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          Demonstration Complete
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
          Mock application completed
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Your Scheme Setu AI demonstration application has been prepared successfully.
        </p>
      </div>

      {/* Mock Receipt Card */}
      <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-3 text-xs text-left">
        <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
          <span className="text-slate-500">Mock Reference</span>
          <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400 text-sm">
            {data.referenceNumber}
          </span>
        </div>

        <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
          <span className="text-slate-500 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-purple-500" /> Scholarship Scheme
          </span>
          <span className="font-bold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
            {data.scholarshipName}
          </span>
        </div>

        <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
          <span className="text-slate-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-blue-500" /> Submitted Timestamp
          </span>
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {new Date(data.submittedAt).toLocaleString()}
          </span>
        </div>

        <div className="flex justify-between py-1">
          <span className="text-slate-500">Status</span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
            Mock Submitted
          </span>
        </div>
      </div>

      {/* Prominent Demo Disclosure */}
      <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-center gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
        <span className="font-bold">Demo only — no application was submitted to NSP.</span>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link href="/app/review" className="w-full sm:w-auto">
          <Button variant="outline" size="lg" className="w-full text-xs gap-1.5">
            <ArrowLeft className="w-4 h-4" /> View Application Draft
          </Button>
        </Link>

        <Link href="/app/tracking" className="w-full sm:w-auto">
          <Button size="lg" className="w-full text-xs gap-1.5 shadow-md shadow-blue-600/20">
            Track Application <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </GlassCard>
  );
}
