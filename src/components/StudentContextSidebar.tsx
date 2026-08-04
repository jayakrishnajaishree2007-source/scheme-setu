"use client";

import { useApplication } from "@/context/ApplicationContext";
import { ProgressRing } from "./ProgressRing";
import { StatusBadge } from "./StatusBadge";
import { GlassCard } from "./GlassCard";
import {
  User,
  FileText,
  Award,
  FolderOpen,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

const journeySteps = [
  { id: "PROFILE", label: "Profile" },
  { id: "DOCUMENTS", label: "Documents" },
  { id: "ELIGIBILITY", label: "Eligibility" },
  { id: "APPLICATION", label: "Application" },
  { id: "REVIEW", label: "Review" },
];

export function StudentContextSidebar({ className = "" }: { className?: string }) {
  const {
    studentProfile,
    profileProgress,
    documents,
    selectedScholarship,
    eligibilityResults,
    applicationStatus,
    readiness,
  } = useApplication();

  const isProfileStarted = profileProgress.completedCount > 0;

  // Determine Eligibility display status for sidebar
  const getEligibilitySidebarStatus = () => {
    if (eligibilityResults.length === 0) return "Not checked";
    const hasEligible = eligibilityResults.some((r) => r.overallStatus === "ELIGIBLE");
    if (hasEligible) return "Matches found";
    const hasPossible = eligibilityResults.some((r) => r.overallStatus === "POSSIBLY_ELIGIBLE");
    if (hasPossible) return "Needs information";
    return "No confirmed match";
  };

  // Determine current active journey step
  const getCurrentJourneyStep = () => {
    if (applicationStatus === "APPROVED_BY_STUDENT" || applicationStatus === "MOCK_SUBMITTED") return 4;
    if (applicationStatus === "READY_FOR_REVIEW") return 3;
    if (eligibilityResults.length > 0 || selectedScholarship) return 2;
    if (documents.length > 0) return 1;
    return 0;
  };

  const currentStepIdx = getCurrentJourneyStep();
  const sidebarEligibilityStatus = getEligibilitySidebarStatus();

  return (
    <aside
      className={`w-full lg:w-80 flex flex-col gap-4 p-4 bg-slate-50/50 dark:bg-slate-950/50 border-l border-slate-200/80 dark:border-slate-800/80 overflow-y-auto ${className}`}
    >
      {/* Application Progress & Journey Stepper */}
      <GlassCard className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Application Context
            </span>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              Readiness Score
            </h3>
            <div className="mt-1">
              <StatusBadge status={applicationStatus} className="text-[10px] py-0.5" />
            </div>
          </div>
          <ProgressRing progress={readiness} size={50} strokeWidth={4} />
        </div>

        {/* Compact Journey Stepper */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 mb-1.5">
            <span>Journey Stage</span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">
              {journeySteps[currentStepIdx].label}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1">
            {journeySteps.map((s, idx) => (
              <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full h-1 rounded-full transition-colors ${
                    idx <= currentStepIdx
                      ? "bg-blue-600 dark:bg-blue-400"
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
                <span
                  className={`text-[9px] font-medium ${
                    idx === currentStepIdx
                      ? "text-blue-600 dark:text-blue-400 font-bold"
                      : "text-slate-400"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Live Student Profile Progress Section */}
      <GlassCard className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Student Profile
            </h4>
          </div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/50">
            {profileProgress.completedCount} / {profileProgress.totalCount} completed
          </span>
        </div>

        {isProfileStarted ? (
          <div className="space-y-1.5 text-xs">
            {studentProfile.personal.fullName && (
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Name</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                  {studentProfile.personal.fullName}
                </span>
              </div>
            )}
            {studentProfile.academic.currentEducationLevel && (
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Level</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                  {studentProfile.academic.currentEducationLevel}
                </span>
              </div>
            )}
            {studentProfile.academic.institutionName && (
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Institution</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                  {studentProfile.academic.institutionName}
                </span>
              </div>
            )}
            {studentProfile.address.state && (
              <div className="flex justify-between py-1">
                <span className="text-slate-500">State</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {studentProfile.address.state}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 text-xs text-slate-500 text-center">
            0 / 16 details completed. Answer questions in the chat to build your profile.
          </div>
        )}
      </GlassCard>

      {/* Documents Section */}
      <GlassCard className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Documents
            </h4>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {documents.length} uploaded
          </span>
        </div>

        {documents.length > 0 ? (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 text-xs"
              >
                <div className="flex items-center gap-2 truncate">
                  <FolderOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {doc.fileName}
                  </span>
                </div>
                <StatusBadge status={doc.status} className="text-[10px] py-0 px-1.5 shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 text-xs text-slate-500 text-center">
            0 uploaded
          </div>
        )}

        <Link
          href="/app/documents"
          className="inline-flex items-center justify-center gap-1 w-full text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline pt-0.5"
        >
          Document Locker <ChevronRight className="w-3 h-3" />
        </Link>
      </GlassCard>

      {/* Target Scholarship & Eligibility */}
      <GlassCard className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Scholarship
            </h4>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            {selectedScholarship ? "Selected" : "Not selected"}
          </span>
        </div>

        <div className="space-y-2">
          {selectedScholarship ? (
            <div className="p-2.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50">
              <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase">
                {selectedScholarship.provider}
              </span>
              <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {selectedScholarship.name}
              </h5>
            </div>
          ) : (
            <div className="p-2.5 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 text-xs text-slate-500 text-center">
              Current Scholarship: <span className="font-semibold text-slate-700 dark:text-slate-300">Not selected</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs py-1 border-t border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Eligibility Status</span>
            <span className="font-bold text-blue-600 dark:text-blue-400 text-[11px]">
              {sidebarEligibilityStatus}
            </span>
          </div>
        </div>
      </GlassCard>

      {/* Independent Assistance Disclosure */}
      <div className="mt-auto p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <span>
          Prepares scholarship application drafts for student review before mock submission.
        </span>
      </div>
    </aside>
  );
}
