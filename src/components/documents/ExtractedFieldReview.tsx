"use client";

import React, { useState } from "react";
import { ExtractedField, StudentProfile } from "@/types";
import { compareFieldValues, getProfileValueForExtractedKey } from "@/lib/documents/comparison";
import { PROFILE_FIELDS } from "@/lib/conversation/profileFields";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Check, Edit2, ShieldAlert, User, FileText, CheckCircle2 } from "lucide-react";

interface ExtractedFieldReviewProps {
  field: ExtractedField;
  profile: StudentProfile;
  onAccept: (fieldKey: string, value: string) => void;
  onKeepProfile: (fieldKey: string) => void;
  onEdit: (fieldKey: string, newValue: string) => void;
  isReviewed?: boolean;
}

export function ExtractedFieldReview({
  field,
  profile,
  onAccept,
  onKeepProfile,
  onEdit,
  isReviewed = false,
}: ExtractedFieldReviewProps) {
  const profileVal = getProfileValueForExtractedKey(field.key, profile);
  const status = compareFieldValues(profileVal, field.value);
  const isLowConfidence = field.confidence !== undefined && field.confidence < 0.75;

  const [isEditing, setIsEditing] = useState(false);
  const [editInput, setEditInput] = useState(field.value);
  const [editError, setEditError] = useState<string | undefined>();
  const [decision, setDecision] = useState<"ACCEPTED" | "KEPT_PROFILE" | "EDITED" | null>(
    isReviewed ? "ACCEPTED" : null
  );

  const handleSaveEdit = () => {
    // Validate edit input against Prompt 3 validators if field matches profile field
    const profileFieldDef = PROFILE_FIELDS.find((f) => f.id === field.key);
    if (profileFieldDef) {
      const valRes = profileFieldDef.validateAndNormalize(editInput);
      if (!valRes.valid) {
        setEditError(valRes.error);
        return;
      }
    }

    setEditError(undefined);
    onEdit(field.key, editInput.trim());
    setDecision("EDITED");
    setIsEditing(false);
  };

  return (
    <GlassCard className="p-4 space-y-3 relative overflow-hidden border-slate-200/80 dark:border-slate-800">
      {/* Field Header & Low Confidence Alert */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
            {field.label}
          </span>
          {field.confidence !== undefined && (
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                isLowConfidence
                  ? "bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              Confidence: {Math.round(field.confidence * 100)}%
            </span>
          )}
        </div>

        {/* Status Badge */}
        {decision ? (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Decision Saved
          </span>
        ) : status === "MATCH" ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/50">
            Matches profile
          </span>
        ) : status === "CONFLICT" ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-900/50">
            Needs your confirmation
          </span>
        ) : status === "PROFILE_EMPTY" ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/60 dark:border-purple-900/50">
            New information found
          </span>
        ) : null}
      </div>

      {isLowConfidence && (
        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[11px] font-medium border border-amber-200 dark:border-amber-900/50">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-500" />
          <span>Low confidence — please check this carefully.</span>
        </div>
      )}

      {/* Comparison Grid: Profile Value vs Document OCR Value */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
        {/* Current Profile Value */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <User className="w-3 h-3" /> Profile Value
          </span>
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            {profileVal || <span className="italic text-slate-400 font-normal">Not provided</span>}
          </p>
        </div>

        {/* Document OCR Extracted Value */}
        <div className="p-3 rounded-2xl bg-blue-50/40 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/50 space-y-1">
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <FileText className="w-3 h-3" /> Document Value
          </span>
          {isEditing ? (
            <div className="space-y-1.5 pt-1">
              <input
                type="text"
                value={editInput}
                onChange={(e) => setEditInput(e.target.value)}
                className="w-full px-2.5 py-1 rounded-xl bg-white dark:bg-slate-950 border border-blue-500 text-xs font-semibold focus:outline-none"
              />
              {editError && <span className="text-[10px] text-rose-500 block">{editError}</span>}
              <div className="flex items-center gap-1.5 pt-1">
                <Button size="sm" onClick={handleSaveEdit} className="text-[11px] py-1 h-7">
                  Save
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} className="text-[11px] py-1 h-7">
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="font-bold text-blue-700 dark:text-blue-300">{field.value}</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {!isEditing && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {profileVal && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onKeepProfile(field.key);
                setDecision("KEPT_PROFILE");
              }}
              className="text-xs gap-1"
            >
              Keep profile value
            </Button>
          )}
          <Button
            variant="subtle"
            size="sm"
            onClick={() => setIsEditing(true)}
            className="text-xs gap-1"
          >
            <Edit2 className="w-3 h-3" /> Edit
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onAccept(field.key, field.value);
              setDecision("ACCEPTED");
            }}
            className="text-xs gap-1 shadow-xs"
          >
            <Check className="w-3.5 h-3.5" /> Accept document value
          </Button>
        </div>
      )}
    </GlassCard>
  );
}
