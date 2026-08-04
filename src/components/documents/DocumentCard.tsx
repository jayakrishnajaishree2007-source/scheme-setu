"use client";

import React, { useState } from "react";
import { StudentDocument, DocumentType } from "@/types";
import { getDocumentRequirement } from "@/lib/documents/documentRequirements";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { DocumentUploader } from "./DocumentUploader";
import { FileText, Eye, RefreshCw, Trash2, CheckCircle2, Shield } from "lucide-react";

interface DocumentCardProps {
  type: DocumentType;
  document?: StudentDocument;
  onUpload: (file: File, type: DocumentType, existingDocId?: string) => Promise<string | undefined>;
  onPreview: (document: StudentDocument) => void;
  onRemove: (docId: string) => void;
  disabled?: boolean;
}

export function DocumentCard({
  type,
  document,
  onUpload,
  onPreview,
  onRemove,
  disabled = false,
}: DocumentCardProps) {
  const req = getDocumentRequirement(type);
  const [isReplacing, setIsReplacing] = useState(false);
  const [uploadError, setUploadError] = useState<string | undefined>();
  const [isUploading, setIsUploading] = useState(false);

  const isUploaded = !!document && (document.status === "UPLOADED" || document.status === "VERIFIED");

  const handleFileSelect = async (file: File) => {
    setUploadError(undefined);
    setIsUploading(true);

    try {
      const errorMsg = await onUpload(file, type, document?.id);
      if (errorMsg) {
        setUploadError(errorMsg);
      } else {
        setIsReplacing(false);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <GlassCard variant="elevated" className="p-5 flex flex-col justify-between h-full relative overflow-hidden">
      <div>
        {/* Header Badges & Label */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                {req.label}
                {req.required && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50">
                    Required
                  </span>
                )}
              </h3>
              <span className="text-[11px] text-slate-500 line-clamp-1">{req.description}</span>
            </div>
          </div>

          <StatusBadge status={isUploaded ? "UPLOADED" : "NOT_UPLOADED"} className="text-[10px] shrink-0" />
        </div>

        {/* Uploaded Card State View vs Uploader Surface */}
        {isUploaded && !isReplacing ? (
          <div className="mt-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 truncate pr-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {document.fileName}
                </span>
              </div>
              <span className="text-[10px] text-slate-400 shrink-0">
                {formatSize(document.size)}
              </span>
            </div>

            {/* Special Privacy Indicator for Aadhaar & Bank Passbook */}
            {(type === "AADHAAR" || type === "BANK_PASSBOOK") && (
              <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                <Shield className="w-3 h-3 text-blue-500" />
                <span>Session-only local file. Content is not stored or logged.</span>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-3">
            <DocumentUploader
              onFileSelect={handleFileSelect}
              acceptedExtensions={req.acceptedExtensions}
              maxSizeMB={req.maxSizeMB}
              error={uploadError}
              disabled={disabled || isUploading}
              compact
            />
          </div>
        )}
      </div>

      {/* Card Action Controls Footer */}
      {isUploaded && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPreview(document)}
            className="gap-1.5 text-xs"
          >
            <Eye className="w-3.5 h-3.5 text-blue-500" /> Preview
          </Button>

          <div className="flex items-center gap-1.5">
            <Button
              variant="subtle"
              size="sm"
              onClick={() => setIsReplacing(!isReplacing)}
              className="gap-1 text-xs"
            >
              <RefreshCw className="w-3 h-3" /> {isReplacing ? "Cancel" : "Replace"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(document.id)}
              className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              title="Remove document"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
