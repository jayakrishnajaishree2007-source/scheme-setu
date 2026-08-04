"use client";

import React, { useState } from "react";
import { ApplicationField } from "@/types";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Edit2, FileText, User } from "lucide-react";

interface AutoFillFieldProps {
  field: ApplicationField;
  onEdit: (fieldId: string, newValue: string) => void;
  isFilledInAnimation?: boolean;
}

export function AutoFillField({
  field,
  onEdit,
  isFilledInAnimation = true,
}: AutoFillFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editVal, setEditVal] = useState(field.value);

  const handleSave = () => {
    onEdit(field.id, editVal.trim());
    setIsEditing(false);
  };

  const isMissing = field.status === "MISSING" || !field.value;

  return (
    <GlassCard className="p-3.5 space-y-2 relative overflow-hidden transition-all border-slate-200/80 dark:border-slate-800">
      {/* Field Label & Source Badge */}
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <span>{field.label}</span>
          {field.required && <span className="text-rose-500 font-bold">*</span>}
        </label>

        {isFilledInAnimation && !isMissing && (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center gap-1">
            {field.source === "VERIFIED_DOCUMENT" ? (
              <FileText className="w-3 h-3 text-emerald-500" />
            ) : (
              <User className="w-3 h-3 text-blue-500" />
            )}
            <span>{field.sourceLabel || (field.source === "VERIFIED_DOCUMENT" ? "Verified Document" : "Profile")}</span>
          </span>
        )}
      </div>

      {/* Field Value Input / Animated Display */}
      {isEditing ? (
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={editVal}
            onChange={(e) => setEditVal(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-950 border border-blue-500 text-xs font-semibold focus:outline-none"
          />
          <Button size="sm" onClick={handleSave} className="text-xs py-1 h-8">
            Save
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} className="text-xs py-1 h-8">
            Cancel
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {!isFilledInAnimation ? (
            <div className="h-6 w-32 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ) : isMissing ? (
            <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-semibold py-1">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Needs information</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 animate-in zoom-in duration-300" />
              <span>{field.value}</span>
            </div>
          )}

          {field.editable && isFilledInAnimation && (
            <button
              onClick={() => setIsEditing(true)}
              className="text-[11px] font-medium text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors"
            >
              <Edit2 className="w-3 h-3" /> Edit
            </button>
          )}
        </div>
      )}
    </GlassCard>
  );
}
