"use client";

import React, { useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { ResetDemoDialog } from "./ResetDemoDialog";
import { Play, RefreshCw, FileText, CheckCircle2 } from "lucide-react";
import Link from "next/link";

interface DemoTrackingControlsProps {
  onAdvanceStage: () => void;
  onResetApplication: () => void;
  isFinished: boolean;
}

export function DemoTrackingControls({
  onAdvanceStage,
  onResetApplication,
  isFinished,
}: DemoTrackingControlsProps) {
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  return (
    <GlassCard variant="elevated" className="p-5 space-y-4 border-blue-200/80 dark:border-blue-900/50">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5 text-blue-500" /> Hackathon Demo Controls
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Advance stages to simulate the complete mock scholarship lifecycle.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isFinished ? (
            <Button
              size="sm"
              onClick={onAdvanceStage}
              className="text-xs gap-1.5 shadow-md shadow-blue-600/20"
            >
              <Play className="w-3.5 h-3.5" /> Simulate Next Stage
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Demo Complete
            </div>
          )}

          <Link href="/app/review">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <FileText className="w-3.5 h-3.5" /> View Application Draft
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setResetDialogOpen(true)}
            className="text-xs gap-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Start New Demo
          </Button>
        </div>
      </div>

      <ResetDemoDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        onConfirmReset={onResetApplication}
      />
    </GlassCard>
  );
}
