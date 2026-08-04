"use client";

import React, { useEffect, useState, useMemo } from "react";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { useApplication } from "@/context/ApplicationContext";
import { mapStudentDataToApplicationFields } from "@/lib/application/fieldMapper";
import { UniversalProfilePanel } from "@/components/autofill/UniversalProfilePanel";
import { ApplicationFormPreview } from "@/components/autofill/ApplicationFormPreview";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { ApplicationField } from "@/types";
import { Sparkles, Award, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function AutoFillPage() {
  const {
    studentProfile,
    documents,
    selectedScholarship,
    setApplicationStatus,
    setFormFields,
  } = useApplication();

  const mappedFields = useMemo(
    () => mapStudentDataToApplicationFields(studentProfile, documents, selectedScholarship),
    [studentProfile, documents, selectedScholarship]
  );

  const [editedFieldsMap, setEditedFieldsMap] = useState<Record<string, ApplicationField>>({});
  const [regenKey, setRegenKey] = useState(0);

  // Sync application status
  useEffect(() => {
    setApplicationStatus("PREPARING_FORM");
  }, [setApplicationStatus]);

  // Compute active fields by combining mapped fields with any user inline edits
  const activeFields = useMemo(() => {
    return mappedFields.map((f) => editedFieldsMap[f.id] || f);
  }, [mappedFields, editedFieldsMap]);

  // Sync active fields to ApplicationContext
  useEffect(() => {
    setFormFields(activeFields);
  }, [activeFields, setFormFields]);

  const handleRegenerate = () => {
    setEditedFieldsMap({});
    setRegenKey((prev) => prev + 1);
  };

  const handleEditField = (fieldId: string, newValue: string) => {
    const originalField = mappedFields.find((f) => f.id === fieldId);
    if (!originalField) return;

    const updatedField: ApplicationField = {
      ...originalField,
      value: newValue,
      status: newValue ? "CONFIRMED" : "MISSING",
      source: "STUDENT_REVIEW",
      sourceLabel: "Student Review Edit",
    };

    setEditedFieldsMap((prev) => ({
      ...prev,
      [fieldId]: updatedField,
    }));
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="max-w-6xl mx-auto py-4 space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                AI Auto Form Fill
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-normal leading-relaxed max-w-2xl mt-1">
              Scheme Setu AI maps your verified profile and document information directly into the mock NSP scholarship application form.
            </p>
          </div>

          {/* Route Guard: Missing Selected Scholarship */}
          {!selectedScholarship ? (
            <GlassCard variant="elevated" className="p-8 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <Award className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Select a scholarship first
              </h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                You must select your target scholarship scheme in the Eligibility Workspace before preparing your application draft.
              </p>
              <div className="pt-2">
                <Link href="/app/eligibility">
                  <Button size="sm" className="gap-2 text-xs">
                    <ArrowLeft className="w-3.5 h-3.5" /> Return to Eligibility <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </GlassCard>
          ) : (
            /* Split-Screen Hero UI Layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Universal Profile Summary (4 cols) */}
              <div className="lg:col-span-4">
                <UniversalProfilePanel
                  profile={studentProfile}
                  documents={documents}
                  scholarship={selectedScholarship}
                />
              </div>

              {/* Right Column: Mock NSP Application Form Preview (8 cols) */}
              <div className="lg:col-span-8">
                <ApplicationFormPreview
                  key={regenKey}
                  fields={activeFields}
                  onEditField={handleEditField}
                  onRegenerate={handleRegenerate}
                />
              </div>
            </div>
          )}
        </div>
      </PageTransition>
    </AppShell>
  );
}
