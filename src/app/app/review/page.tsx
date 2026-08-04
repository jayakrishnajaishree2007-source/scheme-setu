"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import { calculateApplicationProgress } from "@/lib/application/fieldMapper";
import { ReviewSummaryHeader } from "@/components/review/ReviewSummaryHeader";
import { ReviewSection } from "@/components/review/ReviewSection";
import { ApprovalDialog } from "@/components/review/ApprovalDialog";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import {
  FileCheck2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FolderOpen,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function ReviewPage() {
  const router = useRouter();
  const {
    formFields,
    selectedScholarship,
    eligibilityResults,
    documents,
    setApplicationStatus,
  } = useApplication();

  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);

  const topEligibilityRes = eligibilityResults.find(
    (r) => r.scholarship.id === selectedScholarship?.id
  );

  const progress = calculateApplicationProgress(formFields);
  const isComplete = progress.percentage === 100 && !!selectedScholarship;

  const handleConfirmApproval = () => {
    setApplicationStatus("APPROVED_BY_STUDENT");
    setApprovalDialogOpen(false);
    router.push("/app/submission");
  };

  const personalFields = formFields.filter((f) => f.section === "PERSONAL");
  const academicFields = formFields.filter((f) => f.section === "ACADEMIC");
  const addressFields = formFields.filter((f) => f.section === "ADDRESS");
  const incomeFields = formFields.filter((f) => f.section === "INCOME");
  const scholarshipFields = formFields.filter((f) => f.section === "SCHOLARSHIP");
  const bankFields = formFields.filter((f) => f.section === "BANK");

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-5xl mx-auto py-4 space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Review your application
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-2xl mt-1">
              Check your information before approving this mock scholarship application draft.
            </p>
          </div>

          {/* Disclosure Banner */}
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

          {/* Application Summary Card */}
          <ReviewSummaryHeader
            scholarship={selectedScholarship}
            eligibilityResult={topEligibilityRes}
            documents={documents}
            isComplete={isComplete}
          />

          {/* Form Sections */}
          <div className="space-y-4">
            <ReviewSection section="PERSONAL" title="Personal Details" fields={personalFields} editHref="/app" />
            <ReviewSection section="ACADEMIC" title="Academic Details" fields={academicFields} editHref="/app" />
            <ReviewSection section="ADDRESS" title="Address Details" fields={addressFields} editHref="/app" />
            <ReviewSection section="INCOME" title="Family & Income Details" fields={incomeFields} editHref="/app" />
            <ReviewSection section="SCHOLARSHIP" title="Selected Scholarship Scheme" fields={scholarshipFields} editHref="/app/eligibility" />
            {bankFields.length > 0 && (
              <ReviewSection section="BANK" title="Bank Details for Direct Benefit Transfer" fields={bankFields} editHref="/app/autofill" />
            )}
          </div>

          {/* Document Verification Review */}
          <GlassCard variant="default" className="p-5 space-y-3 border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Scholarship Required Documents
              </h3>
              <span className="text-xs text-slate-500">
                {documents.filter((d) => d.status === "VERIFIED").length} Verified
              </span>
            </div>

            {documents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FolderOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {doc.fileName}
                      </span>
                    </div>
                    {doc.status === "VERIFIED" ? (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Verified
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-500" /> Needs Review
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 text-xs text-slate-500 text-center">
                No documents uploaded.
              </div>
            )}
          </GlassCard>

          {/* Bottom Readiness Action Card */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {isComplete
                  ? "Everything required for this demo application has been prepared."
                  : `${progress.missingFields.length} items need to be completed before approval.`}
              </span>
            </div>

            <Button
              size="lg"
              disabled={!isComplete}
              onClick={() => setApprovalDialogOpen(true)}
              className="gap-2 text-xs sm:text-sm shadow-md shadow-blue-600/20"
            >
              Approve Application <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <ApprovalDialog
            open={approvalDialogOpen}
            onOpenChange={setApprovalDialogOpen}
            onConfirm={handleConfirmApproval}
            scholarshipName={selectedScholarship?.name}
          />
        </div>
      </PageTransition>
    </AppShell>
  );
}
