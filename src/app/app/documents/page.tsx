"use client";

import React, { useState, useMemo } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import { documentsService } from "@/services/documents.service";
import { DOCUMENT_REQUIREMENTS } from "@/lib/documents/documentRequirements";
import { calculateDocumentProgress } from "@/lib/documents/validation";
import { DocumentProgressSummary } from "@/components/documents/DocumentProgressSummary";
import { DocumentCard } from "@/components/documents/DocumentCard";
import { DocumentPreviewDialog } from "@/components/documents/DocumentPreviewDialog";
import { DocumentType, StudentDocument } from "@/types";
import { Button } from "@/components/ui/button";
import { ArrowRight, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function DocumentsPage() {
  const { documents, selectedScholarship, addDocument, updateDocument, removeDocument } = useApplication();
  const [selectedPreviewDoc, setSelectedPreviewDoc] = useState<StudentDocument | null>(null);

  // Compute live progress out of required documents
  const progress = useMemo(() => calculateDocumentProgress(documents), [documents]);

  const handleUpload = async (
    file: File,
    docType: DocumentType,
    existingDocId?: string
  ): Promise<string | undefined> => {
    const res = await documentsService.uploadDocument(file, docType, existingDocId);

    if (!res.success || !res.document) {
      return res.validationError || "Upload failed.";
    }

    if (existingDocId) {
      updateDocument(existingDocId, res.document);
    } else {
      // If a document for this type already exists in context, update its slot
      const existingInContext = documents.find((d) => d.type === docType);
      if (existingInContext) {
        updateDocument(existingInContext.id, res.document);
      } else {
        addDocument(res.document);
      }
    }

    return undefined;
  };

  const handleRemove = async (docId: string) => {
    await documentsService.removeDocument(docId);
    removeDocument(docId);
    if (selectedPreviewDoc?.id === docId) {
      setSelectedPreviewDoc(null);
    }
  };

  const handlePreview = (doc: StudentDocument) => {
    setSelectedPreviewDoc(doc);
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-5xl mx-auto py-2 space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Your documents
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-2xl mt-1">
              Upload the documents needed to prepare your scholarship application. You&apos;ll review extracted information before anything is used.
            </p>
          </div>

          {/* Document Progress Summary Header */}
          <DocumentProgressSummary progress={progress} selectedScholarship={selectedScholarship} />

          {/* Grid of Document Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DOCUMENT_REQUIREMENTS.map((req) => {
              const doc = documents.find((d) => d.type === req.type);
              return (
                <DocumentCard
                  key={req.type}
                  type={req.type}
                  document={doc}
                  onUpload={handleUpload}
                  onPreview={handlePreview}
                  onRemove={handleRemove}
                />
              );
            })}
          </div>

          {/* Bottom Action & Verification Transition Bar */}
          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                All documents are kept strictly in-memory during this browser session.
              </span>
            </div>

            {progress.isComplete ? (
              <Link href="/app/documents/verify">
                <Button size="lg" className="gap-2 shadow-lg shadow-blue-600/20 text-xs sm:text-sm">
                  Continue to Verification <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <div className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" /> Upload all required documents to continue
                </div>
                <Button size="lg" disabled className="gap-2 text-xs sm:text-sm">
                  Continue to Verification <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Document Preview Dialog */}
          <DocumentPreviewDialog
            document={selectedPreviewDoc}
            isOpen={!!selectedPreviewDoc}
            onClose={() => setSelectedPreviewDoc(null)}
            onRemove={(doc) => handleRemove(doc.id)}
          />
        </div>
      </PageTransition>
    </AppShell>
  );
}
