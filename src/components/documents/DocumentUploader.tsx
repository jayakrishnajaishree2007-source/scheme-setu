"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentUploaderProps {
  onFileSelect: (file: File) => void;
  acceptedExtensions?: string[];
  maxSizeMB?: number;
  error?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export function DocumentUploader({
  onFileSelect,
  acceptedExtensions = [".pdf", ".jpg", ".jpeg", ".png"],
  maxSizeMB = 5,
  error,
  disabled = false,
  compact = false,
  className = "",
}: DocumentUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
      // Reset input value so re-uploading same file triggers change
      e.target.value = "";
    }
  };

  return (
    <div className={cn("w-full flex flex-col gap-2", className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={cn(
          "w-full rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center text-center",
          compact ? "p-3" : "p-5 sm:p-6",
          isDragOver
            ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 ring-4 ring-blue-500/10"
            : "border-slate-200/90 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 hover:border-blue-400 dark:hover:border-blue-700 hover:bg-blue-50/20 dark:hover:bg-blue-950/20",
          error && "border-rose-400 dark:border-rose-800 bg-rose-50/20 dark:bg-rose-950/20",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={acceptedExtensions.join(",")}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />

        <div
          className={cn(
            "rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2",
            compact ? "w-8 h-8" : "w-10 h-10"
          )}
        >
          <UploadCloud className={compact ? "w-4 h-4" : "w-5 h-5"} />
        </div>

        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          <span className="text-blue-600 dark:text-blue-400 font-bold">Click to upload</span> or drag and drop
        </p>

        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
          {acceptedExtensions.join(", ").toUpperCase()} (Max {maxSizeMB} MB)
        </span>
      </div>

      {/* Inline Error Alert */}
      {error && (
        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[11px] font-medium border border-rose-200 dark:border-rose-900/50">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
