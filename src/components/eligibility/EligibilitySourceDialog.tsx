"use client";

import React from "react";
import { ScholarshipSource } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { FileText, ExternalLink, Calendar, BookOpen, ShieldCheck, X } from "lucide-react";

interface EligibilitySourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scholarshipName: string;
  source?: ScholarshipSource;
  isTestFixture?: boolean;
}

export function EligibilitySourceDialog({
  open,
  onOpenChange,
  scholarshipName,
  source,
  isTestFixture,
}: EligibilitySourceDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <GlassCard variant="elevated" className="w-full max-w-md p-6 space-y-4 relative shadow-2xl border-slate-200 dark:border-slate-800">
        {/* Close Button */}
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Dialog Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <BookOpen className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Eligibility Rule Source
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Official source provenance for <strong className="text-slate-800 dark:text-slate-200">{scholarshipName}</strong>.
          </p>
        </div>

        {/* Dialog Body */}
        {isTestFixture ? (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-200 space-y-1">
            <span className="font-bold flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-amber-600" /> Demo Test Fixture
            </span>
            <p>
              This scholarship is a test fixture used for evaluating deterministic rule evaluation.
            </p>
          </div>
        ) : source ? (
          <div className="space-y-3 text-xs bg-slate-50 dark:bg-slate-900/70 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Document Title
              </span>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{source.title}</p>
            </div>

            {source.documentName && (
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  {source.documentName} {source.page && `(Page ${source.page})`}
                </span>
              </div>
            )}

            {source.lastVerifiedAt && (
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Last Verified: {source.lastVerifiedAt}</span>
              </div>
            )}

            {source.url && (
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  View Official Portal Guidelines <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 text-xs text-slate-500 text-center">
            No source document linked for this scholarship.
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button size="sm" variant="outline" onClick={() => onOpenChange(false)} className="text-xs">
            Close
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
