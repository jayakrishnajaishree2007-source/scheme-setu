"use client";

import React, { useEffect, useState } from "react";
import { ApplicationField, ApplicationFieldSection } from "@/types";
import { calculateApplicationProgress } from "@/lib/application/fieldMapper";
import { AutoFillField } from "./AutoFillField";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  FileCheck2,
} from "lucide-react";
import Link from "next/link";

interface ApplicationFormPreviewProps {
  fields: ApplicationField[];
  onEditField: (fieldId: string, newValue: string) => void;
  onRegenerate: () => void;
}

const SECTION_TITLES: Record<ApplicationFieldSection, string> = {
  PERSONAL: "Personal Details",
  ACADEMIC: "Academic Details",
  ADDRESS: "Address Details",
  INCOME: "Family & Income Details",
  SCHOLARSHIP: "Selected Scholarship Scheme",
  BANK: "Bank Details for Direct Benefit Transfer",
};

export function ApplicationFormPreview({
  fields,
  onEditField,
  onRegenerate,
}: ApplicationFormPreviewProps) {
  const [filledIndex, setFilledIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  const progress = calculateApplicationProgress(fields);

  // Sequential Auto-Fill Animation (3-4 seconds total)
  useEffect(() => {
    if (fields.length === 0) return;

    const intervalTime = Math.max(100, Math.min(250, Math.floor(3000 / fields.length)));

    const timer = setInterval(() => {
      setFilledIndex((prev) => {
        if (prev >= fields.length) {
          clearInterval(timer);
          setIsAnimating(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [fields]);

  // Group fields by section
  const sections: ApplicationFieldSection[] = [
    "PERSONAL",
    "ACADEMIC",
    "ADDRESS",
    "INCOME",
    "SCHOLARSHIP",
    "BANK",
  ];

  return (
    <div className="space-y-6">
      {/* Official Mock NSP Disclosure Banner */}
      <GlassCard className="p-4 bg-gradient-to-r from-blue-900/10 to-indigo-900/10 border-blue-200 dark:border-blue-900/50 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold tracking-wider uppercase text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Mock NSP Application Preview
          </span>
          <span className="text-[10px] font-semibold text-slate-500">Demo Environment</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Scheme Setu AI is an independent application assistant and is <strong>not affiliated with the National Scholarship Portal</strong>.
        </p>
      </GlassCard>

      {/* Completion Header & Progress */}
      <GlassCard variant="elevated" className="p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {progress.percentage === 100 ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              )}
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                {progress.percentage === 100 ? "Application Ready" : "Application Almost Ready"}
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              {progress.percentage === 100
                ? "100% complete. All required fields automatically mapped and ready for review."
                : `${progress.completedCount} of ${progress.totalCount} required fields completed (${progress.missingFields.length} missing).`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onRegenerate} className="text-xs gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Regenerate Form
            </Button>

            <Link href="/app/review">
              <Button
                size="sm"
                disabled={progress.percentage < 100}
                className="text-xs gap-1.5 shadow-md shadow-blue-600/20"
              >
                Review Application <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </GlassCard>

      {/* Form Sections */}
      <div className="space-y-6">
        {sections.map((sec) => {
          const secFields = fields.filter((f) => f.section === sec);
          if (secFields.length === 0) return null;

          return (
            <div key={sec} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 flex items-center gap-2">
                <FileCheck2 className="w-3.5 h-3.5 text-blue-500" />
                <span>{SECTION_TITLES[sec]}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {secFields.map((field) => {
                  const globalIdx = fields.findIndex((f) => f.id === field.id);
                  const isFilled = !isAnimating || globalIdx < filledIndex;

                  return (
                    <AutoFillField
                      key={field.id}
                      field={field}
                      isFilledInAnimation={isFilled}
                      onEdit={onEditField}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Footer Actions */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>All mapped data is prepared locally for student review before final approval.</span>
        </div>

        <Link href="/app/review">
          <Button
            size="lg"
            disabled={progress.percentage < 100}
            className="gap-2 text-xs sm:text-sm shadow-md shadow-blue-600/20"
          >
            Continue to Final Review <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
