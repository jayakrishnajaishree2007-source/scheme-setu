"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import { eligibilityService } from "@/services/eligibility.service";
import { ScholarshipEligibilityResult, Scholarship } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { ScholarshipCard } from "@/components/eligibility/ScholarshipCard";
import {
  Award,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";

export default function EligibilityPage() {
  const {
    studentProfile,
    selectedScholarship,
    selectScholarship,
    setEligibilityResults,
  } = useApplication();

  const [results, setResults] = useState<ScholarshipEligibilityResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showIneligible, setShowIneligible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    eligibilityService
      .checkEligibility(studentProfile)
      .then((res) => {
        if (isMounted) {
          setResults(res);
          setEligibilityResults(res);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [studentProfile, setEligibilityResults]);

  const eligibleMatches = results.filter((r) => r.overallStatus === "ELIGIBLE");
  const possibleMatches = results.filter((r) => r.overallStatus === "POSSIBLY_ELIGIBLE");
  const ineligibleMatches = results.filter((r) => r.overallStatus === "NOT_ELIGIBLE");

  const primaryRecommendation = eligibleMatches.length > 0 ? eligibleMatches[0] : null;
  const secondaryEligible = eligibleMatches.slice(1);

  const handleSelectScholarship = (sc: Scholarship) => {
    selectScholarship(sc);
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-4xl mx-auto py-4 space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
                <Award className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Scholarships for you
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-2xl mt-1">
              Based on the information you&apos;ve confirmed, Scheme Setu AI checked available scholarship criteria.
            </p>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <GlassCard className="p-8 text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Evaluating scholarship criteria...
              </p>
            </GlassCard>
          ) : results.length === 0 ? (
            /* Empty Knowledge Base State */
            <GlassCard className="p-8 text-center space-y-3">
              <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                No verified scholarship rules are currently loaded.
              </h3>
            </GlassCard>
          ) : (
            <div className="space-y-8">
              {/* SECTION 1: Top Recommended Match */}
              {primaryRecommendation && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                      Recommended for you
                    </h2>
                  </div>
                  <ScholarshipCard
                    result={primaryRecommendation}
                    isPrimaryRecommendation={true}
                    isSelected={selectedScholarship?.id === primaryRecommendation.scholarship.id}
                    onSelect={() => handleSelectScholarship(primaryRecommendation.scholarship)}
                  />
                </div>
              )}

              {/* Other Eligible Matches */}
              {secondaryEligible.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Other Eligible Scholarships ({secondaryEligible.length})
                  </h3>
                  <div className="space-y-4">
                    {secondaryEligible.map((res) => (
                      <ScholarshipCard
                        key={res.scholarship.id}
                        result={res}
                        isSelected={selectedScholarship?.id === res.scholarship.id}
                        onSelect={() => handleSelectScholarship(res.scholarship)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 2: Needs More Information (Possibly Eligible) */}
              {possibleMatches.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Need more information ({possibleMatches.length})
                    </h2>
                  </div>
                  <div className="space-y-4">
                    {possibleMatches.map((res) => (
                      <ScholarshipCard
                        key={res.scholarship.id}
                        result={res}
                        isSelected={selectedScholarship?.id === res.scholarship.id}
                        onSelect={() => handleSelectScholarship(res.scholarship)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3: Not Eligible Accordion */}
              {ineligibleMatches.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setShowIneligible(!showIneligible)}
                    className="flex items-center justify-between w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                  >
                    <span>Other scholarships checked ({ineligibleMatches.length})</span>
                    {showIneligible ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {showIneligible && (
                    <div className="space-y-4 pt-3">
                      {ineligibleMatches.map((res) => (
                        <ScholarshipCard
                          key={res.scholarship.id}
                          result={res}
                          isSelected={selectedScholarship?.id === res.scholarship.id}
                          onSelect={() => handleSelectScholarship(res.scholarship)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Navigation CTA */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    {selectedScholarship
                      ? `Selected: ${selectedScholarship.name}`
                      : "Select a scholarship to prepare your application draft."}
                  </span>
                </div>

                <Link href="/app/autofill">
                  <Button
                    size="lg"
                    disabled={!selectedScholarship}
                    className="gap-2 text-xs sm:text-sm shadow-md shadow-purple-600/20"
                  >
                    Continue to Application <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </PageTransition>
    </AppShell>
  );
}
