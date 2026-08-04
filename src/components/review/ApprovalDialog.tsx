"use client";

import React from "react";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { ShieldCheck, AlertCircle, X } from "lucide-react";

interface ApprovalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  scholarshipName?: string;
}

export function ApprovalDialog({
  open,
  onOpenChange,
  onConfirm,
  scholarshipName,
}: ApprovalDialogProps) {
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
            <ShieldCheck className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Approve application?
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            You&apos;ve reviewed the application information prepared by Scheme Setu AI.
          </p>
        </div>

        {/* Official Disclosure */}
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-200 space-y-1">
          <span className="font-bold flex items-center gap-1">
            <AlertCircle className="w-4 h-4 text-amber-600" /> Mock Demonstration Disclosure
          </span>
          <p>
            This is a <strong>mock submission for demonstration purposes</strong>. No application will be sent to the National Scholarship Portal.
          </p>
        </div>

        {scholarshipName && (
          <div className="text-xs text-slate-600 dark:text-slate-400 pt-1">
            Target Scheme: <strong className="text-slate-900 dark:text-slate-100">{scholarshipName}</strong>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" onClick={onConfirm} className="text-xs shadow-md shadow-blue-600/20">
            Approve &amp; Continue
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
