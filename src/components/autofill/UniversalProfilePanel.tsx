"use client";

import React from "react";
import { StudentProfile, StudentDocument, Scholarship } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { maskBankAccount } from "@/lib/documents/masking";
import { User, FileCheck, Award, ShieldAlert, CheckCircle2 } from "lucide-react";

interface UniversalProfilePanelProps {
  profile: StudentProfile;
  documents: StudentDocument[];
  scholarship?: Scholarship;
}

export function UniversalProfilePanel({
  profile,
  documents,
  scholarship,
}: UniversalProfilePanelProps) {
  const verifiedDocs = documents.filter((d) => d.status === "VERIFIED");

  return (
    <GlassCard variant="elevated" className="p-5 space-y-5 border-slate-200/80 dark:border-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Universal Student Profile
            </h3>
            <span className="text-[10px] text-slate-500">Confirmed Application Source Data</span>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Active Source
        </span>
      </div>

      {/* Profile Details Summary */}
      <div className="space-y-2 text-xs">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Confirmed Details
        </span>

        {profile.personal.fullName && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Name</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {profile.personal.fullName}
            </span>
          </div>
        )}

        {profile.personal.dateOfBirth && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Date of Birth</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {profile.personal.dateOfBirth}
            </span>
          </div>
        )}

        {profile.personal.category && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Category</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {profile.personal.category}
            </span>
          </div>
        )}

        {profile.academic.institutionName && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Institution</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
              {profile.academic.institutionName}
            </span>
          </div>
        )}

        {profile.academic.courseName && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Course</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
              {profile.academic.courseName}
            </span>
          </div>
        )}

        {profile.income.annualFamilyIncome !== undefined && (
          <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-slate-500">Annual Income</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              ₹{profile.income.annualFamilyIncome.toLocaleString()}
            </span>
          </div>
        )}

        {profile.bank.accountNumberMasked && (
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Bank Account</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {maskBankAccount(profile.bank.accountNumberMasked)}
            </span>
          </div>
        )}
      </div>

      {/* Verified Document Locker Evidence */}
      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <FileCheck className="w-3.5 h-3.5 text-emerald-500" /> Verified Documents
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {verifiedDocs.length} Verified
          </span>
        </div>

        {verifiedDocs.length > 0 ? (
          <div className="space-y-1 text-xs">
            {verifiedDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300"
              >
                <span className="truncate max-w-[160px] font-medium">{doc.fileName}</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓ Verified</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 text-xs text-slate-500 text-center">
            No verified documents attached.
          </div>
        )}
      </div>

      {/* Selected Scholarship Summary */}
      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Award className="w-3.5 h-3.5 text-purple-500" /> Selected Target Scheme
        </span>

        {scholarship ? (
          <div className="p-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 space-y-1">
            <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase">
              {scholarship.provider}
            </span>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {scholarship.name}
            </h4>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 text-xs text-amber-700 dark:text-amber-300 text-center">
            No scholarship selected yet.
          </div>
        )}
      </div>

      {/* Privacy Disclosure Notice */}
      <div className="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-[10px] text-slate-500 flex items-start gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
        <span>Full Aadhaar numbers are never stored or rendered. Bank details remain masked.</span>
      </div>
    </GlassCard>
  );
}
