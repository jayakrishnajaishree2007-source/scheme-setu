import { ApplicationStatus, DocumentStatus, EligibilityStatus } from "@/types";
import { cn } from "@/lib/utils";

type BadgeStatus = ApplicationStatus | DocumentStatus | EligibilityStatus | "neutral" | "info" | "success" | "warning" | "error" | "demo" | string;

export function StatusBadge({ status, className }: { status: BadgeStatus; className?: string }) {
  const getBadgeStyle = (s: BadgeStatus) => {
    switch (s) {
      case "VERIFIED":
      case "APPROVED_BY_STUDENT":
      case "MOCK_SUBMITTED":
      case "ELIGIBLE":
      case "success":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60";

      case "PROCESSING":
      case "MOCK_SUBMITTING":
      case "PREPARING_FORM":
      case "CHECKING_ELIGIBILITY":
      case "LIKELY_ELIGIBLE":
      case "UPLOADING":
      case "info":
        return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60";

      case "NEEDS_REVIEW":
      case "NEEDS_INFORMATION":
      case "COLLECTING_DOCUMENTS":
      case "COLLECTING_PROFILE":
      case "warning":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60";

      case "FAILED":
      case "NOT_ELIGIBLE":
      case "error":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60";

      case "demo":
        return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900/60";

      case "DRAFT":
      case "NOT_UPLOADED":
      case "neutral":
      default:
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    }
  };

  const formatText = (str: string) => {
    return str.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border shadow-2xs transition-colors",
        getBadgeStyle(status),
        className
      )}
    >
      {formatText(status)}
    </span>
  );
}
