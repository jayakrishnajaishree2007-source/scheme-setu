"use client";

import React from "react";
import { ChevronRight } from "lucide-react";

interface QuickRepliesProps {
  options: string[];
  onSelect: (option: string) => void;
  disabled?: boolean;
}

export function QuickReplies({ options, onSelect, disabled = false }: QuickRepliesProps) {
  if (!options || options.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-full mb-1">
        Quick Choice:
      </span>
      {options.map((option, idx) => (
        <button
          key={idx}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(option)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200/80 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <span>{option}</span>
          <ChevronRight className="w-3 h-3 text-blue-500" />
        </button>
      ))}
    </div>
  );
}
