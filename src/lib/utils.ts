import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(d: string | Date) {
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return String(d);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function classFromStatus(status: string) {
  const s = status.toLowerCase();
  if (s.includes("approved") || s.includes("credited") || s.includes("verified") || s.includes("resolved") || s.includes("eligible")) {
    return "nsp-status nsp-status-success";
  }
  if (s.includes("rejected") || s.includes("expired") || s.includes("not eligible")) {
    return "nsp-status nsp-status-error";
  }
  if (s.includes("pending") || s.includes("in progress") || s.includes("defective")) {
    return "nsp-status nsp-status-pending";
  }
  if (s.includes("submitted") || s.includes("verification") || s.includes("processing") || s.includes("assigned") || s.includes("review")) {
    return "nsp-status nsp-status-progress";
  }
  if (s.includes("closed")) {
    return "nsp-status nsp-status-error";
  }
  return "nsp-status nsp-status-neutral";
}
