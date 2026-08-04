"use client";

import React from "react";
import { TrackingStage } from "@/lib/tracking/mockTracking";
import { GlassCard } from "@/components/GlassCard";
import { CheckCircle2, Clock, CircleDot } from "lucide-react";

interface TrackingTimelineProps {
  stages: TrackingStage[];
}

export function TrackingTimeline({ stages }: TrackingTimelineProps) {
  return (
    <GlassCard variant="default" className="p-6 space-y-6 border-slate-200/80 dark:border-slate-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
          Mock Lifecycle Timeline
        </h3>
        <span className="text-xs text-slate-500">
          {stages.filter((s) => s.status === "COMPLETED").length} of {stages.length} Stages Completed
        </span>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {stages.map((stage) => {
          const isCompleted = stage.status === "COMPLETED";
          const isCurrent = stage.status === "CURRENT";

          return (
            <div key={stage.id} className="relative flex items-start gap-4 group">
              {/* Timeline Icon Node */}
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                  isCompleted
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                    : isCurrent
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 ring-4 ring-blue-100 dark:ring-blue-950/60 animate-pulse"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : isCurrent ? (
                  <CircleDot className="w-3.5 h-3.5" />
                ) : (
                  <Clock className="w-3 h-3" />
                )}
              </div>

              {/* Stage Detail Card */}
              <div
                className={`flex-1 p-4 rounded-2xl border transition-all ${
                  isCompleted
                    ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/40 text-slate-800 dark:text-slate-200"
                    : isCurrent
                    ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60 shadow-sm text-slate-900 dark:text-slate-100"
                    : "bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800 text-slate-400 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold">{stage.title}</h4>
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      isCompleted
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                        : isCurrent
                        ? "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    {isCompleted ? "Completed" : isCurrent ? "In Progress — Demo Status" : "Pending"}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {stage.description}
                </p>

                {stage.completedAt && (
                  <span className="text-[10px] text-slate-400 mt-2 block">
                    Completed: {new Date(stage.completedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
