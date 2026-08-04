"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import { calculateTrackingProgress } from "@/lib/tracking/mockTracking";
import { TrackingSummary } from "@/components/tracking/TrackingSummary";
import { TrackingTimeline } from "@/components/tracking/TrackingTimeline";
import { DemoTrackingControls } from "@/components/tracking/DemoTrackingControls";
import { ResetDemoDialog } from "@/components/tracking/ResetDemoDialog";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Activity, Sparkles, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function TrackingPage() {
  const router = useRouter();
  const {
    mockSubmissionData,
    trackingStages,
    advanceTrackingStage,
    resetApplication,
  } = useApplication();

  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const progress = calculateTrackingProgress(trackingStages);

  const handleConfirmReset = () => {
    resetApplication();
    setResetDialogOpen(false);
    router.push("/");
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-4xl mx-auto py-4 space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Activity className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Application Tracking
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-2xl mt-1">
              Follow the demonstration lifecycle of your scholarship application.
            </p>
          </div>

          {/* Direct Access Route Guard */}
          {!mockSubmissionData ? (
            <GlassCard variant="elevated" className="p-8 text-center space-y-4 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  No application to track yet
                </h2>
                <p className="text-xs text-slate-500">
                  Complete the mock application process to view application tracking.
                </p>
              </div>
              <div className="pt-2">
                <Link href="/app/review">
                  <Button size="sm" className="gap-2 text-xs">
                    <ArrowLeft className="w-3.5 h-3.5" /> Return to Application <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </GlassCard>
          ) : (
            <div className="space-y-6">
              {/* Disclosure Banner */}
              <GlassCard className="p-4 bg-gradient-to-r from-blue-900/10 to-indigo-900/10 border-blue-200 dark:border-blue-900/50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold tracking-wider uppercase text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Mock Tracking
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">Demo Environment</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  This timeline is a demonstration and does <strong>not represent live NSP status</strong>.
                </p>
              </GlassCard>

              {/* Application Summary Card */}
              <TrackingSummary submissionData={mockSubmissionData} progress={progress} />

              {/* Hackathon Demo Progression Controls */}
              <DemoTrackingControls
                onAdvanceStage={advanceTrackingStage}
                onResetApplication={() => setResetDialogOpen(true)}
                isFinished={progress.isFinished}
              />

              {/* Final Release Milestone Banner */}
              {progress.isFinished && (
                <GlassCard variant="elevated" className="p-6 text-center space-y-3 bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-500/20">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                    Scholarship Journey Complete
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                    The demonstration application has completed its mock scholarship lifecycle — <strong>Demo Stage Completed</strong>.
                  </p>
                </GlassCard>
              )}

              {/* Vertical Timeline */}
              <TrackingTimeline stages={trackingStages} />

              <ResetDemoDialog
                open={resetDialogOpen}
                onOpenChange={setResetDialogOpen}
                onConfirmReset={handleConfirmReset}
              />
            </div>
          )}
        </div>
      </PageTransition>
    </AppShell>
  );
}
