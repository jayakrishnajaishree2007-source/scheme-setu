import { cn } from "@/lib/utils";
import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "default" | "elevated" | "subtle" | "interactive";
}

export function GlassCard({
  children,
  className,
  variant = "default",
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border transition-all duration-200",
        // Default variant
        variant === "default" &&
          "border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-xs",
        // Elevated variant
        variant === "elevated" &&
          "border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-lg dark:shadow-slate-950/50",
        // Subtle variant
        variant === "subtle" &&
          "border-slate-200/50 dark:border-slate-800/50 bg-slate-100/50 dark:bg-slate-900/40 backdrop-blur-md",
        // Interactive variant
        variant === "interactive" &&
          "border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 hover:-translate-y-0.5 cursor-pointer active:translate-y-0",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
