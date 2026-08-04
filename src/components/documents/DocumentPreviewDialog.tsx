"use client";

import React from "react";
import { StudentDocument } from "@/types";
import { getDocumentRequirement } from "@/lib/documents/documentRequirements";
import { X, FileText, Image as ImageIcon, Trash2, RefreshCw, Download } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";

interface DocumentPreviewDialogProps {
  document: StudentDocument | null;
  isOpen: boolean;
  onClose: () => void;
  onReplace?: (doc: StudentDocument) => void;
  onRemove?: (doc: StudentDocument) => void;
}

export function DocumentPreviewDialog({
  document,
  isOpen,
  onClose,
  onReplace,
  onRemove,
}: DocumentPreviewDialogProps) {
  if (!isOpen || !document) return null;

  const req = getDocumentRequirement(document.type);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} bytes`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const isImage =
    document.mimeType.startsWith("image/") ||
    document.fileName.endsWith(".jpg") ||
    document.fileName.endsWith(".jpeg") ||
    document.fileName.endsWith(".png");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Dialog Surface */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-950 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Dialog Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              {isImage ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {req.label}
                </h3>
                <StatusBadge status={document.status} className="text-[10px] py-0 px-2" />
              </div>
              <span className="text-xs text-slate-500 truncate max-w-xs block">
                {document.fileName} • {formatSize(document.size)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
            aria-label="Close preview dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dialog Content Preview Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col items-center justify-center min-h-[250px]">
          {document.previewUrl ? (
            isImage ? (
              // Image Preview
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-md max-h-[400px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={document.previewUrl}
                  alt={document.fileName}
                  className="max-h-[380px] w-auto object-contain rounded-2xl"
                />
              </div>
            ) : (
              // PDF Embedded Viewer
              <div className="w-full h-[380px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                <iframe
                  src={document.previewUrl}
                  title={document.fileName}
                  className="w-full h-full border-0"
                />
              </div>
            )
          ) : (
            <div className="text-center p-8 text-slate-400 space-y-2">
              <FileText className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
              <p className="text-xs">Preview unavailable for this session file.</p>
            </div>
          )}
        </div>

        {/* Dialog Actions Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-950">
          <div className="flex items-center gap-2">
            {onRemove && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  onRemove(document);
                  onClose();
                }}
                className="gap-1.5 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </Button>
            )}
            {onReplace && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onReplace(document);
                  onClose();
                }}
                className="gap-1.5 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Replace
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {document.previewUrl && (
              <a
                href={document.previewUrl}
                download={document.fileName}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </a>
            )}
            <Button size="sm" onClick={onClose} className="text-xs px-4">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
