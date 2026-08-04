"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import {
  generateMockReferenceNumber,
  MockSubmissionData,
} from "@/lib/submission/mockSubmission";
import { SubmissionProgress } from "@/components/submission/SubmissionProgress";
import { SubmissionSuccessCard } from "@/components/submission/SubmissionSuccessCard";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SubmissionPage() {
  const {
    applicationStatus,
    selectedScholarship,
    mockSubmissionData,
    setMockSubmissionData,
    setApplicationStatus,
  } = useApplication();

  const [isSubmittingAnimation, setIsSubmittingAnimation] = useState(
    applicationStatus === "APPROVED_BY_STUDENT" && !mockSubmissionData
  );

  const handleAnimationComplete = () => {
    const data: MockSubmissionData = {
      referenceNumber: generateMockReferenceNumber(),
      submittedAt: new Date().toISOString(),
      scholarshipId: selectedScholarship?.id || "mock-sch",
      scholarshipName: selectedScholarship?.name || "Target Scholarship Scheme",
    };

    setMockSubmissionData(data);
    setApplicationStatus("MOCK_SUBMITTED");
    setIsSubmittingAnimation(false);
  };

  const isApproved =
    applicationStatus === "APPROVED_BY_STUDENT" ||
    applicationStatus === "MOCK_SUBMITTING" ||
    applicationStatus === "MOCK_SUBMITTED";

  const isReadyForSubmission = !!selectedScholarship && isApproved;

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-4xl mx-auto py-8">
          {/* Direct Access Route Guard */}
          {!isReadyForSubmission && !mockSubmissionData ? (
            <GlassCard variant="elevated" className="p-8 text-center space-y-4 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Application isn&apos;t ready for submission
                </h1>
                <p className="text-xs text-slate-500">
                  You must explicitly approve your application draft in the Review Workspace before proceeding to mock submission.
                </p>
              </div>
              <div className="pt-2">
                <Link href="/app/review">
                  <Button size="sm" className="gap-2 text-xs">
                    <ArrowLeft className="w-3.5 h-3.5" /> Return to Review
                  </Button>
                </Link>
              </div>
            </GlassCard>
          ) : isSubmittingAnimation ? (
            /* Cinematic Submission Animation */
            <SubmissionProgress onComplete={handleAnimationComplete} />
          ) : mockSubmissionData ? (
            /* Success Receipt Display */
            <SubmissionSuccessCard data={mockSubmissionData} />
          ) : (
            <SubmissionProgress onComplete={handleAnimationComplete} />
          )}
        </div>
      </PageTransition>
    </AppShell>
  );
}
