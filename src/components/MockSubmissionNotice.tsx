import { AlertTriangle } from "lucide-react";

export function MockSubmissionNotice({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/60 shadow-xs ${className}`}
      role="note"
      aria-label="Mock Government Submission Notice"
    >
      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <div>
        <span className="font-semibold">Mock Government Submission</span> — This demonstration does
        not submit data to the National Scholarship Portal (NSP) or any government system.
      </div>
    </div>
  );
}
