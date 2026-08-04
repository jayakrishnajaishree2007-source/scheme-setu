"use client";

import React, { useState } from "react";
import { ScholarshipEligibilityResult } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { EligibilitySourceDialog } from "./EligibilitySourceDialog";
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  Award,
  Calendar,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ScholarshipCardProps {
  result: ScholarshipEligibilityResult;
  isSelected?: boolean;
  onSelect: () => void;
  isPrimaryRecommendation?: boolean;
}

export function ScholarshipCard({
  result,
  isSelected = false,
  onSelect,
  isPrimaryRecommendation = false,
}: ScholarshipCardProps) {
  const { scholarship, overallStatus, passedRules, failedRules, unknownRules } = result;
  const [sourceDialogOpen, setSourceDialogOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(isPrimaryRecommendation || isSelected);

  return (
    <>
      <GlassCard
        variant={isPrimaryRecommendation ? "elevated" : "default"}
        className={`p-5 space-y-4 relative overflow-hidden transition-all ${
          isSelected
            ? "border-2 border-blue-500/80 shadow-lg shadow-blue-500/10"
            : isPrimaryRecommendation
            ? "border border-blue-300 dark:border-blue-800"
            : ""
        }`}
      >
        {/* Top Header Badge */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {scholarship.provider}
            </span>
            {scholarship.isTestFixture && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                Demo Fixture
              </span>
            )}
          </div>

          {/* Overall Match Status Badge */}
          {overallStatus === "ELIGIBLE" ? (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Eligible Match
            </span>
          ) : overallStatus === "POSSIBLY_ELIGIBLE" ? (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Needs Information
            </span>
          ) : (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 text-rose-500" /> Not Eligible
            </span>
          )}
        </div>

        {/* Scholarship Name & Description */}
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
            {scholarship.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {scholarship.description}
          </p>
        </div>

        {/* Benefits & Deadlines Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3 h-3 text-purple-500" /> Verified Benefit
            </span>
            <p className="font-bold text-slate-800 dark:text-slate-200">{scholarship.benefit}</p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-blue-500" /> Application Deadline
            </span>
            <p className="font-bold text-slate-800 dark:text-slate-200">
              {scholarship.applicationDeadline}
            </p>
          </div>
        </div>

        {/* Expandable Criteria Details Accordion */}
        <div className="pt-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-between w-full text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 py-1 transition-colors"
          >
            <span>
              Confirmed Criteria ({result.confirmedCriteriaCount} / {result.totalCriteriaCount})
            </span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {isExpanded && (
            <div className="space-y-2 pt-2 text-xs">
              {/* Passed Rules */}
              {passedRules.map((rule) => (
                <div key={rule.ruleId} className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{rule.reason}</span>
                </div>
              ))}

              {/* Unknown Rules */}
              {unknownRules.map((rule) => (
                <div key={rule.ruleId} className="flex items-start gap-2 text-amber-700 dark:text-amber-300">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{rule.reason}</span>
                </div>
              ))}

              {/* Failed Rules */}
              {failedRules.map((rule) => (
                <div key={rule.ruleId} className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{rule.reason}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setSourceDialogOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" /> View eligibility source
          </button>

          <Button
            size="sm"
            variant={isSelected ? "outline" : "default"}
            disabled={overallStatus === "NOT_ELIGIBLE"}
            onClick={onSelect}
            className="text-xs gap-1.5 shadow-xs"
          >
            {isSelected ? (
              <>
                <Check className="w-3.5 h-3.5 text-blue-600" /> Scholarship Selected
              </>
            ) : (
              "Select Scholarship"
            )}
          </Button>
        </div>
      </GlassCard>

      <EligibilitySourceDialog
        open={sourceDialogOpen}
        onOpenChange={setSourceDialogOpen}
        scholarshipName={scholarship.name}
        source={scholarship.source}
        isTestFixture={scholarship.isTestFixture}
      />
    </>
  );
}
