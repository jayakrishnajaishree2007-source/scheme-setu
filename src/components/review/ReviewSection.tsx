"use client";

import React from "react";
import { ApplicationField, ApplicationFieldSection } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { CheckCircle2, FileText, User, Edit2, AlertCircle } from "lucide-react";
import Link from "next/link";

interface ReviewSectionProps {
  section: ApplicationFieldSection;
  title: string;
  fields: ApplicationField[];
  editHref: string;
}

export function ReviewSection({
  title,
  fields,
  editHref,
}: ReviewSectionProps) {
  if (fields.length === 0) return null;

  return (
    <GlassCard variant="default" className="p-5 space-y-4 border-slate-200/80 dark:border-slate-800">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
          {title}
        </h3>
        <Link
          href={editHref}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
        >
          <Edit2 className="w-3 h-3" /> Edit Section
        </Link>
      </div>

      {/* Field Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {fields.map((field) => {
          const isMissing = field.status === "MISSING" || !field.value;
          return (
            <div
              key={field.id}
              className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {field.label}
                </span>

                {!isMissing && (
                  <span className="text-[9px] font-medium text-slate-500 flex items-center gap-1">
                    {field.source === "VERIFIED_DOCUMENT" ? (
                      <FileText className="w-2.5 h-2.5 text-emerald-500" />
                    ) : (
                      <User className="w-2.5 h-2.5 text-blue-500" />
                    )}
                    <span>{field.sourceLabel || "Profile"}</span>
                  </span>
                )}
              </div>

              {isMissing ? (
                <div className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 font-semibold pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Needs attention</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100 pt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">{field.value}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
