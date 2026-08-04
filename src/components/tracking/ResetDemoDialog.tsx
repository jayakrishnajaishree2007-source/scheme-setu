"use client";

import React from "react";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertTriangle, X } from "lucide-react";

interface ResetDemoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmReset: () => void;
}

export function ResetDemoDialog({
  open,
  onOpenChange,
  onConfirmReset,
}: ResetDemoDialogProps) {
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
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <RefreshCw className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Start a new demo?
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            This will clear the current Scheme Setu AI demo session and reset all student profile data, uploaded documents, and mock application state.
          </p>
        </div>

        {/* Warning Alert */}
        <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>Current in-memory application data will be permanently cleared from this browser session.</span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" variant="destructive" onClick={onConfirmReset} className="text-xs">
            Start New Demo
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
