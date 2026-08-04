"use client";

import React, { useState, useMemo, useEffect } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import { calculateDocumentProgress } from "@/lib/documents/validation";
import { getDocumentRequirement } from "@/lib/documents/documentRequirements";
import { fileRegistry } from "@/lib/documents/fileRegistry";
import { ocrService } from "@/services/ocr/ocr.service";
import { GlassCard } from "@/components/GlassCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { ExtractedFieldReview } from "@/components/documents/ExtractedFieldReview";
import { StudentDocument, ExtractedField } from "@/types";
import {
  FileCheck2,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  RefreshCw,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function VerificationPage() {
  const {
    documents,
    studentProfile,
    updateStudentProfile,
    updateDocument,
    setApplicationStatus,
  } = useApplication();

  const progress = useMemo(() => calculateDocumentProgress(documents), [documents]);

  const [processingDocIds, setProcessingDocIds] = useState<Set<string>>(new Set());
  const [ocrErrors, setOcrErrors] = useState<Record<string, string>>({});
  const [reviewedFieldKeys, setReviewedFieldKeys] = useState<Record<string, Set<string>>>({});

  // Route guard: update status to VERIFYING_DOCUMENTS
  useEffect(() => {
    if (progress.isComplete) {
      setApplicationStatus("VERIFYING_DOCUMENTS");
    }
  }, [progress.isComplete, setApplicationStatus]);

  // Handle document OCR extraction
  const handleExtractDocument = async (doc: StudentDocument) => {
    setOcrErrors((prev) => ({ ...prev, [doc.id]: "" }));
    setProcessingDocIds((prev) => new Set(prev).add(doc.id));

    // Update status to PROCESSING
    updateDocument(doc.id, { status: "PROCESSING" });

    try {
      // Fetch raw file from session FileRegistry
      const file = fileRegistry.getFile(doc.id);

      let result;
      if (!file) {
        // If local file object is not in memory for this session, fallback to OCR service check
        result = await ocrService.extractDocument({
          documentId: doc.id,
          documentType: doc.type,
        });
      } else {
        // In real execution, POST FormData to /api/ocr/extract endpoint
        const formData = new FormData();
        formData.append("file", file);
        formData.append("documentId", doc.id);
        formData.append("documentType", doc.type);

        const res = await fetch("/api/ocr/extract", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          result = {
            documentId: doc.id,
            documentType: doc.type,
            fields: [],
            status: "FAILED" as const,
            error: errData.error || `Server returned HTTP ${res.status}`,
            extractedAt: new Date().toISOString(),
          };
        } else {
          result = await res.json();
        }
      }

      if (result.status === "FAILED") {
        setOcrErrors((prev) => ({
          ...prev,
          [doc.id]: result.error || "OCR processing failed.",
        }));
        updateDocument(doc.id, { status: "FAILED" });
      } else {
        updateDocument(doc.id, {
          status: "NEEDS_REVIEW",
          extractedFields: result.fields || [],
          ocrConfidence: result.overallConfidence
            ? Math.round(result.overallConfidence * 100)
            : undefined,
        });
      }
    } catch {
      setOcrErrors((prev) => ({
        ...prev,
        [doc.id]: "We couldn't read this document clearly. Try uploading a clearer scan or photo.",
      }));
      updateDocument(doc.id, { status: "FAILED" });
    } finally {
      setProcessingDocIds((prev) => {
        const next = new Set(prev);
        next.delete(doc.id);
        return next;
      });
    }
  };

  // Handle Batch Processing
  const handleProcessAll = async () => {
    for (const doc of documents) {
      if (doc.status !== "VERIFIED" && doc.type !== "PASSPORT_PHOTO") {
        await handleExtractDocument(doc);
      }
    }
  };

  // Map extracted field acceptance to StudentProfile updates
  const applyFieldToProfile = (key: string, value: string) => {
    switch (key) {
      case "fullName":
      case "accountHolderName":
      case "applicantName":
      case "studentName":
        updateStudentProfile({ personal: { fullName: value } });
        break;
      case "dateOfBirth":
        updateStudentProfile({ personal: { dateOfBirth: value } });
        break;
      case "gender":
        if (value.toLowerCase().includes("male") && !value.toLowerCase().includes("female")) {
          updateStudentProfile({ personal: { gender: "MALE" } });
        } else if (value.toLowerCase().includes("female")) {
          updateStudentProfile({ personal: { gender: "FEMALE" } });
        }
        break;
      case "category":
        updateStudentProfile({ personal: { category: value as never } });
        break;
      case "institutionName":
        updateStudentProfile({ academic: { institutionName: value } });
        break;
      case "courseName":
        updateStudentProfile({ academic: { courseName: value } });
        break;
      case "previousPercentage": {
        const num = parseFloat(value.replace(/[^\d.]/g, ""));
        if (!isNaN(num)) updateStudentProfile({ academic: { previousPercentage: num } });
        break;
      }
      case "annualFamilyIncome": {
        const num = parseFloat(value.replace(/[^\d.]/g, ""));
        if (!isNaN(num)) updateStudentProfile({ income: { annualFamilyIncome: num } });
        break;
      }
      case "state":
        updateStudentProfile({ address: { state: value } });
        break;
      case "district":
        updateStudentProfile({ address: { district: value } });
        break;
      case "pincode":
        updateStudentProfile({ address: { pincode: value } });
        break;
    }
  };

  const markFieldReviewed = (docId: string, fieldKey: string, doc: StudentDocument) => {
    const docReviewed = new Set(reviewedFieldKeys[docId] || []);
    docReviewed.add(fieldKey);
    setReviewedFieldKeys((prev) => ({ ...prev, [docId]: docReviewed }));

    // Check if all fields for this document have been reviewed
    const totalFields = doc.extractedFields.length;
    if (totalFields > 0 && docReviewed.size >= totalFields) {
      updateDocument(docId, {
        status: "VERIFIED",
        verificationStatus: "VERIFIED",
      });
    }
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-4xl mx-auto py-4 space-y-6">
          {/* Back Navigation */}
          <Link
            href="/app/documents"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Document Locker
          </Link>

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                  Verify your information
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-2xl mt-1">
                Scheme Setu AI extracts information from your documents for your review. Confirm each detail before it updates your official application draft.
              </p>
            </div>

            {progress.isComplete && (
              <Button
                onClick={handleProcessAll}
                className="gap-2 text-xs shrink-0 shadow-md shadow-blue-600/20"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Process All Documents
              </Button>
            )}
          </div>

          {/* Route Guard: Incomplete Documents Warning */}
          {!progress.isComplete ? (
            <GlassCard variant="elevated" className="p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Required documents missing
              </h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                You must upload all required documents in the Document Locker before proceeding to document verification and data extraction.
              </p>
              <div className="pt-2">
                <Link href="/app/documents">
                  <Button size="sm" className="gap-2 text-xs">
                    <ArrowLeft className="w-3.5 h-3.5" /> Return to Documents ({progress.uploaded}/6 uploaded)
                  </Button>
                </Link>
              </div>
            </GlassCard>
          ) : (
            /* Uploaded Document Extraction & Verification Cards */
            <div className="space-y-6">
              {documents.map((doc) => {
                const req = getDocumentRequirement(doc.type);
                const isProcessing = processingDocIds.has(doc.id);
                const err = ocrErrors[doc.id];
                const docReviewedSet = reviewedFieldKeys[doc.id] || new Set();

                return (
                  <GlassCard key={doc.id} variant="elevated" className="p-5 space-y-4">
                    {/* Document Header */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                          <FileCheck2 className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {req.label}
                            </h3>
                            <StatusBadge status={doc.status} className="text-[10px] py-0.5" />
                          </div>
                          <span className="text-xs text-slate-500 truncate max-w-xs block">
                            {doc.fileName}
                          </span>
                        </div>
                      </div>

                      {/* Action Triggers */}
                      <div>
                        {doc.type === "PASSPORT_PHOTO" ? (
                          <span className="text-xs font-semibold text-slate-400 italic">
                            Photo attachment (no text extraction needed)
                          </span>
                        ) : doc.status === "VERIFIED" ? (
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Document Verified
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant={doc.status === "NEEDS_REVIEW" ? "outline" : "default"}
                            disabled={isProcessing}
                            onClick={() => handleExtractDocument(doc)}
                            className="gap-1.5 text-xs"
                          >
                            {isProcessing ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Processing...
                              </>
                            ) : doc.status === "NEEDS_REVIEW" ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5" /> Re-extract
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-white" /> Extract Information
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Extraction Error Notice */}
                    {err && (
                      <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>{err}</span>
                      </div>
                    )}

                    {/* Extracted Fields Human Verification List */}
                    {doc.extractedFields.length > 0 && (
                      <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
                          <span>Extracted Fields ({doc.extractedFields.length})</span>
                          <span>
                            Reviewed: {docReviewedSet.size} / {doc.extractedFields.length}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {doc.extractedFields.map((field: ExtractedField) => (
                            <ExtractedFieldReview
                              key={field.key}
                              field={field}
                              profile={studentProfile}
                              isReviewed={docReviewedSet.has(field.key)}
                              onAccept={(key, val) => {
                                applyFieldToProfile(key, val);
                                markFieldReviewed(doc.id, key, doc);
                              }}
                              onKeepProfile={(key) => {
                                markFieldReviewed(doc.id, key, doc);
                              }}
                              onEdit={(key, val) => {
                                applyFieldToProfile(key, val);
                                markFieldReviewed(doc.id, key, doc);
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </GlassCard>
                );
              })}

              {/* Bottom Navigation CTA */}
              <div className="pt-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Only confirmed document details are applied to your application draft.</span>
                </div>

                <Link href="/app/eligibility">
                  <Button size="lg" className="gap-2 text-xs sm:text-sm shadow-md shadow-blue-600/20">
                    Continue to Eligibility Check <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </PageTransition>
    </AppShell>
  );
}
