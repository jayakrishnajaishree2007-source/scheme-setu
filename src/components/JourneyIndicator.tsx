"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";

interface Step {
  id: string;
  label: string;
  href: string;
}

const STEPS: Step[] = [
  { id: "profile", label: "Profile", href: "/app" },
  { id: "documents", label: "Documents", href: "/app/documents" },
  { id: "eligibility", label: "Eligibility", href: "/app/eligibility" },
  { id: "autofill", label: "Autofill", href: "/app/autofill" },
  { id: "review", label: "Review", href: "/app/review" },
  { id: "submission", label: "Submitted", href: "/app/submission" },
  { id: "tracking", label: "Tracking", href: "/app/tracking" },
];

export function JourneyIndicator() {
  const pathname = usePathname();

  const getStepIndex = (path: string) => {
    if (path === "/app") return 0;
    if (path.startsWith("/app/documents")) return 1;
    if (path.startsWith("/app/eligibility")) return 2;
    if (path.startsWith("/app/autofill")) return 3;
    if (path.startsWith("/app/review")) return 4;
    if (path.startsWith("/app/submission")) return 5;
    if (path.startsWith("/app/tracking")) return 6;
    return 0;
  };

  const activeIdx = getStepIndex(pathname);

  return (
    <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-[11px]">
      {STEPS.map((step, idx) => {
        const isDone = idx < activeIdx;
        const isCurrent = idx === activeIdx;

        return (
          <React.Fragment key={step.id}>
            <Link
              href={step.href}
              className={`flex items-center gap-1 font-medium transition-colors ${
                isCurrent
                  ? "text-blue-600 dark:text-blue-400 font-bold"
                  : isDone
                  ? "text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
            >
              {isDone ? (
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
              ) : isCurrent ? (
                <span className="w-3.5 h-3.5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold shrink-0">
                  {idx + 1}
                </span>
              ) : (
                <span className="w-3.5 h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[9px] shrink-0">
                  {idx + 1}
                </span>
              )}
              <span>{step.label}</span>
            </Link>

            {idx < STEPS.length - 1 && (
              <span className="text-slate-300 dark:text-slate-700 select-none">/</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
